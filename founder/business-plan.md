# Mooovv · Business plan

**Verdict: Not yet**

- ✓ Each job earns R55.28 before fixed costs (79% contribution).
- ✓ Year 1 operating profit: R230,110.
- ✓ Break-even is 3 jobs a day against a capacity of 120.
- ✗ 3 of 20 simulated buyers buy (15%, the bar is 25%).

| key number | |
| --- | ---: |
| Price | R70.00 a job |
| Profit margin at plan | 71% per job |
| Break-even | 3 jobs a day |
| Year 1 operating profit | R230,110 |
| Startup spend | R24,963 |
| Cash needed before it pays for itself | R26,517 |
| Startup money earned back | month 5 |
| Buyer panel | 3 buy · 17 pass |

## The idea

- What it is: an on-demand app (like Uber) to book a bakkie, van, flatbed, furniture truck, tipper or tow truck, with optional loaders, to move furniture, big items, rubble or a vehicle; drivers with their own vehicles sign up in the same app and earn per job.
- Who it is for: households and small businesses in Durban (eThekwini) who need something big moved today and don't own a bakkie: people moving flats or houses, buying furniture or appliances second-hand (Marketplace, Gumtree), clearing rubble or garden refuse, or needing a car towed. On the supply side, owner-drivers of bakkies, vans and trucks who want extra paid work.
- What it sells, at what price: a moving job with the full price shown before booking. Base fare + per km on the road route + R150 per loader (0 to 4) + a flat waiting fee per leg for loading/offloading, with busy-time increases (weekends +10%, month-end +15%, after hours +20%). Base / per km: bakkie R250 + R12/km, panel van R380 + R15/km, flatbed R620 + R19/km, furniture truck R780 + R22/km, tipper R950 + R25/km, tow truck R900 + R30/km. Waiting fee per leg: R50 to R150 by vehicle. Example: a 10 km bakkie job is about R420; a 10 km furniture truck with 2 loaders about R1 450. Mooovv keeps 20% of every fare; drivers keep 80%. Pay by card (Paystack) or cash.
- Where and how: Durban first (Ballito to Amanzimtoti, inland to Hillcrest). Customers book in the app (Android and iPhone, built in React Native on Supabase) or start from mooovv.com. Each request is offered to the 3 nearest free drivers at once; first to accept gets it; only vehicles with a free driver nearby can be booked; requests expire after 3 minutes. Live tracking, in-app calling, ratings, verified-driver badge.
- Model and risk: a marketplace, not a moving company. Drivers are verified independent operators; the customer and driver each carry their own risk and insurance. Mooovv pays out nothing for damage; customers can report a problem with a photo within 3 days and it is shared with the driver. Items worth over R25 000 need the customer's own insurance.
- Budget and constraints: solo founder (Nick, a software engineer in Durban with a full-time job) who has built the app, admin page and website himself; no budget figure given yet. App not yet on the stores; no drivers or customers signed up yet. Domain mooovv.com is live.

## Summary

**Verdict: Not yet.** The money works, but not enough buyers say yes. On the panel, 15% of simulated buyers would book; the bar is 25%. This changes when real people in Durban prove the panel wrong, or when the offer answers the damage fear. That means /founder-launch's real tests first, then /founder-offer.

**The business:** Mooovv is an app to book a verified bakkie in Durban, priced before you book. It launches with same-day pickups of single items in Berea, Glenwood, Morningside and Westville, aimed at people who just bought something big on Marketplace or are moving out with no bakkie. Drivers are independent owner-drivers who keep 80% of the fare.

**The three numbers** (cfo.md, at a R350 fare, card only):
- **79%** of Mooovv's R70 fee is left after per-job costs (R55.28 a job).
- **Break-even is 3 jobs a day**, because fixed costs are only R4 871 a month. That only holds while Nick isn't paid.
- **Year 1 operating profit is R230 110**, if jobs ramp from 2 to 30 a day. That ramp is the weakest guess in the plan.

**Where the board and the panel agreed:**
- Narrow it to one wedge (same-day bakkie).
- Trust and damage are the main barrier.
- Buyers with a deadline and no bakkie are the ones who book.

**Where they disagreed:** the board saw the informal bakkie driver as beatable on convenience. The panel's hagglers and people with "a bakkie guy" said no at both R420 and R350.

**The offer re-test:** the buy rate didn't move (15% at both prices). Trust objections halved, but price and habit objections rose. So the gap is the market and the price, not the wording.

**Biggest risk:** too few drivers online, so requests expire and first customers never come back. **What to do:** recruit 20–30 drivers before launch, and stop ads whenever fewer than 80% of requests are accepted within 3 minutes.

**What Nick needs to start:**
- About **R26 500** in cash (cfo.md).
- **Two weeks of real tests** (launch.md): 10 bakkie owners asked whether R280 a job works for them, and a R350 vs R420 waitlist ad test.

**The one thing to do this week:** register the company on BizPortal, so that Paystack, the trade mark and the terms can all go into the company's name.

*The panel is simulated buyers and the numbers are projections. Real customers and real quotes confirm them. This isn't financial, legal or tax advice.*

## What the board said

**Vote: 3 × FUND IF · 0 fund · 0 pass. Average score 4.0 / 10.**

### Risks more than one member raised (first)

1. **The cold start / empty map.** Zero drivers today; a request that finds no free driver and expires is the whole first experience (all three).
2. **No focus.** Six vehicle types, loaders, rubble, moves and towing split a tiny driver pool and blur the one job to do brilliantly (Offers, Monopoly, Product).
3. **Trust and damage.** "Mooovv pays nothing" answers neither of the buyer's two big fears: the driver doesn't come, the item gets broken. Buyers will blame the brand anyway (Offers, Product).
4. **Commodity vs the informal operator.** Without a guarantee, the only edge over a Facebook bakkie guy is convenience, and the 20% cut either raises the price or lowers driver pay (Offers, Monopoly).
5. **Leakage through cash and phone numbers.** After one job, driver and customer can deal off-app at 80% of the fare (Monopoly; Product on cash).

### Where they disagreed

- **Damage cover.** Offers wants basic cover folded into the fare; Product only asks for a designed dispute experience even if Mooovv pays nothing.
- **Cash.** Product wants card-only at launch; Offers and Monopoly don't require it.
- **Which wedge.** All three want one niche, but Offers leans to Marketplace pickups, Monopoly leaves it open, Product says bakkie same-day single items and parks tow and tipper.

### Conditions (checklist for the rest of the pack)

