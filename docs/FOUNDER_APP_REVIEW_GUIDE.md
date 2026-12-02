# How to review a web app built for a founder

Worked example: a task manager. The method works for any web app, and nothing here depends on a particular product.

**The one question behind every check:** can a busy founder open this, know what needs them, act, and leave, without
help and without doubting what they see?

---

## 1. Know the user first

The user is a founder with 25 years of experience. These are working assumptions; confirm them by watching the founder
use the app (section 12).

| What is likely true | What the app must do |
|---|---|
| Expert in their business, no patience for learning software | Work on first use. No tour needed. Plain words, no product jargon |
| Opens it 10 times a day for 30 seconds, often between meetings | Show what needs them first. Keep their place when they return |
| Delegates more than they do | Make "who has it, by when, is it stuck?" quicker to see than "what is on my list?" |
| Uses a laptop at 125% scaling and a phone, often one-handed | Both must be complete. The phone is not a cut-down version |
| May find small or pale text tiring | 16px body text, 14px minimum, strong contrast, large targets |
| Is interrupted mid-action | Autosave, undo, drafts kept, nothing lost on refresh |
| Will stop trusting it after one wrong number or lost task | Counts always match. Every action is confirmed visibly |
| Has established habits: calls, email, chat, paper, an assistant | Capture must be as quick as sending a message |

Experienced does not mean slow. Never oversimplify: remove effort, not capability. Offer shortcuts, but never require
them.

### Choose the reader of each screen before judging it

| Screen | Reader's question | Detail allowed |
|---|---|---|
| Home / Today | What needs me now? | Lowest: 3–7 items and one clear next action |
| Delegated | Who is late or stuck? | Low: person, task, due date, last update |
| All tasks | Where is that task? | Medium: search, filters, dense list |
| Task detail | What is this, and what do I decide? | High, with the decision at the top |
| Weekly review | Are we moving? | Low: a few numbers, each opening its tasks |
| Settings | How do I change this? | Medium. Rarely visited, never in the way |

If a screen answers two questions equally loudly, it fails. Split it or demote one.

---

## 2. Review in this order

Do not start with colours. A beautiful screen for the wrong job is still a fail.

1. **Jobs:** can the founder complete the real tasks? (section 3)
2. **Trust:** is what they see correct and safe? (section 8)
3. **Layout and scrolling** (sections 4 and 5)
4. **Buttons, forms and states** (sections 6 and 7)
5. **Phone, keyboard, readability** (sections 9 and 10)
6. **Polish:** alignment, spacing, wording, motion

Make three passes on every screen:

- **Look (10 seconds):** look away. What was the main point? What would you click? If unsure, fail.
- **Use:** click everything, type in everything, scroll everything.
- **Break:** long text, no data, 500 tasks, slow network, double-click, refresh, Back.

---

## 3. The founder's jobs: the most important test

Time each from the home screen. The targets are starting points; adjust them after watching the founder.

| # | Job | Target | Fails if |
|---|---|---|---|
| 1 | See what needs me today | 10 sec, 0 clicks | They scroll or filter to find it |
| 2 | Capture a task | 5 sec, title only | Any field other than the title is required |
| 3 | Delegate with a due date | 15 sec, ≤ 3 clicks | It needs a full edit page |
| 4 | Find what is late or stuck, and with whom | 10 sec, ≤ 1 click | Overdue and blocked look the same |
| 5 | Approve, reject or answer | ≤ 2 clicks | They must read the whole history first |
| 6 | Complete a task, then undo it | 1 click each | There is no undo, or the item vanishes silently |
| 7 | Move to tomorrow / next week | ≤ 2 clicks | They must open a calendar for common dates |
| 8 | Ask someone for an update | ≤ 2 clicks | They leave the app to do it |
| 9 | Find a task from last month | 10 sec | Search misses completed tasks or notes |
| 10 | Return after an interruption | Same place, draft intact | Scroll, filter or text is lost |
| 11 | Prepare for a one-to-one | 1 click on a person | There is no view by person |
| 12 | Close the day or week | ≤ 2 min | There is no list of what moved and what did not |

