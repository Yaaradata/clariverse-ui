"""IND-B8 step 1 · Tag every public item (B8 §2): business, journey step, direction, channel and F1–F8.

Starts from classify.py (no new classifier): every item first goes through classify.classify(), and its flags are mapped:
  repeat contact → F1 · missed timeline (promise_break) and the bank's reply → F2 · closure intent and switching → F3
  · feature request → F4 · escalation intent → F7.
Then the B8 tags are added with deterministic rules (English and Hinglish). Items the rules cannot place on business or
journey step are written to labelled batches (data/raw/indusind/b8_llm/batch_NNN.jsonl); their labels come back as
batch_NNN.out.jsonl and are accepted chunk by chunk through llm_gate.good_prefix (the same gate as the V2 pipeline).
The method is recorded per item: "rules" or "rules+batch".

Input:  data/raw/indusind/public_ingested.jsonl (b8_ingest.py)
Output: data/raw/indusind/public_tagged.jsonl (gitignored; holds redacted text)
"""

from __future__ import annotations

import collections
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import classify as C  # noqa: E402  (the existing classifier: themes, sentiment and flags)
from normalise import BANK_RE  # noqa: E402
from llm_gate import good_prefix  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw" / "indusind"
IN = RAW / "public_ingested.jsonl"
OUT = RAW / "public_tagged.jsonl"
LLM = RAW / "b8_llm"


def rx(*parts: str) -> re.Pattern:
    return re.compile("|".join(parts), re.I)


# ------------------------------------------------------------------ business (B8 §2, eight businesses)
BUSINESSES = ["deposits_branch", "cards", "vehicle_finance", "personal_loans", "home_loans", "micro_loans", "app_digital", "wealth"]
BUSINESS_LABEL = {
    "deposits_branch": "Deposits and branch", "cards": "Cards", "vehicle_finance": "Vehicle finance",
    "personal_loans": "Personal loans", "home_loans": "Home loans", "micro_loans": "Micro loans",
    "app_digital": "App and digital", "wealth": "Wealth",
}
# Specific products first; the order decides when a post names two.
BUSINESS_RULES = [
    ("micro_loans", rx(r"bharat financial", r"\bbfil\b", r"micro ?financ", r"micro ?loan", r"\bjlg\b", r"group loan", r"self[- ]help group", r"\bshg\b", r"भारत फाइन")),
    ("vehicle_finance", rx(r"vehicle loan", r"car loan", r"auto loan", r"two[- ]?wheeler", r"bike loan", r"tractor", r"truck loan",
                           r"commercial vehicle", r"\bcv loan", r"repossess", r"(seiz|tow)(ed|ing)? (my |the )?(car|vehicle|bike|truck|tractor)",
                           r"vehicle (finance|was seized|seized)", r"\brc\b.{0,20}(release|transfer|noc)", r"hypothecation")),
    ("home_loans", rx(r"home loan", r"housing loan", r"\blap\b", r"loan against property", r"mortgage")),
    ("personal_loans", rx(r"personal loan", r"\bpl\b", r"instant loan", r"pre-?approved loan", r"loan on (credit )?card", r"top[- ]?up loan", r"consumer (durable )?loan")),
    ("wealth", rx(r"mutual fund", r"\bsip\b", r"demat", r"\bpms\b", r"wealth", r"investment portfolio", r"\bbond", r"insurance (policy|plan)", r"\bulip\b",
                  r"investment (plan|product|advis)", r"pioneer private", r"\bnps\b")),
    ("cards", rx(r"credit card", r"\bcc\b", r"\bcard (limit|bill|statement|payment|fee|upgrade|block|reward)", r"credit limit", r"reward points?",
                 r"\blounge", r"pioneer heritage", r"pioneer legacy", r"\blegend\b", r"eazydiner", r"\bavios\b", r"jio-?bp", r"\btiger\b",
                 r"pinnacle", r"celesta", r"crest", r"iconia", r"aura edge", r"nexxt", r"indulge", r"platinum (card|plus)", r"\bltf\b",
                 r"lifetime free", r"annual fee", r"joining fee", r"\bindus ?moments", r"forex markup")),
    ("deposits_branch", rx(r"savings account", r"saving account", r"current account", r"salary account", r"\bfd\b", r"fixed deposit", r"\brd\b",
                           r"recurring deposit", r"\bbranch", r"debit card", r"\batm\b", r"cheque", r"passbook", r"minimum balance", r"\bamb\b",
                           r"account (opening|opened|closed|closure|frozen|freeze|blocked)", r"\bkyc\b", r"nominee", r"interest rate on (fd|savings)",
                           r"deposit", r"\bnri\b", r"\bnre\b", r"\bnro\b", r"locker", r"indusdelite", r"exclusive (account|banking)")),
    ("app_digital", rx(r"\bapp\b", r"\bindie\b", r"mobile banking", r"net ?banking", r"internet banking", r"\blog ?in\b", r"\bmpin\b", r"\botp\b",
                       r"\bupi\b", r"bhim", r"induspay", r"website", r"\bui\b", r"update", r"version", r"crash", r"server", r"video kyc", r"\bvkyc\b")),
]
APP_THEMES = {"app_praise", "app_speed_crash", "app_usability", "login_mpin", "new_app_release", "device_security_block", "netbanking", "upi_failures"}
THEME_BUSINESS = {
    "card_eligibility_upgrade": "cards", "card_variant_migration": "cards", "rewards_value": "cards", "card_application": "cards",
    "card_fees_charges": "cards", "reward_redemption": "cards", "card_limit": "cards", "card_dispatch": "cards", "dispute_chargeback": "cards",
    "unauthorised_txn": "cards", "offers_deals": "cards", "account_opening": "deposits_branch", "account_freeze": "deposits_branch",
    "kyc_updates": "deposits_branch", "branch_service": "deposits_branch", "fees_charges_bank": "deposits_branch", "atm_debit_card": "deposits_branch",
    "deposits_rates": "deposits_branch", "nri_forex": "deposits_branch", "statements_documents": "deposits_branch", "rm_service": "deposits_branch",
    "investments_wealth": "wealth", "merchant_pos": "app_digital", "failed_txn_reversal": "app_digital", "refund_delay": "app_digital",
    **{t: "app_digital" for t in APP_THEMES},
}


def business_of(rec: dict, c: dict, low: str) -> tuple[str | None, str]:
    """Business and how it was set. Store reviews of the bank's apps are App and digital unless they name a product."""
    # a debit card or an ATM is the account, not Cards ("debit card blocked" also matches the card rule)
    if re.search(r"debit card|\batm\b", low) and not re.search(r"credit card", low):
        if not (rec["source"] in ("play", "appstore") and c["themes"][0] in APP_THEMES):
            return "deposits_branch", "rules"
    for b, r in BUSINESS_RULES:
        if b == "app_digital":
            continue
        if r.search(low):
            # a store review that names a product only in passing ("pay my card bill in the app") stays with the app
            if rec["source"] in ("play", "appstore") and b in ("cards", "deposits_branch") and c["themes"][0] in APP_THEMES:
                return "app_digital", "rules"
            return b, "rules"
    if rec["source"] in ("play", "appstore"):
        return "app_digital", "rules"
    if rec["source"] == "gmaps":
        return "deposits_branch", "rules"
    t = THEME_BUSINESS.get(c["themes"][0])
    if t:
        return t, "rules"
    if BUSINESS_RULES[-1][1].search(low):
        return "app_digital", "rules"
    if re.search(r"\bloans?\b|\bemi\b", low):
        return None, "unplaced (a loan, type not named)"
    return None, "unplaced"