- [ ] **One wedge at launch:** bakkie (+ optional loader), same-day pickups of single items and small loads (Marketplace/Gumtree buys, store pickups), in a small Durban zone. Park tow and tipper. *(Offers 1, Monopoly 1, Product 1)* → offer, marketing, launch
- [ ] **Supply before demand:** 20–30 verified active bakkie drivers in the zone before opening to customers; most requests accepted within 3 minutes. *(Offers 4, Monopoly 1, Product 2)* → ops, launch
- [ ] **A real guarantee:** at least a no-show / on-time promise; damage cover from an insurer partner considered inside the fare. *(Offers 2)* → offer, CFO
- [ ] **A designed damage/dispute flow:** expectations before booking, photos before and after, a named contact, an outcome timeline. *(Offers 3, Product 3)* → offer, ops
- [ ] **Reasons to stay on-platform:** e.g. cover only on app-booked trips, faster driver payouts, repeat jobs routed by rating. *(Monopoly 2)* → offer
- [ ] **Cash that keeps the record and the 20%:** card-only at launch, or cash with commission and receipt intact. *(Product 4)* → ops, CFO
- [ ] **Buyers pick it over the informal operator** at a price that keeps the 20%. *(Offers 5)* → consumer panel, pricing
- [ ] **A competitor gap exists** in Durban. *(Monopoly 3)* → competitors ✔ (see competitors.md: no app with dense Durban supply found; Uber Courier Bakkie announced for Durban is the main threat)
- [ ] **First 100 customers with a cost per customer** a part-time founder can run. *(Monopoly 4)* → CFO, marketing
- [ ] **Scheduled bookings before chasing month-end house moves.** *(Product 5)* → later

### The strongest version the board can see

Not "Uber for every truck" across Durban. The strongest version is **"a bakkie at your door within the hour, price fixed before you book"**. It starts with second-hand buyers in a few dense suburbs who've just bought a couch or fridge on Marketplace and need it home today. Behind it sits a hand-recruited pool of vetted bakkie drivers who are busy enough to stay on the app. That's narrower than what was pitched. Trucks, tippers, tows and house moves come once that one experience works every time.

## The competition

Researched 19 December 2026 from public sources only; every row links its source in `competitors.csv`. Where a source could not be reached or gave no number, it says so.

### 1. The table (most direct first)

| Competitor | Type | Where | Comparable price | What it sells | Their line |
|---|---|---|---|---|---|
| Uber Courier Bakkie | Direct | Uber app; Johannesburg first, Cape Town and Durban announced (Dec 2024) | Not published (upfront in app) | On-demand bakkie, items up to 1 ton | "Courier Bakkie" under Uber Courier |
| Droppa | Direct | App + web, national, with Elite Truck Hire | Not published | Bakkie and truck hire on demand; now also rides and parcels | "Uber for bakkies" (press) |
| Haulx (MzansiLoad) | Direct | iOS app | Not published | Bakkie, van, truck on demand; chat, SOS, card or cash | "Need a bakkie, truck or van quickly…" |
| ThreeOnly Delivery | Direct | App; launched Johannesburg 11 Dec 2026 | Not published | On-demand goods transport, verified drivers, auto refunds | "Moving goods made simple." |
| Roadify | Direct (tow) | iOS / web | Not published | Towing and roadside assistance, nearest provider | — |
| Wise Move | Indirect | Web marketplace of moving companies, incl. Durban | R1 500 (1-bed flat, driver + assistant, loading included), R2 400 (2-bed flat) | Fixed-price quotes for scheduled moves | "book online now" |
| Gumtree / Facebook bakkie hire | Substitute | Every Durban suburb | Quote by phone / WhatsApp | Owner-driver bakkies, vans, 4–8 ton trucks, rubble removal | "BAKKIE FOR HIRE AROUND DURBAN" |
| Insurer roadside assist | Substitute (tow) | Insurance apps | Free / included for policyholders | Tows for personal cars | — |
| Self-drive bakkie rental | Substitute | Rental companies | Not checked | Rent and move it yourself | — |

### 2. Price range for the comparable job

Almost nobody publishes a price. The only public fixed prices found are Wise Move's mover listings: **R1 500** for a 1-bedroom flat and **R2 400** for a 2-bedroom flat, loading included. Uber, Droppa, Haulx and ThreeOnly show prices only inside their apps; informal operators quote per call. **Open question:** the real price of a 10 km bakkie job on Uber Courier Bakkie and Droppa in Durban — check in their apps before launch.

Mooovv for comparison: bakkie 10 km ≈ R420; furniture truck 10 km with 2 loaders ≈ R1 450.

### 3. Positioning map (price transparency × instant availability)

```
                 instant, in an app
                        │
   Uber Courier Bakkie ●│● Droppa   ● ThreeOnly   ● Haulx
                        │            ← Mooovv aims here, with the price
  hidden price ─────────┼──────────────────────── price shown upfront
                        │
   Gumtree/Facebook ●   │                  ● Wise Move (fixed quote)
                        │
                 days ahead, by phone/quote
```

### 4. What customers complain about (ranked)

Specific reviews for Droppa, Haulx and Uber Courier Bakkie could not be found; the complaints below are for Uber in South Africa overall, the closest evidence for how app-based moving is judged. **Thin for the bakkie products themselves.**