Every urgent item must be assignable and trackable through to closed in under three clicks. Reload after each action to
prove that it was saved.

---

## 4. Layout

### Structure
- [ ] One main navigation only. Look for a second sidebar or header where one screen sits inside another.
- [ ] Current page is obvious from both the navigation and the page title.
- [ ] Every inner page has a clear way back, and the title says where you are.
- [ ] Main action has the same place and wording on every screen.
- [ ] Most urgent content is in the first screenful at 1536×730 (a common laptop at 125%).
- [ ] No more than 5–7 main navigation items. Settings sit apart.
- [ ] The search or ask bar is prominent and in a constant position.

### Spacing and alignment
- [ ] One spacing scale (for example 4, 8, 12, 16, 24, 32). Related items are closer than unrelated ones.
- [ ] No unexplained empty band over 24px between sections. Do not fill space with decoration; resize or regroup.
- [ ] No card is stretched tall just to match its neighbour.
- [ ] Left edges line up: title, filters, table, footer. Check with a ruler, not by feel.
- [ ] Card actions sit on the same line across a row of cards.
- [ ] Numbers are right-aligned in tables; text is left-aligned.
- [ ] On a wide monitor, content has a sensible maximum width and lines of text stay under about 75 characters.

### Density
- [ ] One card, one point. Card title ≤ 2 lines, supporting text ≤ 2 lines, table cell 1 line.
- [ ] Definitions sit behind ⓘ; secondary detail opens on request.
- [ ] Lists show a sensible first set, then "Show all 42".
- [ ] A one-row table becomes a simple tile.
- [ ] The same label or tag is not repeated in a block.
- [ ] Internal IDs and system words are not on screen.

### Colour and theme
- [ ] Colour means something: red = late or at risk, amber = soon or waiting, green = done or improving. Always add a word.
- [ ] If more than about a fifth of rows are red, red no longer means urgent. Fix the rule.
- [ ] One accent colour for the main action.
- [ ] The theme reaches everything: dropdowns, date pickers, tables, tooltips, scrollbars.
- [ ] Light and dark are both checked by eye if both exist.

---

## 5. Scrolling

- [ ] The page has one main vertical scroll. Avoid a scroll inside a scroll.
- [ ] If a panel does scroll by itself, its edge is visible and the page does not jump when it reaches the end.
- [ ] No sideways scroll on any page at any width. A wide table scrolls inside its own frame with the first column fixed.
- [ ] The last row and button are fully reachable and not hidden by a floating bar, chat button or phone toolbar.
- [ ] Fixed header plus fixed footer take no more than about 20% of the height at 1536×730.
- [ ] Column headings stay visible in long lists.
- [ ] Back returns to the same row and filter. Refresh keeps the view.
- [ ] Opening a task in a side panel does not lose the list position.
- [ ] When a dialog is open, the page behind does not scroll; a long dialog scrolls with its buttons visible.
- [ ] Nothing shifts while loading, especially just before a tap.
- [ ] Completing a task does not throw the list to the top or slide a different task under the cursor.
- [ ] With an endless list, the footer is reachable and the total is shown. "Load more" is often calmer.
- [ ] 500 tasks scroll smoothly.
- [ ] Trackpad, mouse wheel, touch, Page Down and dragging the scrollbar all work.
- [ ] On the phone, pull-to-refresh, swipe and Back gestures do not fight each other.

---

## 6. Buttons and actions

### Every button
- [ ] Says what happens: "Assign task", not "Submit" or "OK".
- [ ] Looks clickable; plain labels do not.
- [ ] Is at least 44×44 px on the phone and 32 px high on the laptop, with space between neighbours.
- [ ] Has all states: normal, hover, keyboard focus, pressed, loading, disabled, done.
- [ ] Responds within 100 ms; shows progress if the work takes over 1 second.
- [ ] Cannot create duplicates when double-clicked.
- [ ] Keeps its width when the label changes to "Saving…".
- [ ] Icon alone? Only for universal icons, always with a tooltip and a screen-reader name. Prefer icon + word.
- [ ] If disabled, says why in words. If only another role can do it, names that role.
- [ ] Goes somewhere real. No dead button, no "coming soon" in daily use.