# ------------------------------------------------------------------ journey step (B8 §2, the same five for every business)
JOURNEY = ["join", "use", "get_help", "grow", "leave"]
JOURNEY_LABEL = {"join": "Join", "use": "Use", "get_help": "Get help", "grow": "Grow", "leave": "Leave"}
LEAVE = rx(r"\bclos(e|ed|ing|ure)\b.{0,25}(account|card|a/c|loan|relationship|fd)", r"(account|card|a/c|loan).{0,25}\bclos(e|ed|ing|ure)\b",
           r"foreclos", r"pre-?clos", r"surrender", r"switch(ed|ing)? (to|bank)", r"\bport(ed|ing)?\b.{0,15}(salary|account|to)",
           r"moving (my )?(account|salary|money|funds)", r"(will|going to|want to|planning to) (close|leave|quit)", r"never (use|bank)",
           r"leaving indusind", r"goodbye indusind", r"\bnoc\b", r"no dues", r"account band", r"\bdelete (my )?account")
GET_HELP = rx(r"customer (care|service|support)", r"complain", r"complaint", r"ticket", r"\bsr\b", r"service request", r"grievance", r"escalat",
              r"dispute", r"chargeback", r"refund", r"revers", r"\bno (response|reply|resolution|update)", r"not (resolved|responded)",
              r"unauthori[sz]ed", r"fraud(ulent)? (transaction|debit)", r"(raised|filed|lodged|logged) (a |the )?(request|complaint|ticket|issue)",
              r"call(ed|ing)? (the )?(bank|care|helpline|customer)", r"helpline", r"phone ?banking", r"\bivr\b", r"chat ?bot", r"\bdm\b",
              r"please (help|resolve|look into)", r"kindly (help|resolve|look)", r"ombuds", r"\brbi\b", r"consumer (court|forum)",
              r"(visited|went to|go to) (the )?branch.{0,40}(issue|problem|complain|resolve|help|update)")
JOIN = rx(r"(appl(y|ied|ying)|application) (for|to) (a |an |the |this |your )?(new )?(\w+ )?(card|loan|account|fd)", r"account opening",
          r"open(ed|ing)? (a |an |my |new )(\w+ )?account", r"new (account|customer|user)", r"just (opened|got|received) (my |the |a )?(\w+ )?(card|account)",
          r"video ?kyc", r"\bvkyc\b", r"onboard", r"welcome kit", r"(card|kit) (not )?(yet )?(received|delivered|dispatched|arrived)", r"card delivery",
          r"dispatch", r"activat(e|ed|ion|ing) (my |the |new )?(card|account)", r"first (login|transaction|deposit|time (user|login|using))",
          r"(loan|card|application) (is |was |got )?(approv|sanction|reject|declin)", r"disburs", r"(card|loan) application",
          r"apply(ing)? (for )?(a |the )?(credit )?(card|loan|account)", r"should i (get|apply|take)", r"(applied|applying) (online|through|via|at)")
GROW = rx(r"upgrade", r"limit (increase|enhance|upgrade|hike)", r"(increase|enhance)(d)? (my |the )?(credit )?limit", r"second card",
          r"another card", r"add-?on card", r"top[- ]?up", r"next (card|product)", r"\bltf\b.{0,20}(upgrade|convert)", r"convert(ed)? to",
          r"better card", r"move (up )?to (a )?(higher|premium)", r"premium (card|account|banking)", r"pioneer", r"wealth (manager|banking)")
THEME_JOURNEY = {
    "card_application": "join", "account_opening": "join", "card_dispatch": "join", "loan_processing": "join", "kyc_updates": "use",
    "card_eligibility_upgrade": "grow", "card_limit": "grow", "closure_requests": "leave", "loan_closure_documents": "leave",
    "complaint_handling": "get_help", "care_unreachable": "get_help", "dispute_chargeback": "get_help", "refund_delay": "get_help",
    "unauthorised_txn": "get_help", "failed_txn_reversal": "get_help", "fraud_scam": "get_help",
}


def journey_of(rec: dict, c: dict, low: str) -> tuple[str | None, str]:
    if LEAVE.search(low) or c["closure_intent"] or c["switching"]:
        return "leave", "rules"
    if GET_HELP.search(low) or c["escalation_intent"]:
        return "get_help", "rules"
    if JOIN.search(low):
        return "join", "rules"
    if GROW.search(low):
        return "grow", "rules"
    t = THEME_JOURNEY.get(c["themes"][0])
    if t:
        return t, "rules"
    if re.search(r"should i (get|apply|take)|which (card|one) (should|to)|thinking of (getting|applying)|worth (getting|applying)|(apply|get) (for )?(this|the|a) card", low):
        return "join", "rules"
    # what is left is using the product or the app: a store review, a fee, a transaction, a statement, a login
    if rec["source"] in ("play", "appstore", "gmaps") or c["themes"][0] not in ("other", "product_advice", "market_news", "general_dissatisfaction"):
        return "use", "rules"
    return None, "unplaced"


# ------------------------------------------------------------------ direction, channel
HOLDS_RX = rx(r"resolved", r"sorted", r"fixed (it|my|the)", r"got (it|my \w+) (back|done|resolved|refunded|reversed)", r"refund(ed)? (received|credited|came)",
              r"(smooth|seamless|hassle[- ]free|quick|fast|easy|instant)(ly)?", r"works? (well|fine|great|perfectly|smoothly)", r"working (fine|well|perfectly)",
              r"helpful", r"thank(s| you)", r"great (service|experience|app|support|card)", r"good (service|experience|app|support|card|bank)",
              r"excellent", r"happy with", r"satisf(ied|ying)", r"recommend", r"best (bank|card|app)", r"love (the|this|it)", r"impressed")
BREAKS_RX = C.NEG


NEUTRAL_ONLY = re.compile(r"^\W*(ok+|okay|k|fine|average|avg|hmm+|nice|good|test|testing)\W*$", re.I)
FAILED_RX = rx(r"\bfrozen\b", r"\bfreeze\b", r"\bblocked\b", r"\bstuck\b", r"not (received|credited|refunded|resolved|working|reversed)",
               r"\bdeducted\b", r"\bharass", r"no (response|reply|resolution|update)", r"\bpending\b", r"\bunable to\b", r"\bcan'?t (access|login|use|withdraw)\b",
               r"\bnot able to\b", r"\bscam(med)?\b", r"\bcheated\b",
               # stated failures, rating or not (direction fix after the hand marks)
               r"\bcan'?t (log ?in|sign ?in|login|open|transfer|pay)\b", r"\bcannot (log ?in|sign ?in|login|access|use|open)\b",
               r"\b(unable|not able) to (log ?in|sign ?in|login)\b", r"\b(didn'?t|did not|haven'?t|have not|never) (get|got|receive|received)\b",
               r"\bstill (frozen|blocked|not)\b", r"\bno (one|body) (replied|responded|called)\b", r"\bnot (replied|responded)\b")
SHORT_PRAISE = rx(r"\b(good|nice|great|excellent|awesome|superb|super|best|amazing|wonderful|fantastic|perfect|love|thank(s| you))\b", r"👍")
COMPLAINT_WORD = re.compile(r"\b(not|no|never|but|bad|worst|poor|issue|problem|error|fail\w*|slow|useless|waste|fraud)\b|n'?t\b")


def short_praise(low: str) -> bool:
    """A short post of praise with no complaint in it, e.g. "good", "great 👍", "nice app"."""
    return len(low.split()) <= 8 and bool(SHORT_PRAISE.search(low)) and not COMPLAINT_WORD.search(low) and not FAILED_RX.search(low)