1. **Drivers cancel or never arrive.** A regular complaint is that a driver accepts a trip but never arrives or drives around until the customer cancels ([BusinessTech](https://businesstech.co.za/news/?p=814977)).
2. **Prices higher than the estimate / unclear charges.** Hundreds of reviews cite unclear charges or shifting fares ([Daily Maverick](https://www.dailymaverick.co.za/article/2025-03-06-from-disruption-to-dilemma-uber-faces-backlash-over-transparency-and-driver-earnings-in-sa.md)); one delivery went from R114 to R337 ([TopAuto](https://topauto.co.za/?p=136803)).
3. **Support that doesn't answer.** Complaints through the app "are either ignored or met with generic responses" ([Techpoint](https://techpoint.africa/general/ubers-reputation-in-south-africa/)).
4. **Vehicle condition and driver conduct** ([TopAuto](https://topauto.co.za/features/77804/most-common-uber-complaints-in-south-africa/)).
5. **Goods held hostage:** a delivery driver kept a package until paid more ([TopAuto](https://topauto.co.za/?p=133466)) — thin, one report.

Scale: Uber SA scores 1.6/5 on HelloPeter across more than 4 500 reviews ([TopAuto](https://topauto.co.za/features/133466/uphill-battle-for-uber-in-south-africa/)).

### 5. The gap

- **Durban, today, with the price shown first.** The app players are Johannesburg-led (Uber's bakkie launched in Johannesburg; ThreeOnly launched in Johannesburg). Durban's real market is still Gumtree and WhatsApp, where every job needs a call and a quote.
- **Trucks and tippers, not just bakkies.** Uber's product stops at one ton; rubble and garden refuse in Durban are served by informal tipper and 4–8 ton operators on Gumtree with no booking app.
- **Reliability as the promise.** The top complaint about app transport is drivers who accept and don't come. Mooovv's dispatch (offer to the 3 nearest free drivers, only show vehicles with a free driver, expire after 3 minutes) is aimed straight at this — but it is unproven until real drivers are on it.
- **The tow niche is thin and fragmented** (small apps with no visible reviews, plus insurer roadside cover), so it's an add-on, not the wedge.

### 6. The threat

**Uber** can copy Mooovv fastest: it already has Courier Bakkie, millions of users and announced Durban. If Uber switches Durban on, it wins casual one-off bakkie jobs on brand alone. Mooovv's defence has to be what Uber doesn't do: trucks, tippers and tows; loaders; price shown upfront with no fare changes; and a dense, vetted pool of Durban drivers who answer fast. **Droppa** is the second threat (national fleet partner, trucks).

## The buyer panel

**3 buy · 17 pass** (15% buy) out of 20 simulated buyers. Seed 7, so the same cards can be dealt again.

These are simulated buyers, not customers. Use this to find objections and weak spots, then confirm the big ones with real people before you spend.

### By segment

| group | buyers | buy rate |
| --- | ---: | ---: |
| Higher income homeowner | 4 | 25%  (thin) |
| Middle income professional | 9 | 22% |
| Lower income, renting | 7 | 0%  (thin) |

### By buying behaviour

| group | buyers | buy rate |
| --- | ---: | ---: |
| Renovator / garden clean-up | 2 | 50%  (thin) |
| Month-end flat mover | 4 | 25%  (thin) |
| Marketplace bargain buyer | 4 | 25%  (thin) |
| Small business owner | 2 | 0%  (thin) |
| Has a bakkie guy | 3 | 0%  (thin) |
| Reads every review | 2 | 0%  (thin) |
| Haggler | 3 | 0%  (thin) |

### By income

| group | buyers | buy rate |
| --- | ---: | ---: |
| R169,000 to R350,000 | 7 | 29%  (thin) |
| R350,000 and up | 7 | 14%  (thin) |
| under R169,000 | 6 | 0%  (thin) |

### Why they pass

| reason | buyers | in their words |
| --- | ---: | --- |
| trust | 6 | "When I deliver furniture it's my customer's stock, and if a stranger's driver scratches it and Mooovv pays nothing, I'm the one who pays. I already have a guy with a bakkie I phone a few times a year, and my cousin on the family group will lend his before I pay R420 to an app." (P002) · "It's a brand-new app with no reviews from anyone I know, and I'm not letting strangers carry my fridge up two flights of stairs on that basis. When I need something moved I'll ask friends for a mover they've used, or use a company with a track record." (P007) |
| price | 6 | "I move at month-end, exactly when you charge extra, and my bakkie guy does a flat move for less than your truck while my friends carry everything down the stairs for free. R1,450 plus loaders is more than a week of my wages, so I'm not paying that." (P006) · "R420 for 10 km is too much when my bakkie guy does it for about R250 cash, and I can haggle him lower. Plus I only need something moved every few months, not this month." (P008) |
| habit | 4 | "When I've got rubble or garden refuse, I phone one of the bakkie guys who park by the hardware store and we agree on a cash price, usually less than R420. With an app that sets a fixed price, and then adds R150 for every loader I need to get bags down two floors, I'd be paying more for something I already sort out myself." (P003) · "I've got a bakkie guy on WhatsApp who does a couch run for about R300 cash and I trust him. I only need something moved a few times a year, so I'm not downloading a new app to pay more for a stranger." (P004) |
| need | 1 | "I only move every year or two, and when I do my friends help and someone borrows a bakkie, so this month I just don't have anything big to shift. I might keep the app in mind for a Marketplace couch, but I wouldn't book on a normal week." (P005) |

### Why they buy

| reason | buyers | in their words |
| --- | ---: | --- |
| need | 3 | "My lease ends this month and none of my mates has a bakkie, so I'd book one bakkie (maybe a truck) for moving day and my friends do the carrying. R420 or so is nothing next to the hassle, and seeing the price upfront helps." (P001) · "My lease ends this month and I have to get my flat moved somehow, so I'd probably book the truck once, but only after I've checked what the cash bakkie guys on Gumtree are charging. Seeing the full price upfront and having a verified driver I can track is better than a random number off Marketplace." (P011) |

### What would flip a no

- Some damage cover, even basic, included or as a cheap add-on, plus someone in the family group saying they used it and it went fine.
- A clear rubble or refuse removal option with a fixed price that includes taking it down the stairs and dumping it, and that's no more than about R450 all in.
- My guy not being available on a Saturday when I urgently need something moved, and Mooovv covering damage up to a reasonable amount.
- Some basic damage cover included up to a set amount, or a cheap add-on for it, at the moment I actually have a Marketplace buy to collect.
- If my bakkie guy let me down at month-end and a bakkie with one loader was about R350 with no month-end extra, I'd try it once.
- A lot of real reviews (4.5 stars or more) from Durban people, ideally a friend vouching for it, plus some damage cover, even optional, that actually pays out for stair carries.
- If it came out cheaper than my guy, around R250 for a short bakkie trip, or if they covered damage so I'm getting something extra for the money.
- A no-show guarantee: if the driver doesn't arrive, Mooovv gets me another one within the hour or refunds me and pays something toward the trouble, plus real reviews from people who've used it.
- A price close to R250 for a short trip, or someone in my family WhatsApp saying they used it and it was fine and cheap.
- If my guy lets me down on a day I really need it, and Mooovv shows a driver is guaranteed to arrive or I get my money back, I'd try it once.
- Damage cover on the trip, even optional for a small fee, up to a few thousand rand, so I'm not out of pocket if a driver breaks my stock.
- My bakkie guy being unavailable on a day I really need it, plus a price close to what I pay in cash, around R300 for a short trip, and some cover if they break my stuff.

Buyers say they would buy **1.0 times** in the first month on average.

20 buyers gave all four price answers. Run founder-pricing's van_westendorp.py on the answers folder.

## Pricing

The prices below are what the customer pays. Mooovv keeps 20% of each fare. The panel is made of simulated buyers, so treat these results as prices to test, not proof.

### 1. The price

The panel's price curve is in `pricing-curve.md`, from 19 buyers pricing the bakkie trip. One buyer priced a truck move and was left out.

| point | price |
| --- | ---: |
| Too cheap to trust (PMC) | R217 |
| Least resistance (OPP) | R251 |
| Indifference (IPP) | R349 |
| Too expensive (PME) | R501 |

**The R420 we use today for a 10 km bakkie trip is inside the acceptable range, but near the top.** Half the panel already calls R400 "getting expensive". The informal bakkie driver they compare us with costs about R250 to R300 cash, and they can haggle with him.

**Recommendation: test a single-item bakkie trip at about R350 for up to 10 km.** That is the panel's indifference point, and about R50 to R100 above the cash driver. The gap is what the buyer pays for the fixed price, the speed and the record of the job.

What each fare means for the business, from `unit_economics.py`. Variable costs are held at the R420 levels, so the low fares are slightly pessimistic.

| fare | Mooovv's 20% | left per job after costs | break-even | year 1 profit |
| ---: | ---: | ---: | ---: | ---: |
| R420 | R84 | R69.85 | 3 jobs/day | R306,165 |
| R380 | R76 | R61.85 | 3 jobs/day | R264,405 |
| R350 | R70 | R55.85 | 3 jobs/day | R233,085 |

At R350 the driver earns R280 per job, against R336 at R420. **Whether drivers will accept that is the real question.** No panel can answer it, so ask 10 bakkie drivers before changing the rates (see launch.md).

In the app, R350 means lowering the bakkie base or per-km rate in `vehicle_types`. **Nothing has been changed in the app.**

### 2. The ladder

| rung | what | why step up |
| --- | --- | --- |
| Bakkie | one item or a small load | the wedge |
| Bakkie + loader (+R150) | someone carries it up the stairs | 2nd floor, no lift: several panel buyers raised this |
| Van / furniture truck + loaders | a flat move | month-end movers (later, once scheduled bookings exist) |

Tow and tipper are parked at launch, as the board asked.

### 3. The opening offer

**No weekend, month-end or evening extras on bakkie trips until 31 January 2027.** Three panel buyers objected to the month-end surcharge specifically. The surcharge lands exactly when people get paid and move. The offer has a real end date and doesn't train people to wait for a discount. It is not a "was R420" anchor.

### 4. What to test with real buyers

Two prices: **R350 and R420** for the same 10 km single-item trip.

Run two Facebook Marketplace-style ads or two landing pages, one per price, each with a "Book" button that leads to a waitlist. Then compare the number of sign-ups per 100 clicks.

### 5. The panel's price objections, in their words (for marketing)

1. "R420 for 10 km is too much when my bakkie guy does it for about R250 cash, and I can haggle him lower." (P008)
2. "For a R700 Marketplace couch, R420 plus R150 a loader is almost the price of the couch." (P016, paraphrased)
3. "I move at month-end, exactly when you charge extra." (P006)

## The offer

Method: the Offers lens (value equation, problem list, stack). It summarises a well-known framework and is not quoted from any book.

**Fixed by the founder:** Mooovv pays nothing for damage, refunds no fees and carries no risk. Every part of the stack below works within that rule. Anything that would need Mooovv to pay out is marked **needs an insurer**.

### Problem list (in the buyer's words, from both panels and competitors.md)

**Before booking**
1. "R420 is more than my bakkie guy." (price; 6 buyers)
2. "I can haggle my guy, not an app."
3. "Will a stranger actually turn up?" (no-show)
4. "It's new, no reviews from anyone I know." (trust; 6 buyers)
5. "I'm giving a stranger my address."
6. "Month-end costs extra exactly when I move."
7. "Do they even take rubble / go to the dump?"
8. "Is R420 just the start, with extras on top?"
9. "I pay cash."

**During**
10. "Second floor, no lift, who carries it?"
11. "The seller wants it gone today."
12. "A flat move is 3–4 trips at a per-trip price."
13. "On the 31st nobody will accept."

**After**
14. "If it's broken, Mooovv pays nothing."
15. "My home insurance doesn't cover business stock."
16. "Who do I even complain to?"
17. "My customer's furniture: I pay if it's damaged."
18. "If my usual guy lets me down, I have no backup."

### Solutions, scored

Value runs from 1 to 5. Cost runs from 1 to 5, where 1 is cheap.

| # | solution | value | cost to Mooovv | keep? |
| --- | --- | ---: | --- | --- |
| 1 | Test R350 single-item trip (pricing.md) | 4 | 1: R14 less per job | test |
| 3 | **No driver, no charge**: pay only once a driver accepts | 4 | 1: R0 | ✅ |
| 3 | **30 min late → cancel free** | 4 | 1: R0 (no fee charged) | ✅ |
| 4 | Show the driver's rating, number of jobs and photo before arrival | 3 | 1: built | ✅ |
| 6 | **Launch month: no busy-time extras on bakkie trips** | 3 | 2: driver earns less on those jobs; Mooovv ~R8 | ✅ (ends on a set date) |
| 8 | All-in price shown before booking (built) | 3 | 1 | ✅ |
| 10 | Loader R150 (built) | 3 | 1 | ✅ |
| 14/16 | **Photo at pickup and drop-off + an answer within 3 days** | 3 | 2: needs a build | ✅ |
| 7 | Rubble-to-the-tip option with tip fee in the price | 3 | 3: tipper parked by the board | later |
| 12 | Flat-move package: half-day bakkie, unlimited trips within 10 km | 4 | 3: needs hourly pricing | later (with scheduled bookings) |
| 13 | **Book ahead** for a set time | 4 | 3: needs the scheduled-bookings build | next build |
| 9 | Cash | 2 | 4: loses the 20% and the record (board) | ❌ card only at launch |
| 14/15/17 | Damage cover up to a set amount, optional add-on | **5** | **needs an insurer** | founder's decision |
| 18 | "Your backup when your guy can't" positioning | 3 | 1 | ✅ in marketing |

### The stack

- **Core:** "A verified bakkie at the seller's door, usually within the hour, at a price fixed before you book." It is sold on the outcome (your couch home today), not on the app.
- **Bonus 1, No driver, no charge:** answers the no-show fear. Costs nothing.
- **Bonus 2, The photo record:** the item is photographed at pickup and drop-off, and every report gets an answer within 3 days. This answers "who do I complain to?" without a payout. The 3-day window and the report flow already exist. **The pickup/drop-off photo step still has to be built** (see ops.md).
- **Guarantee: "30 minutes late, cancel free."** No money moves, so the CFO's cost is R0 whatever the claim rate. It is the strongest promise possible under the founder's no-payout rule.
- **Urgency (true):** no busy-time extras on bakkie trips for the launch month, with a fixed end date. No countdowns and no "only 3 left".
- **Name:** **Mooovv Same-Day Bakkie**.

### Value equation

Scores are out of 10, comparing v1 with v2.

| element | v1 | v2 | what moved it |
| --- | ---: | ---: | --- |
| Dream outcome (couch home today) | 5 | 7 | the same-day Marketplace framing |
| Perceived likelihood it works | 3 | 4 | no driver no charge, 30-min cancel, photo record (but no damage cover and no reviews) |
| Time to result | 7 | 8 | "usually within the hour" |
| Effort and sacrifice | 5 | 6 | fixed all-in price, no busy-time extras, loader option |

### Re-test: same 20 buyers (seed 7), pitch v2

| | v1 (`panel/`) | v2 (`panel-v2/`) |
| --- | ---: | ---: |
| Buy rate | **15%** (3/20) | **15%** (3/20) |
| Purchases per buyer, first month | 1.0 | 1.7 |
| Pass for **trust** | 6 | 3 |
| Pass for **price** | 6 | 6 |
| Pass for **habit** | 4 | 6 |
| Pass for **need** | 1 | 2 |
| Acceptable price range | R217–R501 | R153–R450 |

**The buy rate didn't move.**

- **What changed:** trust objections halved, and the "no driver, no charge" and "cancel free" promises landed. Some buyers swapped places: P009 (month-end mover, worried about no-shows) and P013 (small business) now buy; P011 dropped out on trust, and P015 (rubble) dropped out because the new pitch is about furniture.
- **What didn't:** people with a bakkie guy, hagglers and lower-income renters said no to both offers. R350 is still about R100 above what they pay in cash. In round 1, **damage cover** was the top flip (10 of the 17 who passed). In round 2 it fell to 4 of 17, and a lower price (about R200–R250) became the most common flip.
- **An honest caveat:** the panel's price answers dropped once the pitch said R350 (their "bargain" median went from R250 to about R200). Simulated buyers anchor on the price they're shown, so neither price curve proves what Durban will pay. The real two-price test in launch.md will.

**Conclusion, following the skill's own rule:** when the offer changes and the buy rate doesn't, the problem is the market and the price, not the offer. The people who buy are those **with a deadline and no bakkie**. Mooovv should target them, not try to convert people who already have a bakkie guy.

### Founder decision needed

Damage cover remains the strongest lever. Mooovv can't offer it without a licensed insurer. Two ways to get it:

- an optional per-trip add-on the customer pays for, through an insurer partner
- ask drivers to carry goods-in-transit cover

Nothing has been promised in the pitch.

## The numbers

Every number below comes from the input file. Nothing is looked up or guessed.

### One job

| line | per job |
| --- | ---: |
| Price | R70.00 |
| Paystack card fee on the full R350 fare (card only at launch: 2.9% x R350 + R1, + 15% VAT) | -R12.82 |
| Paystack payout transfer to driver (R3 per weekly transfer, ~15 jobs per transfer) | -R0.20 |
| Google Maps routes and search (mostly inside the monthly free cap) - estimate | -R1.00 |
| SMS sign-in codes, spread over jobs - estimate | -R0.50 |
| Launch-month busy-time waiver (~30% of jobs x ~R8 fee, averaged over year 1) - estimate | -R0.20 |
| **Contribution** (what each job leaves to pay the fixed costs) | **R55.28** (79%) |

### The margin that matters

Fixed costs: R4,871 a month (Supabase Pro ($25 at ~R18.50/$) - FX estimate R463, Apple Developer ($99/yr, monthly share) R153, Domain mooovv.com - estimate R25, Business email - estimate R130, Support phone and data - estimate R300, Bookkeeping - estimate R800, Ongoing marketing (social ads, flyers) - founder's choice, estimate R3,000, Founder salary (Nick works unpaid while employed full-time) R0).

- **Break-even: 3 jobs a day.** Below that you lose money every month.
- **Profit margin at your plan** (30 a day): **71%** of every sale, after every cost.
- Capacity: 120 a day.

### Year 1, month by month

| month | jobs a day | revenue | profit | cumulative (after R24,963 startup) |
| ---: | ---: | ---: | ---: | ---: |
| 1 | 2 | R4,200 | -R1,554 | -R26,517 |
| 2 | 4 | R8,400 | R1,763 | -R24,755 |
| 3 | 6 | R12,600 | R5,079 | -R19,675 |
| 4 | 8 | R16,800 | R8,396 | -R11,279 |
| 5 | 10 | R21,000 | R11,713 | R434 |
| 6 | 12 | R25,200 | R15,030 | R15,464 |
| 7 | 15 | R31,500 | R20,005 | R35,469 |
| 8 | 18 | R37,800 | R24,980 | R60,449 |
| 9 | 20 | R42,000 | R28,297 | R88,746 |
| 10 | 23 | R48,300 | R33,272 | R122,018 |
| 11 | 26 | R54,600 | R38,247 | R160,266 |
| 12 | 30 | R63,000 | R44,881 | R205,147 |

- **Year 1 operating profit: R230,110** on R365,400 of revenue.
- After the R24,963 startup spend: R205,147.
- Startup money earned back: month 5.
- Cash you need before it pays for itself: **R26,517**.

### What if

| scenario | margin at plan | break-even a day | year 1 profit |
| --- | ---: | ---: | ---: |
| Base plan | 71% | 3 | R230,110 |
| Price -10% | 68% | 4 | R193,570 |
| Volume -20% | 69% | 3 | R172,397 |
| Unit costs +15% | 68% | 4 | R218,584 |

No red flags in these numbers. They are only as good as the inputs: check every cost against a real quote.

## Marketing

The evidence comes from `panel/results.md` (offer v1) and `panel-v2/` (offer v2), plus `competitors.md`, `pricing.md` and `cfo.md`. The panel buyers are simulated, so their quotes are research only. **None of them may appear in an ad as a customer quote.**

### Who to reach first

In both rounds, nearly every "yes" came from people with a deadline and no bakkie: a lease ending, or a Marketplace item the seller wants collected today. People who already have a bakkie guy, or who haggle, said no to both offers. So the first audience is people who need something moved **today or this week**, not the whole of Durban.

### Positioning

1. **(Recommended)** For Durban people who've just bought something big second-hand and need it home today, Mooovv is the bakkie app that gets a verified driver to the seller's door within the hour at a price fixed before you book, unlike phoning round bakkie guys and haggling.
2. For renters moving out at month-end with no bakkie, Mooovv is the app that books a bakkie or truck in minutes, unlike begging a friend for theirs.
3. For anyone in Durban with something too big for the car, Mooovv is Uber for big stuff.

**Why version 1:** the board's strongest version is Marketplace pickups. In the panel, people buy on a deadline. And Uber Courier Bakkie is the main threat (competitors.md): version 3 invites a direct comparison with Uber that Mooovv loses on brand. Version 1 wins on speed and density in a few suburbs.

### Channels

| channel | why it fits | cost | how you'll know |
| --- | --- | --- | --- |
| **Facebook Marketplace / FB groups** (Durban buy-and-sell, suburb groups) | the buyer is literally there at the moment of need | R0 for posts; paid boosts R50–R100/day | waitlist sign-ups and bookings tagged "FB" |
| **Meta ads** targeted at Berea, Glenwood, Morningside and Westville, 22–45 | cheap reach; the two-price test runs here | R1 500/month at launch | cost per sign-up, cost per first booking |
| **Second-hand furniture shops & storage units** (posters + QR, a "book a bakkie" card at the till) | their customers need delivery and the shop doesn't deliver | R300 printing | bookings with the shop's code |
| **Drivers' own vehicles** (Mooovv sticker + QR) | each job is an ad in the street | in the driver-recruitment budget | QR scans |

**Not doing at launch:** Google Search ads (Uber and the moving companies outbid us on "bakkie hire"), influencers, radio, and anything outside the launch zone. Tow and tipper aren't marketed until the bakkie works every time.

### The 30-day campaign (launch day = 1 February 2027)

The launch date assumes the countdown in launch.md. If launch moves, every date moves with it.

| date | channel | what goes out |
| --- | --- | --- |
| 18 Jan | FB groups, Meta | Two-price test ads (R350 vs R420), leading to a waitlist |
| 20 Jan | Shops | Posters and till cards in 5 second-hand shops |
| 22 Jan | Instagram/TikTok | "Meet the drivers": a 20-second clip per real driver (with their consent) |
| 25 Jan | FB groups | "How it works in 30 seconds": price → driver → photo at pickup |
| 28 Jan | WhatsApp to the waitlist | "We open Monday 1 Feb in Berea, Glenwood, Morningside & Westville" |
| 1 Feb | All | Launch post plus the launch-month offer (no busy-time extras until 28 Feb; see note) |
| 3, 5, 8 Feb | FB groups | Hooks 1–3 |
| 10 Feb | Instagram | Behind the scenes: a driver's first week (real numbers, with consent) |
| 12, 15 Feb | Meta | Hooks 4–5, aimed at the price winner from the test |
| 17 Feb | WhatsApp | Ask every first customer for an honest review in the app |
| 19, 22 Feb | FB groups | Hooks 6–7 |
| 24 Feb | All | "Month-end's coming: book your move early" (hook 8) |
| 26 Feb | Meta | Hook 9, retargeting waitlist people who haven't booked |
| 28 Feb | All | Launch offer ends tonight (hook 10). This is true, not a fake countdown |
| 3 Mar | — | Review the day-30 numbers (launch.md) |

On quiet days, post a driver's day, a weird item moved (with permission), or how the price is worked out.

**Note:** if launch slips to February, move the pitch's "until 31 January" end date to the end of the launch month too, so the offer never claims a date that's already past.

### Ten hooks

Each hook answers an objection the panel raised.

1. "Bought it on Marketplace? It's home in an hour." (urgency)
2. "R350. Fixed before you book. No haggling, no 'ag, petrol went up'." (price unknown/haggling)
3. "No driver? You pay nothing." (fear of a no-show)
4. "Driver late by 30 minutes? Cancel free." (no-show)
5. "Every item photographed at pickup and drop-off." (damage fear: a record, not a payout)
6. "Second floor, no lift? Add a loader for R150." (stairs)
7. "No month-end extras this month." (surcharge objection)
8. "Lease ending? Book the bakkie before the 31st rush." (month-end movers)
9. "See your driver's rating before they arrive." (strangers)
10. "Launch offer ends 28 Feb." (true urgency)

**Never say** "insured", "guaranteed safe", "Durban's #1" or show fake reviews. Mooovv doesn't pay for damage, and the ads must not suggest it does.

### Budget (first 2 months)

| item | rand |
| --- | ---: |
| Meta ads and boosts | 3 000 |
| Printing (shop posters, till cards) | 300 |
| Driver vehicle stickers | in startup (driver recruitment) |
| Short videos (phone, own time) | 0 |
| Reserve for whatever channel works | 2 700 |
| **Total** | **6 000** (within the CFO's launch-marketing R8 000) |

### The most you can pay to win a customer

- Each job leaves about **R56–R70** after variable costs, at a R350–R420 fare (`cfo.md`, `pricing.md`).
- The v1 panel averaged **1.0 jobs per buyer in the first month**, and most needs are once or twice a year.
- So in year 1, a customer is worth about **2 jobs × R56 = R112**.
- **Spend at most R100 to win a customer**, and aim for under R60.
- At R60 per customer, the 200 new customers a week needed by month 12 (cfo-sources.md) would cost **R12 000 a week** in marketing. That's far more than the R3 000 a month in the CFO's plan. **Growth has to come mostly from free channels and repeat bookings, or the plan's ramp is too optimistic.** CFO: re-run once real costs per customer are known.

### Three numbers to watch every week

| number | change something if |
| --- | --- |
| Cost per first booking | above R100 for 2 weeks |
| Share of requests a driver accepts within 3 minutes | below 80% (a supply problem, not a marketing one: stop spending on ads) |
| Customers who book a second time within 60 days | below 15% |

## Brand

The name, the domain (mooovv.com) and the current look already exist. This file checks them against the positioning in marketing.md ("a bakkie at the seller's door within the hour, price fixed before you book") and lists what still needs doing.

### Name

The founder already chose **Mooovv** and owns mooovv.com. The skill asks for ten candidates. These are listed only as fallbacks in case the checks below turn up a problem.

| name | style | says | risk |
| --- | --- | --- | --- |
| **Mooovv** (current) | invented | movement, playful | sounds like "Moove", see confusion check |
| BakkieNow | descriptive | exactly the wedge | narrow once trucks come back |
| Laaiwa | local (Afrikaans "laai", to load) | local, friendly | hard to spell for some |
| Hamba Haul | local (isiZulu "hamba", go) | Durban roots | "haul" sounds like a removals company |
| Couch Express | descriptive | the Marketplace couch | too narrow |
| Shift | evocative | moving things | generic, many existing marks |
| Loadie | invented | loading, friendly | close to "loadie" slang |
| Gaanv | invented | Mooovv-style spelling of "go" | meaningless to most |
| Bakkie Buddy | descriptive | the friend with a bakkie | sounds informal |
| ChettyMove | founder's name | personal | not a brand for a marketplace |

**Shortlist:** Mooovv, BakkieNow and Hamba Haul. **Recommendation: keep Mooovv.** The domain, app, website and icons already use it, and the triple "o" reads well on an app icon.

#### Checks to finish yourself

These are public searches only. Nothing is registered until you register it, and a trade mark attorney confirms whether the name is clear.

- **Trade mark (South Africa):** search the CIPC register through IP Online, https://iponline.cipc.co.za/, for "Mooovv", "Moove" and "Moov". Check these Nice classes:
  - **39**: transport, removals, delivery booking
  - **9**: the downloadable app
  - **42**: software as a service
  - **35**: online marketplace services

  You can file yourself on IP Online. Anyone filing for you must be a practising SA attorney.
- **Domain:** mooovv.com is yours ✔. Check whether mooovv.co.za is free. The site's business email still says business@mooovv.co.za, so either buy .co.za or change the email to @mooovv.com.
- **Handles:** check @mooovv on Instagram, TikTok, X, Facebook and YouTube, and claim them all the same day.
- **Confusion: needs attention.** A quick search found these similar names:
  - **Moove** (moove.io), a vehicle-financing platform for drivers that says its app is live in South Africa. It sounds identical and works in the same world (drivers, mobility). **This is the biggest trade mark risk; ask an attorney.**
  - Moovah, an SA insurance app
  - Moovs and Moovi, removals and limo software abroad
  - metroMoove, a delivery app in Africa

  None of the competitors in competitors.md uses a similar name.

### Promise, tagline and voice

**One-line promise:** "You'll see the price before you book, and a verified driver will be on the way, or you pay nothing."

**Tagline options:**
1. **Book a Mooovv.** (current, keep it)
2. Big stuff, sorted today.
3. Your bakkie, in minutes.

**Voice, in three adjectives:**

| adjective | do | don't |
| --- | --- | --- |
| Straight | give the price, the time and the catch up front | hide "Mooovv doesn't pay for damage" in small print |
| Local | use "bakkie", "loader" and Durban suburbs | use American "pickup truck", "movers" |
| Light | joke about Marketplace couches | joke about damage, no-shows or money |

**Before and after, using a line from pitch-v1.md:**
- Before: "Each side carries its own risk: Mooovv doesn't pay out if something is damaged."
- After: "Mooovv connects you with an independent driver. If something gets damaged, that's between you and the driver. We'll keep the photos and help you both sort it out."

**Careful:** the "after" line promises help, not money. Only use it once the photo flow exists.

### The look

The current website and app colours, checked against WCAG AA (4.5:1 for normal text):

| colour | hex | job | contrast |
| --- | --- | --- | --- |
| Mooovv orange | `#FF5A36` | buttons, logo, highlights | black text on it 6.8 ✔ · **white text on it 3.1 ✘** (fails for normal text; passes only for large bold text) |
| Deep orange | `#E8492A` | hover, pressed | white text 3.9 ✘ (large text only) |
| Ink | `#000000` | text | on white 21 ✔ |
| Peach | `#FFE8E1` | soft backgrounds | black text 17.9 ✔ |
| Grey | `#4A4A4A` | secondary text | on white 8.9 ✔ |

**Fix:** anywhere white text sits on orange, either:
- make the text black, or
- use a darker orange, **`#C93A1E`**, which gets 5.1 with white text ✔.

Not changed yet. Say the word and I'll update the site and the app.

**Type:** **Fredoka** for headings and **Inter** for body text. Both are free under the Google Fonts SIL Open Font Licence, at fonts.google.com. ✔

**Logo:** the current mark is "Mooovv" in Fredoka with the triple o, and it works on a 32 px icon. Keep it. It needs a one-colour version for the vehicle stickers, and it must be readable from 10 m on a bakkie door.

### The first five touchpoints

1. **Website / app store page:** the first screen says "Bought something big? A bakkie at the door within the hour." It shows the example price and a Book button.
2. **The bakkie sticker:** logo, "Book a Mooovv" and a QR code. Driver consent and placement are in ops.md.
3. **Booking confirmation:** the driver's name, photo, rating and plate, the all-in price, and "Running late by 30 min? Cancel free."
4. **First social post:** a real driver introducing himself (with consent), not stock photos.
5. **Reply to the first complaint, within 24 hours:**
   - say sorry it happened
   - say what was recorded (photos, times)
   - say what Mooovv will do (contact the driver, record the outcome on their profile)
   - say when they'll hear back (within 3 days)
   - never promise money Mooovv won't pay

## Operations

**Zone at launch:** Berea, Glenwood, Morningside and Westville, plus a 10 km radius. The board asked for a small dense zone, and marketing targets these suburbs.

**Assumption:** Nick runs this part-time alongside a full-time job, so the routines below are sized for about 1–2 hours a day.

### 1. The daily cycle

A ★ marks steps the customer sees.

1. **Morning (07:00, 15 min):** check that enough drivers are online. **Aim for at least 5 online from 08:00 to 18:00.** WhatsApp the driver group: "Who's on today?"
2. ★ The customer books in the app: the fixed price, then dispatch to the nearest 3 free drivers (built).
3. ★ A driver accepts; the customer sees the driver's name, photo, rating and plate (built).
4. ★ At pickup, the driver photographs the item. **Still to build.**
5. ★ The driver delivers and photographs the item again. The customer rates the driver; payment is captured (built).
6. **Lunchtime (15 min):** look at requests no driver took. When and where they happened tells you where drivers are missing.
7. ★ Reports: answer each one within 3 days (built: Reports tab in the admin page).
8. **Evening (20 min):** check the day's numbers (jobs, acceptance within 3 minutes, cancellations). Approve new driver sign-ups (built: admin page).
9. **Weekly (Monday, 1 h):** confirm Paystack payouts reached drivers. Follow up drivers with low ratings (auto-pause is built). Run the recruitment push if acceptance is under 80%.

### 2. Suppliers and inputs

| input | supplier | price | source / status |
| --- | --- | --- | --- |
| Card payments and driver payouts | **Paystack** | 2.9% + R1 per card payment (ex VAT); R3 per payout transfer | [Paystack charges](https://support2.paystack.com/hc/en-us/articles/360009881920-What-are-Paystack-s-transaction-charges) ✔ matches numbers.json |
| | Alternative: Payfast | 3.2% + R2 on cards | per a 2026 comparison, [mctaba](https://mctaba.com/learn/payments/south-africa/gateways/payfast-vs-paystack) |
| Backend | **Supabase Pro** | $25/month, $10 compute credit included | [supabase.com/pricing](https://supabase.com/pricing.md) ✔ |
| Maps | **Google Maps Platform** | 10 000 free events/month per SKU, then $2.83–$5 per 1 000 | [pricing list](https://developers.google.com/maps/billing-and-pricing/pricing?hl=en_US) ✔. Set a budget alert in Google Cloud. |
| SMS sign-in codes | Supabase Auth + an SMS provider (Twilio, or a local one like Clickatell or BulkSMS) | **quote needed** | open question |
| Vehicle stickers (magnetic, so drivers can remove them) | Local Durban sign shops | **quote needed** (about 30 × A3 magnetic) | open question |
| Driver goods-in-transit cover (optional, the driver's own) | An insurance broker | **quote needed** | open question; see offer.md |

No real price differs from numbers.json yet. **When the SMS and sticker quotes come in, update numbers.json and re-run the CFO.**

### 3. People

| role | who | hours | pay |
| --- | --- | --- | --- |
| Founder: ops, support, admin approvals, marketing | Nick | about 1–2 h a day + weekends at launch | R0 (numbers.json); paying a part-time ops person R15 000/month would move break-even to about 9 jobs a day |
| Drivers | independent owner-drivers, not employees | they choose when they go online | they keep 80% of the fare, paid weekly through Paystack |
| Loaders | the driver's own helper(s) | per job | R150 per loader per job, passed to the driver |

**Driver rota target for the slow first month:**

| | Mon–Fri 08–18 | Sat 08–16 | Sun 09–14 | evenings |
| --- | --- | --- | --- | --- |
| online drivers | 5+ | 8+ (Marketplace pickups peak) | 3+ | 2+ |

To keep 5+ online at any moment you need **20–30 signed-up, approved drivers**, as the board asked.

**Employment-status risk:** drivers are independent operators, not employees. This has been disputed for ride-hailing platforms in SA. Ask a labour lawyer to review the driver agreement (part of the R6 000 legal estimate).

### 4. Routines (one page each)

**A. Approving a new driver (10 min each)**
1. Open the admin page's Drivers tab.
2. Check that the ID, driving licence, vehicle licence disc and vehicle photos match: same name, same plate, licence not expired.
3. Bakkie check: GVM 3 500 kg or less, so no PrDP is needed (see section 6).
4. Ten-minute WhatsApp video call: confirm it's really them, with the vehicle.
5. Approve. Add them to the driver WhatsApp group. Send the 1-page "how a Mooovv job works" (photo at pickup and drop-off, 30-min lateness rule, no cash).

**B. A customer report**
1. Read the report and the photos.
2. Call or WhatsApp the driver the same day.
3. Write what each side said in the admin note.
4. Mark it Resolved or Closed within 3 days, and send the customer the outcome.
5. Never promise money from Mooovv.
6. If a driver has 2 or more reports, pause them and call them.

**C. No driver accepted (live)**
1. The customer sees "None free nearby" and pays nothing (built).
2. Post in the driver group: "Job in Glenwood, R350, anyone near?"
3. Write down the time and suburb. If it happens 3 times in the same suburb or hour, recruit there.

**D. A driver is late or doesn't show**
1. The customer can cancel free at 30 minutes late. **Building that rule is still to do.**
2. Message the driver.
3. Two no-shows in 30 days → pause the driver.

**E. Weekly payout check (Monday)**
1. In the Paystack dashboard, confirm last week's transfers succeeded.
2. Re-send any that failed (wrong bank details) once the driver has fixed them.

### 5. Tools

| job | tool | cost |
| --- | --- | --- |
| App, dispatch, payments, admin | Mooovv app + Supabase + Paystack (built) | in numbers.json |
| Driver comms | WhatsApp group (free); WhatsApp Business app for support | R0 |
| Bookkeeping | an online package such as Sage or Xero, or a bookkeeper | in the R800/month estimate; get a quote |
| Website | GitHub Pages, mooovv.com (live) | R0 |

### 6. Licences, permits and insurance

These are a checklist to confirm with each authority or a professional. Rules differ and change. This isn't legal or tax advice.

- [ ] **Register a company** (Pty) Ltd on CIPC/BizPortal, https://bizportal.gov.za. A sole proprietorship can't hold the brand separately from you.
- [ ] **Business bank account.** Paystack needs SA registration and a rand bank account.
- [ ] **SARS:** income tax for the company is registered with CIPC. VAT registration is compulsory once taxable turnover passes R1 million in 12 months; ask an accountant whether Mooovv's turnover is the 20% fee or the full fare.
- [ ] **POPIA:** register an Information Officer (free) on the Information Regulator's eServices portal, https://eservices.inforegulator.org.za. Mooovv holds IDs, licences, addresses and live locations. Keep the privacy section on terms.html up to date.
- [ ] **Website disclosures:** the Electronic Communications and Transactions Act requires a site that sells online to show company details, contact details and terms. Add the company name and registration number to terms.html once registered.
- [ ] **Consumer Protection Act:** the terms must be in plain language, and the "Mooovv doesn't pay out" clause must be prominent, not hidden. A lawyer should check this (in the R6 000 estimate).
- [ ] **Drivers:** a valid driving licence for the vehicle class. A **PrDP is required for goods vehicles over 3 500 kg GVM and for all breakdown (tow) vehicles**, per [gov.za](https://www.gov.za/services/driving-licence/professional-driving-permit). **Bakkies at or under 3 500 kg GVM don't need one.** This is another reason to launch with bakkies only: when furniture trucks and tow trucks return, the app must collect and check the PrDP.
- [ ] **Trade mark:** see brand.md.
- [ ] **Insurance:** public liability for Mooovv the company, from a broker quote. Goods-in-transit cover stays the driver's or customer's own unless an insurer partner is signed (offer.md).

### 7. Risk register

| # | risk | likely | how bad | plan |
| ---: | --- | --- | --- | --- |
| 1 | Not enough drivers online, so requests expire | high | high | recruit 20–30 before launch; watch the 3-min acceptance rate daily; stop ads when it's under 80% |
| 2 | Uber Courier Bakkie launches in Durban with subsidised prices | medium | high | stay dense in 4 suburbs; push same-day Marketplace pickups and driver relationships |
| 3 | A damaged-item dispute goes viral | medium | high | photo record, a 24-hour first reply, and terms visible before booking (done) |
| 4 | Drivers and customers go off-app after the first job | high | medium | card only; ratings and the job record only on the app; weekly payouts; consider a lower fee for repeat drivers |
| 5 | A driver is unsafe or commits a crime | low | very high | ID and licence checks, video call, ratings, auto-pause, report to police; consider a criminal record check service (quote needed) |
| 6 | Paystack account under review / payouts delayed | low | high | keep company documents ready; tell drivers the payout day upfront |
| 7 | Nick's day job leaves no time at peak | high | medium | WhatsApp routines above; recruit one reliable driver as "lead driver" to cover the group |
| 8 | Supabase or Maps bill spikes | low | medium | Supabase spend cap is on by default; set a Google Cloud budget alert |
| 9 | A driver's employment status is challenged | low | high | labour-lawyer review of the driver agreement; drivers set their own hours and can decline jobs (built) |
| 10 | Trade mark clash with "Moove" | medium | medium | attorney search before printing stickers (brand.md) |

### Still to build (from offer.md and this file)

1. Photo at pickup and drop-off, in the driver app.
2. "30 minutes late, cancel free".
3. Card-only switch (turn cash off at launch).
4. Launch-month switch-off of busy-time pricing for bakkies: set `peak_rules.active = false`. That's a settings change, not code.
5. Scheduled bookings: the next build after launch.

Nothing above has been built yet. Each item needs your go-ahead.

## Launch plan

**Target launch: Monday 1 February 2027.** It is the earliest realistic date, given:

- company registration and the Paystack review
- recruiting 20–30 drivers
- app store review
- the December holidays

Today is 19 December 2026. **Owner of every task: Nick**, unless a professional is named.

### Step 1: test before you spend (5 Jan – 17 Jan)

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

### Step 2: the countdown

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

### Step 3: launch day run sheet (Mon 1 Feb)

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

### Step 4: the first 30 days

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

_The panel is simulated buyers and the numbers are projections from your inputs. Confirm demand with real customers and costs with real quotes before you spend. Not financial, legal or tax advice._