### Every screen
- [ ] One primary button. Others are quieter.
- [ ] Order and position of Save and Cancel never change.
- [ ] Delete is away from the common actions and not styled as the main action.
- [ ] Hover-only actions have a touch and keyboard route.
- [ ] Common row actions (complete, assign, move date) are available without opening the task.

### After clicking
- [ ] The result is visible where the click happened, and the message says what changed: "Assigned to Priya, due 28 Nov".
- [ ] Reversible actions: do it and offer Undo for at least 8 seconds. Do not ask "Are you sure?".
- [ ] Irreversible or outward actions (permanent delete, message to others): confirm, naming the item and the effect.
- [ ] Nothing goes to another person without the founder knowing. Automation and AI recommend; a person approves.
- [ ] Bulk actions state the count: "Move 12 tasks".

---

## 7. Task screens, forms and states

### Task row: readable without opening
- [ ] Order: title, owner, due, status. Anything else earns its place.
- [ ] The title gets the width. Full text is reachable without hover.
- [ ] Due reads naturally ("Today", "3 days late"), with the exact date available.
- [ ] Overdue, blocked, waiting for me and not started are visually different.
- [ ] Completing it is an obvious, large target, separate from opening it.

### Task detail
- [ ] The decision or next step is at the top; history below.
- [ ] The latest update shows who and when.
- [ ] Owner, date and status change in place and save by themselves, with a visible "Saved".
- [ ] One owner per task. Others are followers.

### Capture and forms
- [ ] Only the title is required. "Call the bank Friday" turns into a title and date, editable before saving.
- [ ] Sensible defaults; recent people first; quick dates: Today, Tomorrow, Next Monday.
- [ ] Labels remain visible while typing (a placeholder is not a label).
- [ ] Errors appear beside the field, say how to fix it and keep what was typed.
- [ ] Enter saves, Esc cancels, and closing with unsaved text warns or keeps a draft.
- [ ] Phone shows the right keyboard; the keyboard does not cover the field or Save.
- [ ] Pasting 10 lines offers to make 10 tasks.

### Every state, captured separately
- [ ] First use: an example and one action, not a blank page.
- [ ] All done: a calm message, not a broken-looking gap.
- [ ] No search results: what was searched and how to clear it.
- [ ] Loading: a shape matching the result. After 10 seconds, say what is happening.
- [ ] Error: plain words, a Retry button, and what was saved.
- [ ] Offline: a clear note; capture still works, or says that it does not.
- [ ] No permission: who can give it.
- [ ] One item, many items, longest name, no owner, no date.
- [ ] Changed by someone else while open: never silently overwrite.

### Notifications
- [ ] Default is a short daily digest plus "needs you now". Not one alert per change.
- [ ] Each alert says who, what and what to do, and opens that exact item.
- [ ] Badge count equals the number of items behind it.
- [ ] Mute, quiet hours and unsubscribe are easy to find.

---

## 8. Trust: logic and numbers

One mismatch makes the founder doubt the whole app.

- [ ] The same count matches everywhere: home tile, navigation badge, list, report.
- [ ] Parts add up to the total: open + waiting + blocked = all active.
- [ ] Every count opens exactly those tasks.
- [ ] Each measure has a one-sentence definition. "Late" has one rule, used everywhere.
- [ ] Every percentage shows "of what": 8 of 20 (40%). No percentage from a tiny group.
- [ ] No "vs last week" without data for last week. Missing data says "Not available", not 0.
- [ ] Filters in force are visible, and one click clears them. Tiles and lists obey the same filter.
- [ ] One date format, one time zone. Test around midnight, month end, year end and while travelling.
- [ ] "Last updated" is shown when data is not live. Sample data is labelled as such.
- [ ] Recurring tasks: completing one creates one next task, never duplicates.
- [ ] A person who leaves: their tasks are visible and can be handed over.
- [ ] Private items are private in search, notifications, exports and shared links too.
- [ ] Deleted tasks can be restored. Export is available: founders ask "can I get my data out?"
- [ ] AI suggestions are labelled, show why, can be edited or rejected, and never overwrite the founder's words.