def direction_of(rec: dict, c: dict, low: str) -> str:
    bare = NEUTRAL_ONLY.match(low.strip())
    if bare and bare.group(1).lower() not in ("nice", "good"):
        return "neutral"  # "ok" says nothing about whether it worked
    if short_praise(low):
        # short praise with no complaint holds with no rating or 3+ stars; against 1-2 stars it is a mixed signal
        return "neutral" if rec["rating"] is not None and rec["rating"] <= 2 else "holds"
    if rec["rating"] is not None:
        if rec["rating"] <= 2:
            return "breaks"
        if rec["rating"] >= 4 and not re.search(r"\bbut\b.{0,60}(not|no|issue|problem|fail|error|slow)", low):
            return "holds"
        return "breaks" if FAILED_RX.search(low) else "neutral"  # a stated failure breaks even on a middle rating
    if c["sentiment"] == "negative" or FAILED_RX.search(low):
        return "breaks"
    if c["sentiment"] == "positive" and HOLDS_RX.search(low):
        return "holds"
    return "neutral"


CHANNELS = ["branch", "contact_centre", "app", "bot", "email", "social", "relationship_manager"]
CHANNEL_LABEL = {"branch": "Branch", "contact_centre": "Contact centre", "app": "App", "bot": "Bot", "email": "Email", "social": "Social",
                 "relationship_manager": "Relationship manager"}
CHANNEL_RULES = [
    ("branch", rx(r"\bbranch", r"\bvisited (the )?bank", r"went to (the )?bank", r"bank (staff|manager|officer)", r"branch manager", r"\bbm\b")),
    ("contact_centre", rx(r"customer (care|service|support)", r"call ?cent(er|re)", r"helpline", r"phone ?banking", r"toll[- ]free", r"\bivr\b",
                          r"(called|calling|call) (the )?(bank|care|customer|helpline)", r"on hold", r"\bagent\b", r"executive (said|told)")),
    ("bot", rx(r"chat ?bot", r"\bbot\b", r"\beva\b", r"virtual assistant", r"whatsapp banking", r"indus ?assist", r"automated (reply|response)")),
    ("email", rx(r"\bemail", r"\be-?mail", r"\bmail(ed)?\b", r"reachus", r"nodal")),
    ("relationship_manager", rx(r"\brm\b", r"relationship manager", r"relationship officer", r"wealth manager")),
    ("app", rx(r"\bapp\b", r"\bindie\b", r"mobile banking", r"net ?banking", r"internet banking", r"website")),
]


def channels_of(rec: dict, low: str) -> list[str]:
    out = [ch for ch, r in CHANNEL_RULES if r.search(low)]
    if rec["source"] in ("play", "appstore") and "app" not in out:
        out.append("app")
    if rec["source"] == "gmaps" and "branch" not in out:
        out.insert(0, "branch")
    if rec["source"] == "x" and re.search(r"@?indusind|\bdm\b|\btagg", low) and "social" not in out:
        out.append("social")  # the customer is writing to the bank on X
    return out


# ------------------------------------------------------------------ findings F1–F8
PASSED = rx(r"(asked|told|directed|redirected|referred|sent|transferred|bounced|forwarded)( me)? to (contact |visit |go to |call |speak to |write to )?(the )?(\w+ )?(branch|customer care|team|department|helpline|rm|card team|loan team|another|other)",
            r"(branch|customer care|care|helpline|rm|team) (says|said|told|asked)( me)? to (contact|visit|go|call|check|approach|reach)",
            r"pillar to post", r"ping[- ]?pong", r"(from|between) (one )?(team|department|branch) to (another|other)", r"no one (takes|owns) (ownership|responsibility)",
            r"not (our|my) (department|team|concern)", r"each (team|department) (blames|says)", r"(explain|tell|repeat)(ed|ing)? (my |the |same )?(issue|problem|story|details)? ?again",
            r"(same|whole) (story|thing|issue) again", r"(start|started) (all over|from scratch) again", r"every time (i|we) call", r"(re-?)?share (the )?(same )?(details|documents) again",
            r"shuttl", r"run(ning)? around")
F1_PART = [
    ("cards", rx(r"card (team|department|division)", r"credit card (team|department|side)")),
    ("vehicle_finance", rx(r"vehicle (loan|finance) (team|department)", r"car loan (team|department)")),
    ("personal_loans", rx(r"loan (team|department)", r"personal loan (team|department)")),
    ("deposits_branch", rx(r"\bbranch\b")),
    ("contact_centre", rx(r"customer care", r"call cent", r"helpline", r"phone banking")),
    ("app_digital", rx(r"\bapp\b", r"digital (team|banking)", r"net ?banking")),
    ("wealth", rx(r"wealth (team|desk)", r"\brm\b", r"relationship manager")),
]
NOT_REPLIED = rx(r"no (response|reply|answer|revert|call ?back|update)", r"(not|never) (responded|replied|answered|got back|called back|reverted|heard back)",
                 r"(nobody|no one|none|noone|no body)( from [\w ]{2,20})? (responds|responded|replies|replied|answered|called|calls|got back|is responding|picks|picked|contacted)",
                 r"(haven'?t|have not|hasn'?t|has not|did not|didn'?t|never) (received|got|gotten|heard)( any| a)? (reply|response|call|update|answer)",
                 r"(not|nobody|no one) (picking|answering|attending)", r"zero (response|reply)", r"\bunanswered\b", r"no one bothered",
                 r"ignor(ed|ing)", r"(only|just) (automated|generic|copy[- ]paste|template) (reply|response|message)", r"auto[- ]?reply")
# F2 days: what the bank promised (a commitment) and what the customer has waited (a duration) are read separately
PROMISED_DAYS = re.compile(r"(?:promised|assured|told|committed|said)[^.?!]{0,40}?within (\d{1,3}) (working )?(days?|hours?|hrs|weeks?)", re.I)
WAITED_DAYS = re.compile(r"(?:since|for|from|past|last|over|it'?s been|been)\s+(\d{1,3})\s*(days?|weeks?|months?)|(\d{1,3})\s*(days?|weeks?|months?)\s+(?:ago|back|now|and still|have passed|passed)", re.I)
PERSON_BOT = rx(r"chat ?bot", r"\bbot\b", r"\bivr\b", r"(real|actual|live) (person|human|agent)", r"talk to (a )?(human|person|agent)",
                r"automated (reply|response|call)", r"press \d", r"no option to (talk|speak)")
ADDED = rx(r"(got|took|opened|applied for|received|bought|added|taking) (a |an |my |another |second |new )?(indusind )?(fd|fixed deposit|credit card|card|loan|account|insurance|policy|sip|demat)",
           r"(upgraded|converted) (to|my)", r"moved (my )?(salary|account|money|funds) to indusind", r"switched to indusind", r"(from|left) (hdfc|icici|axis|sbi|kotak).{0,30}to indusind")
NEED = rx(r"(no|not an?|there is no|doesn'?t have|does not have|don'?t have|lacks?|missing) (option|feature|facility|way|support)( to| for)?",
          r"\bwish (there|they|indusind|the app)", r"(should|must|please|pls|kindly) (add|introduce|launch|offer|provide|bring|allow|enable|give|start)",
          r"(would|will) be (nice|great|good|helpful) (if|to)", r"(why|when) (is there no|can'?t i|doesn'?t indusind|will (you|indusind) (add|launch|offer))",
          r"(hdfc|icici|axis|sbi|kotak|idfc|amex|onecard|scapia|federal|au bank|yes bank)\w* (has|have|offers?|gives?|provides?|allows?)",
          r"unlike (hdfc|icici|axis|sbi|kotak|idfc|other banks)", r"other banks (have|offer|give|provide|allow)", r"bring back")
