# Pricing: Mooovv

The prices below are what the customer pays. Mooovv keeps 20% of each fare. The panel is made of simulated buyers, so treat these results as prices to test, not proof.

## 1. The price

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

## 2. The ladder

| rung | what | why step up |
| --- | --- | --- |
| Bakkie | one item or a small load | the wedge |
| Bakkie + loader (+R150) | someone carries it up the stairs | 2nd floor, no lift: several panel buyers raised this |
| Van / furniture truck + loaders | a flat move | month-end movers (later, once scheduled bookings exist) |

Tow and tipper are parked at launch, as the board asked.

## 3. The opening offer

**No weekend, month-end or evening extras on bakkie trips until 31 January 2027.** Three panel buyers objected to the month-end surcharge specifically. The surcharge lands exactly when people get paid and move. The offer has a real end date and doesn't train people to wait for a discount. It is not a "was R420" anchor.

## 4. What to test with real buyers

Two prices: **R350 and R420** for the same 10 km single-item trip.

Run two Facebook Marketplace-style ads or two landing pages, one per price, each with a "Book" button that leads to a waitlist. Then compare the number of sign-ups per 100 clicks.

## 5. The panel's price objections, in their words (for marketing)

1. "R420 for 10 km is too much when my bakkie guy does it for about R250 cash, and I can haggle him lower." (P008)
2. "For a R700 Marketplace couch, R420 plus R150 a loader is almost the price of the couch." (P016, paraphrased)
3. "I move at month-end, exactly when you charge extra." (P006)