---

## 9. Screen sizes and screenshots

Scripts alone do not pass a screen. Open every image and look at it.

| Width | Stands for |
|---|---|
| 360, 390 | Phones |
| 768 | Tablet upright |
| 1024, 1280 | Small laptop / split window |
| 1440 | Laptop |
| **1536×730 at 1.25** | **Windows laptop at 125%: check first** |
| 1920 | Monitor |

Also check the phone sideways, browser zoom at 200%, and the large-text phone setting.

Capture rules:
- Fresh build; restart the server after a rebuild. Never shoot a stale build.
- One image per screen or scroll position. Use a full-page capture only as an extra.
- Each tab, menu, drawer, dialog, tooltip, empty state and error gets its own image.
- Wait for fonts, data and animation. Park the mouse away. Turn smooth scrolling off.
- Both themes if both exist. Capture the end of each page, where floating bars hide content.
- Realistic data: long names, late items, mixed owners. Neat sample data hides faults.
- Shoot 2–3 samples and agree the framing before capturing everything.
- Name files `screen-state-width-theme.png`; compare with the last approved set. List unplanned changes.

Phone checks:
- [ ] Every one of the 12 jobs can be done.
- [ ] Main actions are within thumb reach, clear of the bottom system bar.
- [ ] Tables become readable rows or scroll inside their frame; they do not shrink to tiny text.
- [ ] Tooltips open by tap. No feature needs hover or drag.

---

## 10. Readability, keyboard, speed and wording

- [ ] Body text 16px; nothing useful below 14px. No pale grey for information that matters.
- [ ] Contrast at least 4.5:1 for text, 3:1 for large text, controls and focus marks.
- [ ] Works by keyboard alone; focus is visible, in order, and returns after a dialog closes.
- [ ] Dialogs trap focus and close with Esc. Fields and icon buttons have names for screen readers.
- [ ] Status never relies on colour alone. Reduced-motion setting is respected.
- [ ] Optional shortcuts: new task, search, complete, with a list under "?". They do not fire while typing.
- [ ] Home is usable within 2.5 seconds on normal mobile data; actions feel instant.
- [ ] No console errors, broken links or failed requests. Each page address opens directly and on refresh.
- [ ] Plain words, one name per thing: not "task", "item" and "ticket" for the same thing.
- [ ] No blame, hype or exclamation marks. "3 tasks need a decision", not "Oops! You're behind!"
- [ ] Session expiry brings the founder back to the same place with their draft intact.

---

## 11. Severity, score and report

| Level | Meaning | Example | Rule |
|---|---|---|---|
| **S1 Blocker** | Lost data, wrong number, private data shown, or a job cannot be done | Task vanishes after refresh | Do not release |
| **S2 Major** | Job works but is slow, confusing or broken at a key size | Save hidden by phone keyboard | Fix before the founder uses it |
| **S3 Minor** | Noticeable, has an easy way round | Card buttons not aligned | Fix in this round |
| **S4 Polish** | Small refinement | Tooltip a touch slow | Plan it |

Anything the founder sees on the home screen goes up one level. Layout faults seen daily erode trust.

Score out of 100: Jobs 30 · Trust 20 · Layout and scrolling 20 · Buttons, forms and states 15 · Phone 10 · Readability 5.
**Pass = no S1 or S2, and 85 or above.** A high score never cancels a blocker.

Write each finding so it can be fixed without a meeting:

    ID / Severity:   F-07 / S2
    Screen, state:   Task detail, editing, 390, light
    What I did:      Tapped the due date
    What happened:   Keyboard covers Save; no way to scroll to it
    Founder impact:  Thinks the date is saved; it is not
    Expected:        Date saves on selection and shows "Saved"
    Evidence:        task-editing-390-light.png
    How to check:    Change date on phone, reload, date is kept

"Make it cleaner" is not a finding. Name the place, the effect and the test.

