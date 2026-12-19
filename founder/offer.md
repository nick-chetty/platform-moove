# Offer: Mooovv Same-Day Bakkie

Method: the Offers lens (value equation, problem list, stack). It summarises a well-known framework and is not quoted from any book.

**Fixed by the founder:** Mooovv pays nothing for damage, refunds no fees and carries no risk. Every part of the stack below works within that rule. Anything that would need Mooovv to pay out is marked **needs an insurer**.

## Problem list (in the buyer's words, from both panels and competitors.md)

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

## Solutions, scored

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

## The stack

- **Core:** "A verified bakkie at the seller's door, usually within the hour, at a price fixed before you book." It is sold on the outcome (your couch home today), not on the app.
- **Bonus 1, No driver, no charge:** answers the no-show fear. Costs nothing.
- **Bonus 2, The photo record:** the item is photographed at pickup and drop-off, and every report gets an answer within 3 days. This answers "who do I complain to?" without a payout. The 3-day window and the report flow already exist. **The pickup/drop-off photo step still has to be built** (see ops.md).
- **Guarantee: "30 minutes late, cancel free."** No money moves, so the CFO's cost is R0 whatever the claim rate. It is the strongest promise possible under the founder's no-payout rule.
- **Urgency (true):** no busy-time extras on bakkie trips for the launch month, with a fixed end date. No countdowns and no "only 3 left".
- **Name:** **Mooovv Same-Day Bakkie**.

## Value equation

Scores are out of 10, comparing v1 with v2.

| element | v1 | v2 | what moved it |
| --- | ---: | ---: | --- |
| Dream outcome (couch home today) | 5 | 7 | the same-day Marketplace framing |
| Perceived likelihood it works | 3 | 4 | no driver no charge, 30-min cancel, photo record (but no damage cover and no reviews) |
| Time to result | 7 | 8 | "usually within the hour" |
| Effort and sacrifice | 5 | 6 | fixed all-in price, no busy-time extras, loader option |

## Re-test: same 20 buyers (seed 7), pitch v2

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

## Founder decision needed

Damage cover remains the strongest lever. Mooovv can't offer it without a licensed insurer. Two ways to get it:

- an optional per-trip add-on the customer pays for, through an insurer partner
- ask drivers to carry goods-in-transit cover

Nothing has been promised in the pitch.