RIVAL = re.compile(rf"\b({C.BANKS})\b", re.I)
ESCALATE_RX = rx(r"complain", r"complaint", r"escalat", r"ombuds", r"file (a |an )?(case|complaint|fir)", r"approach(ing)? (the )?(rbi|court|forum)",
                 r"consumer (court|forum)", r"legal (action|notice)", r"\bcms\b", r"grievance", r"no (response|reply|resolution|help)", r"refund", r"harass")
F7_BODY = {"rbi_ombudsman": "RBI Ombudsman", "rbi": "RBI", "consumer_court": "Consumer court", "legal": "Legal action or court"}
STALL = rx(r"pending", r"stuck", r"not (yet )?(received|delivered|activated|approved|done|completed|credited|working)", r"still (not|waiting|no)",
           r"(rejected|declined)", r"(failed|failing|fails)", r"(unable|can'?t|cannot|could not) (to )?(complete|open|activate|login|register|verify|apply|proceed)",
           r"(waiting|wait) (for|since)", r"no update", r"delay", r"again and again", r"error", r"hold")
PLAN = rx(r"(planning|plan|want|looking|thinking) (to|of) (buy|purchase|get|take|start|open|invest)", r"(buying|purchasing|bought) (a |my )?(new )?(home|house|flat|car|bike|vehicle|property)",
          r"(starting|start|started) (a |my )?(business|shop|venture)", r"(travel|trip|travelling) (abroad|to|international)", r"(child'?s?|kid'?s?|son'?s?|daughter'?s?) (education|school|college)",
          r"new job", r"(got|joined) (a )?(new )?job", r"wedding", r"study abroad", r"relocat")
ASK_PRODUCT = rx(r"(want|need|looking for|interested in|apply for|get) (a |an )?(new )?(credit card|card|home loan|car loan|personal loan|loan|fd|fixed deposit|account|insurance|demat|sip)",
                 r"(how|can i|eligible) (to )?(get|apply for|upgrade to) (a |an |the )?(\w+ )?(card|loan|account|limit)",
                 r"(limit|credit limit) (increase|enhancement)", r"(which|best) (card|fd|account|loan) (should|to|for)", r"upgrade (my )?(card|to)")
COMPARE = rx(r"(hdfc|icici|axis|sbi|kotak|idfc|amex|onecard|scapia|federal|au bank|yes bank)\w*.{0,60}(rate|offer|cashback|reward|fee|interest|lounge|better|vs|versus|or)",
             r"\bvs\.?\b.{0,40}indusind|indusind.{0,40}\bvs\.?\b", r"(match|compared? to|compared with|better than) (hdfc|icici|axis|sbi|kotak|idfc|other banks?)")
INVESTOR_TOPIC = {"market_news"}
REPEAT_EXPLAIN = rx(r"already (raised|complained|called|mailed|emailed|informed|shared|told|explained|submitted|visited)",
                    r"(multiple|several|many|countless|so many) (times|calls|emails|mails|complaints|visits)", r"(called|mailed|emailed|visited|complained|raised|followed up).{0,25}(times|again and again|repeatedly)",
                    r"(third|3rd|fourth|4th|fifth|5th|tenth|10th) (time|call|mail|email|complaint|visit)", r"baar baar (call|complaint|bata|visit)",
                    r"(explain|tell|repeat)(ed|ing)? .{0,25}again", r"again and again (call|mail|complain|visit|tell|explain)", r"follow(ed)?[- ]?ups?\b.{0,20}(no|nothing|still)",
                    r"\d+ (times|calls|emails|mails|complaints|tickets|follow[- ]?ups)", r"(new|another|fresh) (ticket|complaint|request) (every|each) time")
OWN_NEED = rx(r"\bno (option|facility|feature|way) (of|for|to)\b", r"(option|facility|feature) (is )?(not|isn'?t|nahi|nhi) (available|there|provided|coming|aa)",
              r"not (yet )?provided (an? )?(\w+ )?(facility|option|feature)", r"(asking|asked|requesting|requested) for (an? )?(\w+ )?(option|facility|feature)",
              r"(doesn'?t|does not|don'?t) (allow|support|let) (me |us |you )?(to )?\w+", r"(offers?|feature|option) not available",
              r"should be (an? |any )?(one )?option", r"either (don'?t|do not) give (that|this) option",
r"(no|not an?|there is no|there'?s no|doesn'?t have|does not have|lacks?|missing) (an? )?(option|feature|facility|way|support)( to| for)",
              r"(should|must|please|pls|kindly) (add|introduce|launch|offer|provide|bring back|allow|enable)\b",
              r"\bwish (there was|there were|they|indusind|the app|you)", r"(would|will) be (nice|great|good|helpful|better) if",
              r"other banks (have|offer|give|provide|allow)", r"unlike (other banks|hdfc|icici|axis|sbi|kotak|idfc)", r"bring back", r"(add|need) (an? )?option")
ADDED_NEW = rx(r"(got|took|opened|applied for|received|bought|added|taking) (a |an )?(another|second|additional|new|one more) (indusind )?(fd|fixed deposit|credit card|card|loan|account|insurance|policy|sip|demat)",
               r"(upgraded|converted) (to|my)", r"moved (my )?(salary|account|money|funds|fd) to indusind", r"switched to indusind",
               r"(from|left) (hdfc|icici|axis|sbi|kotak).{0,30}to indusind", r"(also|now) (hold|have) (an? )?(indusind )?(fd|card|account|loan)")


# F1: going back to the bank, not retrying the app. A contact verb is required.
CONTACT = r"(called|call(ed)? up|mailed|emailed|e-?mailed|wrote|written|complained|raised|reported|visited|contacted|followed up|chased|messaged|dm'?d|tweeted|escalated)"
REPEAT_CONTACT = rx(rf"{CONTACT}.{{0,40}}(\d+|multiple|several|many|countless|so many|numerous) times",
                    rf"(multiple|several|many|countless|so many|numerous|\d+) (calls|emails|e-?mails|mails|complaints|tickets|visits|follow[- ]?ups|requests)",
                    rf"{CONTACT}.{{0,30}}(again and again|repeatedly|again|once more)",
                    r"already (raised|complained|called|mailed|emailed|informed|told|explained|reported|visited|submitted|written)",
                    r"(third|3rd|fourth|4th|fifth|5th|tenth|10th) (time|call|mail|email|complaint|visit|follow[- ]?up)",
                    r"baar baar (call|complaint|bata|mail|visit)", r"(new|another|fresh|different) (ticket|complaint|reference|request)( number| no\.?)? (every|each) time",
                    r"(explain|tell|repeat)(ed|ing)? (my |the |same )?(issue|problem|story|details|case) again", r"every time (i|we) (call|write|mail|visit)")
# F2: a promise or the bank's handling, not just how long an outage has lasted
PROMISE_RX = rx(r"promised", r"\btat\b", r"within \d+ (working )?(days|hours|hrs)", r"(was|were|am|been) (told|assured|informed) (that |it )?(would|will|it'?ll)",
                r"(said|says) (it )?(would|will) be (done|resolved|credited|delivered|closed|refunded)", r"expected (by|within)", r"committed", r"deadline")
# F3: the writer's own account, card or loan; advice to others is not closure intent
OWN_CLOSE = rx(r"\b(i|we|i'?m|i am|i'?ll|i will|i have|i want|i wanted|i'?ve|my)\b.{0,60}\b(clos(e|ed|ing|ure)|cancel(l?ed|l?ing)?|surrender(ed)?|switch(ed|ing)?|leav(e|ing)|foreclos\w*|port(ed|ing)?|move|moving|shift(ed|ing)?)\b",
               r"\b(clos(e|ed|ing|ure)|cancel(l?ed|l?ing)?|foreclos\w*|surrender(ed)?)\b.{0,30}\bmy\b")
