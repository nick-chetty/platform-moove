# Launch: Mooovv Same-Day Bakkie

**Target launch: Monday 1 February 2027.** It is the earliest realistic date, given:

- company registration and the Paystack review
- recruiting 20–30 drivers
- app store review
- the December holidays

Today is 19 December 2026. **Owner of every task: Nick**, unless a professional is named.

## Step 1: test before you spend (5 Jan – 17 Jan)

The board, the panel and the CFO all rest on guesses. Two cheap tests come before the R25 000 startup spend.

**Test A, drivers (cost about R0):** talk to 10 Durban bakkie owners. Find them on Gumtree and Marketplace, and at hardware-store car parks.

- Ask: "Would you take jobs at R350 for 10 km, keeping R280 after Mooovv's 20%, paid weekly by EFT, card only?"
- **Success line: at least 6 of 10 say yes and sign up.**
- If fewer do, the price, the fee or the card-only rule has to change before anything else. Go back to pricing.md.

**Test B, buyers (about R1 500 in Meta ads):** two ads to the launch zone, R350 vs R420 for the same 10 km same-day bakkie trip. Each goes to a waitlist on mooovv.com (name, phone, suburb, "what do you need moved?").

- **Success line: 100 waitlist sign-ups in 2 weeks, at under R15 per sign-up, for at least one price.**
- The panel said 15% buy. Real people will be fewer. If real sign-ups fall well short, trust the real people and revisit offer.md and pricing.md, not the ads.

**Test C, concierge pilot (weekend 16–17 Jan):** run 10 real jobs for waitlist people through the app with 3–5 test drivers, at the winning price. Watch every job. The questions to answer:

- Did a driver accept within 3 minutes?
- Did the item arrive undamaged?
- Would the customer book again?

## Step 2: the countdown

The critical path is marked ⚑: if one of these slips, the launch date moves.

| week of | legal and money | build | brand | marketing | team |
| --- | --- | --- | --- | --- | --- |
| 21 Dec | ⚑ register the (Pty) Ltd on BizPortal; open the business bank account | build: card-only switch, pickup/drop-off photos, 30-min free cancel | ⚑ CIPC trade mark search for Mooovv vs Moove (attorney if close) | buy mooovv.co.za or switch email to @mooovv.com | — |
| 28 Dec | ⚑ apply for a Paystack live account with the company docs | test the builds; `bash supabase/tests/run.sh` | claim @mooovv handles everywhere | set up waitlist form on mooovv.com | write the 1-page driver guide |
| 4 Jan | Information Officer registration (POPIA); lawyer reviews terms and driver agreement | ⚑ submit to Google Play and the App Store (review takes days) | sticker artwork; get quotes | **Test B ads live** | **Test A: 10 driver interviews** |
| 11 Jan | public liability quote from a broker | fix what Test C finds | print magnetic stickers | posters and till cards to 5 second-hand shops (marketing.md) | ⚑ approve the first 20 drivers; WhatsApp group |
| 18 Jan | update terms.html with the company details | app live in the stores | — | "Meet the drivers" clips; 28 Jan WhatsApp to the waitlist | ⚑ recruit up to 30 drivers |
| 25 Jan | — | load test: 10 fake jobs at once | — | campaign from marketing.md | **soft open Sat 30 Jan**: waitlist only, in the zone |
| **1 Feb** | | | | **public launch** | |

**Turn off peak pricing for bakkies on 1 Feb, and turn it back on on 1 March.** The campaign's launch offer ends on 28 Feb, so it must match. Update the pitch's "until 31 January" line to "until 28 February" before any ad uses it.

## Step 3: launch day run sheet (Mon 1 Feb)

Nick is on leave or working from home that day.

| time | what |
| --- | --- |
| 06:30 | Check Supabase, Paystack and Maps are up; do a test booking and cancel it |
| 07:00 | Driver group: "We're live! Who's online?" Target 5+ by 08:00 |
| 07:30 | Launch post on FB groups, Instagram and TikTok, plus WhatsApp to the waitlist |
| 08:00–18:00 | Watch every request live. If one expires: post it in the driver group (SOP C) and phone the customer to apologise |
| 10:00 | Boost the launch post (R200) if drivers are accepting within 3 min; **hold if not** |
| 12:00 | Mid-day check: jobs, expired requests, any reports |
| 15:00 | Second post: "Bought it this morning? Home by tonight." |
| 18:00 | Evening drivers online? 2+ |
| 20:00 | Day 1 numbers in a note: jobs, acceptance %, first-time customers, problems. Thank the drivers in the group |

**If something breaks:**

| problem | what to do |
| --- | --- |
| Paystack down | pause the app's Book button (admin setting) and post an honest status |
| No drivers | stop the ads and phone the lead driver |
| A damage report | SOP B, first reply within 24 hours |

## Step 4: the first 30 days

**Weekly numbers:**

| number | target | change something if |
| --- | --- | --- |
| Completed jobs a day | 2 in week 1, rising to 4 by week 4 (cfo.md ramp) | under **3 a day by day 30** (break-even, cfo.md) |
| Accepted within 3 min | 80%+ | under 80%: recruit, stop ads |
| Cost per first booking | under R60 | over R100 for 2 weeks (marketing.md) |
| Second booking within 60 days | 15%+ | under 15% by day 60 |
| Reports per 100 jobs | under 3 | over 5: retrain or pause drivers |

**Reviews:**

- **Day 7:** Are drivers staying online? Which suburb and hour loses requests? Is anything breaking in the app?
- **Day 14:** Which channel brings bookings (FB groups, ads, shops, stickers)? Move the reserve budget to the winner.
- **Day 30:**
  - Is the business at or above break-even (3 jobs a day)?
  - What do real customers say about the price and the damage worry, compared with the panel?
  - Decide: widen the zone, add the loader push, start scheduled bookings, or fix supply first.
  - Then update numbers.json with real figures and re-run the CFO and plan.
