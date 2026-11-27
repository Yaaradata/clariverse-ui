# NatWest build: every route, and what v3 does with it

Written 27 Nov 2026 for the v3 brief. The existing NatWest build is `/natwest-pulse/v1` (code comments call it "V2";
the brief calls it `natwest_v2`). It stays untouched as the fallback. v3 is a new route tree, `/signal-brief`, with a
neutral URL (no bank name in the path).

"In catalogue" means the screen is one of the five captures `07_widget-catalogue.md` was written from.

## Existing routes (`/natwest-pulse/v1/...`)

| Route | What it shows | In catalogue? | v3 decision (rule from 00_NOTE "Screens the brief has not seen") |
|---|---|---|---|
| `/natwest-pulse`, `/natwest-pulse/v1` | Redirect to `mds-office` | n/a | Not used. v3 opens at `/signal-brief` |
| `mds-office` | Head of Customer Experience home: pulse tiles, morning brief, six product cards | Yes (home page) | Rebuilt as **Retail Banking** `/signal-brief/business/retail`. Its widgets are kept and upgraded per catalogue PB |
| `head-cx` | Same component as `mds-office` | Yes (same screen) | Same as above. Not linked |
| `business/cards` | Credit cards product view | Yes (cards view) | Rebuilt as **Cards** `/signal-brief/product/cards` per catalogue PC |
| `business/cards/happy` | "Are my customers happy?" drill-down | Yes | Merged into **Cards** (catalogue PC rows) |
| `business/cards/market` | "What is the market saying about us?" drill-down | Yes (tile on cards view) | Merged into **Cards** as "Is anything rising in public?". Peer content removed |
| `business/cards/service` | "Are we meeting our service standards?" drill-down | Yes (tile on cards view) | Merged into **Cards** as "Are we keeping our service standards?" |
| `business/current_accounts`, `payments_fraud`, `savings`, `mortgages`, `personal_loans` | "Coming soon" product views | No (business views) | Rule "Business views": the Retail Banking product-line cards expand in place instead. Not linked |
| `service-promise` | Redirect to `deliverables` | No | Rule "Service promise": see `deliverables` |
| `deliverables` | Service standards ledger: each standard, items that say it was missed | No (service promise) | **Kept as evidence behind the promise grid.** Its standards are mapped to the five example promises (table below) and shown in the grid-cell popover and in "How this is measured". Not a page of its own in v3 |
| `action-queue` | Complaint escalation triage, 20 illustrative escalations, draft replies | No (action queue) | **Kept and promoted** to the **Actions** page `/signal-brief/actions`: every record in `actions` with pattern, action, owner role, state, date. Draft-reply drafting removed (LisN does not write to customers) |
| `satisfaction` | Satisfaction by Consumer Duty outcome, tier, journey stage | No (satisfaction) | **Kept as a Retail Banking widget** "How satisfied are customers, by source?": ratings and shares by source in a table, no net-sentiment headline, small-sample rule |
| `market` | Public voice, rising themes, voices with reach, app pulse, peer comparisons | No (market) | **NatWest's own public voice only.** Peer comparison and "voices with reach" removed. What is left (rising themes, app ratings) already lives in the Retail Banking "What is the public saying?" widget and the Cards "Is anything rising in public?" tile, so the route is left out of v3 navigation |
| App pulse by version (inside `market` and `module/cora_digital`) | Store ratings by app version | No (release pulse) | **Kept in p01** as app-version marks on "Since when" and a "Reviews by app version" panel (public). Linked from the "Current accounts and app" product card |
| `priority` | Priority customers: tiers, open over 5/24 h, owner notified | No | Its four list tiles became "Who is getting in touch?" on Retail Banking. The page itself is not linked in v3: giving it the six standard changes takes more than an hour (step 4) |
| `customer/[id]` | One illustrative customer's signal trail | No | Left out of v3 navigation: customer-level trail breaks "Group-level figures only" |
| `module/cards`, `module/cora_digital` | Module pages (cards, Cora and digital) | No | Left out of v3 navigation: Cora must never be shown failing (vocabulary §2); cards module is covered by the Cards page |
| `my-view` | Pinned Ask LisN answers | No | Not linked in v3 (step 4): v3 Ask LisN has no pinning |
| `signal/[id]` (50 themes) | One public theme: series, quotes | No | Not linked in v3 (step 4): 50 pages need the frame, layer chip and insight footer first |

## Service promise → example promise mapping (used in the grid popover)

| Service standard (from `deliverables`) | Example promise |
|---|---|
| Complaint resolution, query response | There when it matters |
| Refund, dispute, unauthorised reversal, failed reversal | Keeps my money safe |
| Card dispatch, account unfreeze, service request | It just works |
| Loan documents, loan disbursal, credit report | Clear and upfront |
| Card closure | Fair value |

## v3 routes (`/signal-brief/...`)

| Route | Page |
|---|---|
| `/signal-brief` | P1 Group Executive brief |
| `/signal-brief/business/retail` | PB Retail Banking |
| `/signal-brief/product/cards` | PC Cards |
| `/signal-brief/pattern/p01` … `p04` | P2 pattern pages, story mode |
| `/signal-brief/actions` | Actions (promoted from the action queue) |
| `/signal-brief/more` | More views (linked from the foot of Retail Banking only) |