ADVICE_TO_OTHERS = rx(r"\byou (should|can|could|may|might|need to|have to) (close|cancel|surrender|switch|port)", r"\bjust (close|cancel)\b", r"\bwhy (would|should) you\b")
CLOSE_REASON = [
    ("charges and fees", rx(r"charge", r"\bfee", r"penalt", r"deduct", r"\bamb\b", r"minimum balance", r"annual fee")),
    ("unwanted calls", rx(r"\bcalls?\b.{0,30}(daily|every ?day|times|spam|promotion|telemarket)", r"spam", r"promotional calls?")),
    ("recovery conduct", rx(r"recovery", r"harass", r"threat")),
    ("loan foreclosure", rx(r"foreclos", r"pre-?clos", r"\bnoc\b", r"no dues")),
    ("app problems", rx(r"\bapp\b", r"login", r"net ?banking", r"\bupi\b")),
    ("card value", rx(r"devalu", r"reward", r"lounge", r"benefit", r"milestone", r"better card", r"other cards")),
    ("service and no response", rx(r"no (response|reply|resolution)", r"customer (care|service|support)", r"not (resolved|solved)", r"service")),
    ("frozen or blocked account", rx(r"frozen", r"freeze", r"blocked", r"lien", r"hold")),
]
# F4: name the need, from the words after the pattern; bugs and glitches are not a missing feature
NEED_CAPTURE = [
    re.compile(r"\bno (?:option|facility|feature|way) (?:of|for|to) ([a-z][\w /-]{2,40})", re.I),
    re.compile(r"(?:should|must|please|pls|kindly) (?:add|introduce|launch|offer|provide|bring back|allow|enable) (?:an? |the )?(?:option (?:to|for) )?([a-z][\w /-]{2,40})", re.I),
    re.compile(r"(?:asking|asked|requesting|requested) for (?:an? |the )?([a-z][\w /-]{2,40}?) (?:option|facility|feature)", re.I),
    re.compile(r"([a-z][\w/-]{2,25}(?: [a-z][\w/-]{2,20}){0,2}) (?:option|facility|feature) (?:is )?(?:not|isn'?t) (?:available|there|provided)", re.I),
    re.compile(r"(?:not (?:yet )?provided|no) (?:an? )?([a-z][\w/-]{2,20}(?: [a-z][\w/-]{2,20})?) facility", re.I),
    re.compile(r"\bwish (?:there (?:was|were) |the app (?:had|would) |indusind (?:had|would) |they (?:had|would) )([a-z][\w /-]{2,40})", re.I),
    re.compile(r"other banks (?:have|offer|give|provide|allow) ([a-z][\w /-]{2,40})", re.I),
    re.compile(r"bring back (?:the )?([a-z][\w /-]{2,40})", re.I),
    re.compile(r"(?:add|need) (?:an? )?option (?:to|for) ([a-z][\w /-]{2,40})", re.I),
]
GLITCH_RX = rx(r"\berror\b", r"\bcrash", r"not (working|opening|loading)", r"\bbug", r"server", r"malware", r"rooted", r"something went wrong", r"\bfail")
# F7: the writer's own escalation, not advice to others or a campaign call
# The writer's own escalation: a first-person verb aimed at the body, in one clause.
OWN_ESCALATION = rx(r"\b(i|we)( have| had|'ve|'d| will|'ll| am going to|'m going to| already)? (complained|complain|escalated|escalate|approached|approach|filed|file|lodged|lodge|raised|reported|report|wrote|write|went|will go|moved)\b.{0,50}\b(rbi|ombuds\w*|consumer (court|forum|commission)|court|legal)\b",
                    r"\bmy (complaint|case|grievance)\b.{0,50}\b(rbi|ombuds\w*|consumer (court|forum|commission)|court)\b",
                    r"\b(rbi|ombuds\w*|consumer (court|forum|commission))\b.{0,40}\b(closed|rejected|forwarded|referred|replied to|registered|accepted)\b.{0,20}\bmy\b",
                    r"\b(i|we)('ll| will| am going to|'m going to) (take|drag|see) (you|them|indusind|the bank) to (court|the ombudsman|consumer court)\b")
# Advice to others, a relayed account or a campaign call is not the writer's own escalation.
CAMPAIGN_OR_ADVICE = rx(r"\bjoin (this|the|our)\b", r"share your (own )?(factual |verified )?experience", r"\byou (should|can|could|may|might|need to|have to|must) (approach|complain|file|escalate|go to|write to|raise|contact|take)",
                        r"\bif your complaint\b", r"#boycott", r"\bcustomers deserve\b", r"\b(one|people|anyone|customers) (can|should) (approach|complain|file|escalate)",
                        r"\b(just|simply) (escalate|complain|file|go to)\b", r"\bmy (friend|brother|sister|father|mother|dad|mom|colleague|relative)\b")
BODY_IN_TEXT = rx(r"\brbi\b", r"ombuds", r"consumer (court|forum|commission)", r"\bcourt\b", r"legal (notice|action)")
# F2: who handled it. "none" when the customer says nobody replied; a person only when one was actually reached.
HANDLED_BOT = rx(r"\b(chat ?bot|bot|ivr|automated (reply|response|call|message)|auto[- ]?reply|press \d)\b")
HANDLED_PERSON = rx(r"\b(spoke|talked|speaking|talking|spoken) (to|with) (an? |the |your |their )?(agent|executive|person|representative|manager|officer|staff|rm|someone|team|customer care|branch|cc)",
                    r"\b(agent|executive|representative|manager|officer|staff|rm|customer care|cc|branch|they|he|she)\b.{0,20}\b(said|says|told|tells|assured|promised|asked|informed|replied|confirmed)\b",
                    r"\bconnected (me )?(to|with) (an? )?(agent|executive|person|representative)", r"\b(i was|we were) (told|informed|assured|promised)\b",
                    r"\bcalled\b.{0,30}\b(and|but) (they|he|she|the (agent|executive))\b")
# Third-party disputes: the merchant or airline is the counterpart and the bank appears only as the card used.
THIRD_PARTY = rx(r"\b(spicejet|indigo|air ?india|vistara|akasa|agoda|makemytrip|mmt|goibibo|cleartrip|yatra|booking\.com|flipkart|amazon|myntra|ajio|meesho|irctc|swiggy|zomato|blinkit|zepto|uber|ola|apple|samsung|airline|merchant|seller)\b")
BANK_ACTOR = rx(r"indus ?ind (bank )?(team|care|support|customer care|staff|branch|executive)", r"\bthe bank (said|did|didn'?t|refused|denied|rejected|blocked|charged|is not|isn'?t|hasn'?t)",
                r"\bchargeback\b", r"\bdispute (raised )?(with|to) (the )?(bank|indusind)", r"indus ?ind (bank )?(said|did|didn'?t|refused|denied|rejected|blocked|charged|has not|hasn'?t|is not|isn'?t)")
# F5: existing customers and other banks are not new customers of IndusInd
EXISTING_CUSTOMER = rx(r"\balready (have|hold|using|use|an?) (an? )?(indusind )?(account|card|customer)", r"\bexisting (customer|account|card ?holder|relationship)",
                       r"\b(i|we) (have|hold|had) (an? |my )?(indusind )?(account|savings|card|credit card|loan|fd)s? (with|from|at) indusind",
                       r"\b(i|we) (have|hold) (an? |my )?indusind (account|savings|card|credit card)", r"\b(been|was) (using|with|banking with) indusind",
                       r"\bmy (indusind )?(salary|savings|current) account\b", r"\b(replacement|reissued?|renewal|renewed|upgraded|second|another|add-?on) card\b",
                       r"\bmy (old|existing|current|previous) (card|account)\b", r"\b(years?|months?) (with|of using) indusind\b", r"\bsince \d{4}\b.{0,20}indusind")