Report summary:

    Build and date:
    Verdict:         PASS / FAIL, score
    Founder's jobs:  n/12 within target (list misses)
    Findings:        S1 n, S2 n, S3 n, S4 n
    Sizes, themes:   captured and viewed by eye
    Feedback rules:  n checked, n failed
    Not tested:      be explicit
    Top 3 fixes:

**Feedback is never given twice.** Turn each comment into one testable rule with an ID, date, person and check. Recheck
every active rule each round. When a rule changes, mark the old one superseded; do not delete it.

---

## 12. Watch the founder: 20 minutes

Your review finds faults; watching finds wrong assumptions. Use their real tasks and device. Do not demonstrate.

1. "Open this. What needs you?" Stay silent for 10 seconds.
2. "Give something to a colleague, due Friday."
3. "What is late, and with whom?"
4. "Find something from last month."
5. Interrupt them in the middle of adding a task. Come back after two minutes.
6. Repeat 1 and 2 on their phone.
7. "What would you remove? What would still make you send a message instead?"

Note hesitation over 3 seconds, wrong clicks, zooming, leaning in, rereading, and "where did it go?" Each is a finding,
even when they say it is fine. Check again after a week: did they return, and what did they keep doing elsewhere?

---

## 13. Quick automatic check

Paste into the browser console on each screen and width. It finds suspects; judge each by eye. A clean result is not a
pass.

```js
(() => {
  const shown = (e) => e.checkVisibility({ visibilityProperty: true }) && e.getBoundingClientRect().width > 0;
  const tag = (e) => `${e.tagName.toLowerCase()} "${(e.innerText || e.getAttribute("aria-label") || "").trim().slice(0, 40)}"`;
  const all = [...document.body.querySelectorAll("*")].filter(shown);
  const acts = all.filter((e) => e.matches("button,a[href],input:not([type=hidden]),select,textarea,[role=button]"));
  const phone = innerWidth < 768;
  const ownText = (e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim());
  const named = (e) => e.innerText?.trim() || e.getAttribute("aria-label") || e.getAttribute("aria-labelledby") ||
    e.title || e.labels?.length || e.querySelector("img[alt]:not([alt=''])") ||
    (e.matches("input[type=submit],input[type=button]") && e.value);
  const result = {
    sidewaysScrollPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    navigations: all.filter((e) => e.matches("nav,[role=navigation]")).length,
    smallTargets: acts.filter((e) => { const r = e.getBoundingClientRect(); return r.height < (phone ? 44 : 32) || (phone && r.width < 44); }).map(tag),
    unnamedControls: acts.filter((e) => !named(e)).map(tag),
    smallText: all.filter((e) => ownText(e) && parseFloat(getComputedStyle(e).fontSize) < 14).map(tag),
    clippedText: all.filter((e) => ownText(e) && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== "visible").map(tag),
    innerScrolls: all.filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1).map(tag),
  };
  console.log(result);
  return result;
})();
```

It cannot judge contrast, hidden content behind floating bars, hover-only actions, or whether the screen makes sense.

---

## 14. Ready-to-use review prompt

> Review this web app as a strict product reviewer for a founder with 25 years of experience who uses it in 30-second
> bursts on a Windows laptop at 125% and a phone. Follow FOUNDER_APP_REVIEW_GUIDE.md in its order: jobs, trust, layout
> and scrolling, buttons and states, phone, readability. Run the app with test data only. Do the 12 jobs and time them;
> reload after each to prove it saved. Click every control and test empty, loading, error, long-text and 500-task states.
> Capture each screen and state at every listed size and look at every image yourself. Report each finding in the
> section 11 format with a screenshot. Do not message real people or delete real data. Do not fix anything yet. Say what
> you could not test. End with the verdict, score and top three fixes.

---

## Before you say "done"

1. Can the founder say what needs them within 10 seconds?
2. Did all 12 jobs work on laptop and phone, and survive a reload?
3. Do all counts agree and open the right tasks?
4. Did I click every button and reach the bottom of every page?
5. Did I look at every screenshot, at every size, myself?
6. Did I see every empty, loading and error state?
7. Did I recheck all earlier feedback?
8. Have I said plainly what I did not test?