# F3: a move to another IndusInd card or variant stays with the bank
IN_HOUSE_SWAP = rx(r"\b(convert\w*|swap\w*|switch\w*|port\w*|upgrad\w*|downgrad\w*|chang\w*|mov\w*|migrat\w*)\b.{0,40}\b(to|into|for) (an? |the |my )?(indusind |ib )?(legend|pinnacle|tiger|eazy ?diner|avios|celesta|platinum|iconia|aura|nexxt|crest|pioneer|ltf|lifetime free|rupay|signature|another indusind|other indusind)",
                   r"\b(another|second|other) indusind card\b")
# F5: the joining step itself
JOIN_STEP = [("first_funding", rx(r"first (deposit|funding|transaction|credit)", r"fund(ed|ing)? (my |the )?(new )?account", r"initial (deposit|funding)")),
             ("first_login", rx(r"first (login|time log ?in)", r"\bregist(er|ration)\b.{0,20}(new|first)", r"set (up )?(my )?(mpin|password|net ?banking)")),
             ("activation", rx(r"\bactivat\w*")),
             ("delivery", rx(r"\bdeliver\w*", r"\bdispatch\w*", r"\bcourier\b", r"welcome kit", r"(card|kit) (not )?(yet )?(received|arrived)")),
             ("verification", rx(r"\bvkyc\b", r"video ?kyc", r"\bkyc\b", r"\bverif\w*", r"physical verification", r"\bdocuments?\b")),
             ("apply", rx(r"\bappl(y|ied|ying|ication)\b", r"\bsign ?up\b", r"\bopen(ed|ing)? (an? |my |new )?(\w+ )?account", r"should i (get|apply|take)", r"\b(approv|reject|declin|sanction)\w*"))]
LONG_WAIT = re.compile(r"(\d{1,3})\s*(days?|weeks?|months?)", re.I)
CREDIT_CHECK_ONLY = rx(r"\b(cibil|credit score|credit report|hard (inquiry|enquiry))\b.{0,60}\b(without (my )?(permission|consent)|didn'?t apply|never applied|not applied)")
NOT_STALLED = rx(r"\bnever (declined|rejected|failed)", r"\bnot (declined|rejected)", r"\bwithout (any )?(issue|problem|hassle|delay)")
# F8: a card-portfolio or card-stack post is not an IndusInd need unless the ask is about an IndusInd product
PORTFOLIO = rx(r"card (stack|portfolio|collection|lineup|setup)", r"\bcurrent cards\b", r"\bmy cards\b", r"\b(rate|roast|review) my\b", r"\bwhich (card|one|ones) (to|should i) (close|keep|cancel)",
               r"\bcards i (have|hold)\b", r"\bi (have|hold) (these|the following|below) cards\b")
UPGRADE_ASK = rx(r"\bupgrad(e|ed|ing)\b", r"\blimit (increase|enhancement|hike)\b", r"\b(lifetime free|ltf) (upgrade|conversion|offer)\b")
NOT_F7_BODY = rx(r"#?\bnch\b", r"national consumer helpline", r"#?\birdai?\b", r"insurance regulator")


def RIVAL_ONLY(low: str) -> bool:
    """The post is about joining another bank: a rival named and IndusInd only in passing (named once, far from the ask)."""
    rivals = RIVAL.findall(low)
    ours = re.findall(r"indus ?ind", low)
    return bool(rivals) and len(ours) <= 1 and len(rivals) >= 2


def need_of(text: str) -> str | None:
    for rx_ in NEED_CAPTURE:
        m = rx_.search(text)
        if m:
            words = re.split(r"[.,;!?\n]| and | but | so | because | which | that ", m.group(1).strip())[0].split()
            words = [w for w in words if w.lower() not in ("the", "a", "an")][:6]
            # trailing function words make a garbled need ("pay my bill in the"): drop them
            while words and words[-1].lower() in ("in", "on", "at", "to", "for", "of", "with", "from", "my", "your", "the", "a", "an", "is", "be", "this", "that"):
                words.pop()
            phrase = " ".join(words).lower()
            # a need names a thing: two words or more, not a pronoun, not a complaint about a case or a merchant
            if len(words) >= 2 and not re.match(r"(it|this|that|them|me|us|you|any|one|some|there|which|what)\b", phrase) and not VAGUE_NEED.search(phrase):
                return phrase
    return None


VAGUE_NEED = re.compile(r"\b(complaint|pending|refund|arn|dispute|reference|ticket|status|linked|link my|update my|my number|resolve|issue|problem|error)\b", re.I)


def tag(rec: dict) -> dict:
    src_map = {"play": "playstore", "appstore": "appstore", "x": "x", "reddit": "reddit", "youtube": "youtube", "gmaps": "forum"}
    biz_hint = {"INDIE For Business": "sme_merchant", "BHIM IndusPay": "payments", "IndusDIRECT Corporate": "corporate"}.get(rec.get("app_name") or "", "retail_banking")
    cin = {"id": rec["id"], "source": src_map[rec["source"]], "title": rec.get("title"), "text": rec.get("text") or "", "rating": rec.get("rating"),
           "entity": "indusind_bank", "business_hint": biz_hint if rec["source"] in ("play", "appstore") else None}
    c = C.classify(cin)
    text = f"{rec.get('title') or ''} {rec.get('text') or ''}".strip()
    low = text.lower()
    business, b_how = business_of(rec, c, low)
    journey, j_how = journey_of(rec, c, low)
    direction = direction_of(rec, c, low)
    channels = channels_of(rec, low)
    # F1: passed between parts of the bank, or repeating themselves (classify's repeat flag)
    passed = bool(PASSED.search(low))
    parts = [p for p, r in F1_PART if r.search(low)]
    about = rec["source"] in ("play", "appstore", "gmaps") or bool(BANK_RE.search(text))
    # a dispute with an airline or a merchant, where IndusInd is only the card used, is not about the bank's service
    third_party_only = bool(THIRD_PARTY.search(low)) and not BANK_ACTOR.search(low) and rec["source"] not in ("play", "appstore", "gmaps")
    bank_service = about and not third_party_only
    repeat = bool(REPEAT_CONTACT.search(low))
    f1 = None
    if (passed or repeat) and bank_service:
        f1 = {"passed": passed, "repeat": repeat,
              "from_part": parts[0] if len(parts) >= 2 else (business if parts else None),
              "to_part": parts[1] if len(parts) >= 2 else (parts[0] if parts and parts[0] != business else None)}
        if direction != "breaks":
            f1 = None  # being passed around is a break; a neutral "already told you" is not this finding
    # F2: one standard or not: a promised timeline against what happened, person against bot, or no reply
    no_reply = bool(NOT_REPLIED.search(low))
    person_bot = bool(PERSON_BOT.search(low))
    f2 = None
    promise = bool(PROMISE_RX.search(low))
    contact = bool(re.search(CONTACT, low)) or bool(re.search(r"customer (care|service|support)|helpline|\bbranch\b|\bivr\b|\bemail", low))
    if ((promise and c["promise_break"]) or (no_reply and contact) or person_bot) and direction == "breaks" and bank_service:
        # promised: only a stated commitment ("told within 7 days"); waited: only a stated duration ("for 20 days")
        pm = PROMISED_DAYS.search(low)
        promised = f"{pm.group(1)} {pm.group(3)}" if pm else None
        wm = WAITED_DAYS.search(low)
        waited = None
        if wm:
            n_, unit = (wm.group(1), wm.group(2)) if wm.group(1) else (wm.group(3), wm.group(4))
            waited = int(n_) * (30 if unit.lower().startswith("month") else 7 if unit.lower().startswith("week") else 1)
        # who handled it: a person if one was reached (even if nothing came of it); else the bot or IVR; else nobody
        if HANDLED_PERSON.search(low):
            handled = "person"
        elif HANDLED_BOT.search(low):
            handled = "bot"
        elif no_reply:
            handled = "nobody"
        else:
            handled = None
        f2 = {"business": business, "channel": channels[0] if channels else None, "promised": promised,
              "waited_days": waited, "handled_by": handled, "says_no_reply": no_reply, "missed_timeline": bool(promise and c["promise_break"])}
    # F3: leaving or staying (closure intent, switching) and adding a product
    f3 = None
    own_close = bool(OWN_CLOSE.search(low)) and not ADVICE_TO_OTHERS.search(low) and bool(BANK_RE.search(text) or rec["source"] in ("play", "appstore", "gmaps"))
    # moving to another IndusInd card or variant (a swap, port, conversion, upgrade or downgrade) is staying, not leaving
    in_house = bool(IN_HOUSE_SWAP.search(low)) and not re.search(r"close (my |the )?(account|relationship)|leave indusind|switch(ed|ing)? (bank|to (hdfc|icici|axis|sbi|kotak|idfc))", low)
    if about and own_close and not in_house and (c["closure_intent"] or c["switching"] or (journey == "leave" and LEAVE.search(low))):
        sw = c["switching"]
        # the reason: the first stated one; "loan foreclosure" only when a loan is named
        reason = next((label for label, r in CLOSE_REASON if r.search(low) and (label != "loan foreclosure" or re.search(r"\bloan", low))), None)
        stage = "considering" if re.search(r"\b(should i|thinking (of|about)|planning to|considering|might|want to|wanted to|will|going to)\b", low) else \
                "closed" if re.search(r"\b(closed|surrendered|cancelled|canceled|foreclosed|ported|switched|moved)\b", low) else "closing"
        f3 = {"intent": "switching" if sw and sw["direction"] == "to" else "joined_from_rival" if sw else "closing",
              "stage": stage, "reason": reason, "peer_named": sw["bank"] if sw else None}
    elif about and ADDED_NEW.search(low) and direction != "breaks":
        f3 = {"intent": "added_product", "reason": None, "peer_named": RIVAL.search(low).group(1).lower() if RIVAL.search(low) else None}
    # F4: what is missing (classify's feature request, plus asks and rivals' features)
    f4 = None
    need = need_of(text) or (c["feature_request"] if c["feature_request"] and len(c["feature_request"].split()) >= 2 else None)
    glitch_only = bool(GLITCH_RX.search(low)) and not re.search(r"\bno (option|facility|feature)\b|please (add|provide|introduce)|other banks", low)
    if about and need and not glitch_only:
        rv = RIVAL.search(low)
        f4 = {"need": need, "rival_named": rv.group(1).lower() if rv else None}
    # F5: new customers: the Join step, and whether they stalled
    f5 = None
    # IndusInd must be the bank being joined: named within 100 characters of the joining words (store reviews of its
    # own apps excepted); existing customers and complaints about an unasked credit check are not new customers.
    join_m = JOIN.search(low)
    join_here = rec["source"] in ("play", "appstore", "gmaps") or bool(join_m and any(
        abs(m.start() - join_m.start()) <= 100 for m in re.finditer(r"indus ?ind|\bindie\b|tiger|legend|pinnacle|eazy ?diner|avios|celesta|pioneer", low)))
    if journey == "join" and about and join_here and not EXISTING_CUSTOMER.search(low) and not CREDIT_CHECK_ONLY.search(low) and not RIVAL_ONLY(low):
        step = next((name for name, r in JOIN_STEP if r.search(low)), "apply")
        lw = LONG_WAIT.search(low)
        long_wait = bool(lw) and int(lw.group(1)) * (30 if lw.group(2).lower().startswith("month") else 7 if lw.group(2).lower().startswith("week") else 1) >= 7
        silence = bool(NOT_REPLIED.search(low))
        stalled = (bool(STALL.search(low)) or direction == "breaks" or long_wait or silence) and not NOT_STALLED.search(low)
        f5 = {"journey_step": step, "stalled": stalled}
    # F6: where it holds
    f6 = {"businesses": [business] if business else [], "journey_step": journey} if direction == "holds" and about else None
    # F7: escalation, a body named (RBI, Ombudsman, court)
    # F7: a body named (RBI, Ombudsman, court) in a post that escalates or complains; tagging @RBI in a list of
    # handles with nothing to say is not escalation.
    f7 = None
    if (bank_service and c["escalation_intent"] and c["escalation_target"] in F7_BODY and OWN_ESCALATION.search(low)
            and BODY_IN_TEXT.search(low) and not CAMPAIGN_OR_ADVICE.search(low)
            and not (NOT_F7_BODY.search(low) and not re.search(r"\brbi\b|ombuds|court", low))):
        f7 = {"body_named": F7_BODY[c["escalation_target"]]}
    # F8: opportunity signals (B8 §5B.5 types)
    sig = None
    # signal type: an ask (including an upgrade or limit ask) first; a plan only when the post is not a complaint;
    # a comparison only when IndusInd sits inside the comparison itself
    # a complaint is not a need: a stated need in a post that describes a failure counts only when the ask is explicit
    explicit_ask = bool(re.search(r"\b(i (want|need|would like|am looking for|wish to)|looking for|interested in|apply(ing)? for|how (can|do) i (get|apply)|eligible for)\b", low))
    if (ASK_PRODUCT.search(low) or (UPGRADE_ASK.search(low) and re.search(r"\?|want|need|looking|how|can i|eligible|apply|request", low))) and (direction != "breaks" or explicit_ask):
        sig = "stated_need"
    elif PLAN.search(low) and direction != "breaks":
        sig = "plan_or_life_event"
    elif re.search(r"indus ?ind.{0,60}\b(vs\.?|versus|or|better than|compared)\b|\b(vs\.?|versus|or|better than|compared (to|with))\b.{0,60}indus ?ind", low) and re.search(r"\?|should i|which|better|vs", low):
        sig = "comparison"
    elif direction == "holds" and re.search(r"resolved|sorted|fixed|got (it|my \w+) back|refund(ed)? (received|credited)", low) and not CAMPAIGN_OR_ADVICE.search(low):
        sig = "satisfied_and_settled"
    near = False
    if sig:
        for m in re.finditer(r"indus ?ind|\bindie\b|legend|pinnacle|tiger|eazy ?diner|avios|celesta|pioneer|bharat financial", low):
            sig_rx = {"stated_need": ASK_PRODUCT, "plan_or_life_event": PLAN, "comparison": COMPARE}.get(sig)
            if sig_rx is None:
                near = True
                break
            for n in sig_rx.finditer(low):
                if abs(n.start() - m.start()) <= 120:
                    near = True
                    break
            if near:
                break
        if rec["source"] in ("play", "appstore", "gmaps"):
            near = True  # a review of the bank's own app or branch is about IndusInd throughout
    fam = business
    if sig and re.search(r"insurance|policy|mutual fund|\bsip\b|demat|investment", low) and not re.search(r"credit card", low):
        fam = "wealth"
    elif sig and re.search(r"credit card|\bcard\b|lounge|reward|avios|tiger|legend|pinnacle|eazy ?diner", low) and not re.search(r"bank mitra|\bbc agent\b", low):
        fam = "cards"
    # a card-portfolio post is an IndusInd signal only when the ask is about an IndusInd product (the title, or the
    # sentence with the question, names it)
    if sig and PORTFOLIO.search(low) and rec["source"] not in ("play", "appstore", "gmaps"):
        asks = [s for s in re.split(r"(?<=[.?!\n])\s+", text) if "?" in s or re.search(r"\b(should i|which|suggest|help me|advice)\b", s, re.I)]
        title = rec.get("title") or ""
        if not (re.search(r"indus ?ind", title, re.I) or any(re.search(r"indus ?ind|tiger|legend|pinnacle|eazy ?diner|avios|celesta", s, re.I) for s in asks)):
            near = False
    f8 = {"signal_type": sig, "product_family": fam, "context": direction} if sig and bank_service and near else None
    excluded = rec["trust_governance"] or rec["investor"] or c["themes"][0] in INVESTOR_TOPIC
    method = "rules" if business and journey else "rules (unplaced)"
    return {
        **rec,
        "themes": c["themes"], "sentiment_rule": c["sentiment"],
        "business": business, "business_how": b_how, "journey": journey, "journey_how": j_how, "direction": direction, "channels": channels,
        "F1": f1, "F2": f2, "F3": f3, "F4": f4, "F5": f5, "F6": f6, "F7": f7, "F8": f8,
        "excluded_from_findings": excluded or not rec["use"],
        "method": method,
    }


# ------------------------------------------------------------------ the bank's replies (F2 reply and time to reply)
def attach_replies(rows: list[dict]) -> None:
    """Play: the reply on the review, with its time. X: answered when the bank replied to the tweet itself or anywhere
    later in the same conversation; time to the first such reply. Maps: stock wording, no time, never counted as the
    promise kept. Reddit and YouTube: no bank reply in the data.

    Coverage note for X: the pull holds 2,709 bank replies and far fewer customer posts, so many customers the bank
    answered are not in the pull. X's share answered is a share of the customer posts collected, not the bank's
    reply rate."""
    import datetime as dt

    by_target, by_conv = {}, {}
    for r in rows:
        if r["source"] == "x" and r["role"] == "bank_reply":
            t = dt.datetime.fromisoformat(r["created_at"])
            if r.get("replied_to_id"):
                by_target.setdefault(str(r["replied_to_id"]).split(":")[-1], []).append(t)
            if r.get("conversation_id"):
                by_conv.setdefault(str(r["conversation_id"]), []).append(t)
    for r in rows:
        rep = {"replied": None, "hours_to_reply": None, "stock": False, "how": None}
        if r["source"] == "play":
            rep["replied"] = bool(r.get("reply"))
            if r.get("reply") and r["reply"]["at"]:
                d = dt.datetime.fromisoformat(r["reply"]["at"]) - dt.datetime.fromisoformat(r["created_at"])
                rep["hours_to_reply"] = round(d.total_seconds() / 3600, 2)
            rep["how"] = "reply on the review"
        elif r["source"] == "appstore":
            rep["replied"], rep["how"] = bool(r.get("reply")), "reply on the review"
        elif r["source"] == "x" and r["role"] == "customer":
            t0 = dt.datetime.fromisoformat(r["created_at"])
            tid = r["id"].split(":", 1)[1]
            direct = [t for t in by_target.get(tid, []) if t >= t0]
            later = [t for t in by_conv.get(str(r.get("conversation_id")), []) if t >= t0]
            hit = direct or later
            rep["replied"] = bool(hit)
            rep["how"] = "reply to the tweet" if direct else "reply later in the conversation" if later else None
            if hit:
                rep["hours_to_reply"] = round((min(hit) - t0).total_seconds() / 3600, 2)
        elif r["source"] == "gmaps":
            rep = {"replied": True, "hours_to_reply": None, "stock": True, "how": "stock template, no time"}
        r["bank_reply"] = rep


# ------------------------------------------------------------------ labelled batches for what the rules cannot place
def apply_batches(rows: list[dict]) -> int:
    """Accept labels from data/raw/indusind/b8_llm/batch_*.out.jsonl through llm_gate.good_prefix. The gate is run
    against every ingested item (matched by id), so a label is checked against the post it describes even if the
    batch file it came from was cut from an earlier run."""
    if not LLM.exists():
        return 0
    ref = LLM / "_all_items.jsonl"
    with open(ref, "w", encoding="utf-8") as f:
        for r in rows:
            f.write(json.dumps({"id": r["id"], "title": r.get("title"), "text": r.get("text") or ""}, ensure_ascii=False) + "\n")
    labels = {}
    for out in sorted(LLM.glob("batch_*.out.jsonl")):
        acc, n = good_prefix(ref, out)
        total = sum(1 for line in open(out, encoding="utf-8") if line.strip())
        print(f"  batch {out.name}: accepted {n} of {total}")
        for a in acc:
            labels[a["id"]] = a
    used = 0
    for r in rows:
        lab = labels.get(r["id"])
        if not lab:
            continue
        if not r["business"] and lab.get("business") in BUSINESSES:
            r["business"], r["business_how"] = lab["business"], "batch"
        if not r["journey"] and lab.get("journey") in JOURNEY:
            r["journey"], r["journey_how"] = lab["journey"], "batch"
        if lab.get("off_topic"):
            r["excluded_from_findings"], r["batch_off_topic"] = True, True
        r["method"] = "rules+batch"
        used += 1
    return used


def write_batches(rows: list[dict], size: int = 100) -> int:
    """Items the rules cannot place and no batch has labelled, in new sub-batches of 100 (eng-qa). Existing batch
    files are never overwritten: a batch may be out for labelling."""
    LLM.mkdir(parents=True, exist_ok=True)
    sent = set()
    for p in LLM.glob("batch_*.jsonl"):
        for line in open(p, encoding="utf-8"):
            if line.strip():
                sent.add(json.loads(line)["id"])
    todo = [r for r in rows if not r["excluded_from_findings"] and (not r["business"] or not r["journey"]) and r["method"] != "rules+batch" and r["id"] not in sent]
    nums = [int(re.search(r"batch_(\d+)", p.name).group(1)) for p in LLM.glob("batch_*.jsonl")]
    nxt = max(nums, default=0) + 1
    for i in range(0, len(todo), size):
        with open(LLM / f"batch_{nxt:03d}.jsonl", "w", encoding="utf-8") as f:
            for r in todo[i : i + size]:
                f.write(json.dumps({"id": r["id"], "source": r["source"], "title": r.get("title"), "text": r["text"][:1200],
                                    "thread_title": (r.get("thread_title") or "")[:300], "need": [k for k in ("business", "journey") if not r[k]]},
                                   ensure_ascii=False) + "\n")
        nxt += 1
    unplaced = [r for r in rows if not r["excluded_from_findings"] and (not r["business"] or not r["journey"])]
    return len(unplaced)


def main():
    from b8_ingest import assert_clean_scripts

    assert_clean_scripts()
    rows = [json.loads(line) for line in open(IN, encoding="utf-8")]
    tagged = [tag(r) for r in rows]
    attach_replies(tagged)
    used = apply_batches(tagged)
    left = write_batches(tagged)
    OUT.write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in tagged), encoding="utf-8")
    use = [r for r in tagged if not r["excluded_from_findings"]]
    print(f"tagged {len(tagged)}; for findings {len(use)}; batch labels applied {used}; still unplaced {left}")
    for k in ("business", "journey", "direction"):
        print(" ", k, collections.Counter(r[k] for r in use).most_common())
    for f in ("F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8"):
        print(" ", f, sum(1 for r in use if r[f]))


if __name__ == "__main__":
    main()
