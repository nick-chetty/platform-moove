# Operations: Mooovv Same-Day Bakkie (Durban launch zone)

**Zone at launch:** Berea, Glenwood, Morningside and Westville, plus a 10 km radius. The board asked for a small dense zone, and marketing targets these suburbs.

**Assumption:** Nick runs this part-time alongside a full-time job, so the routines below are sized for about 1–2 hours a day.

## 1. The daily cycle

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

## 2. Suppliers and inputs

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

## 3. People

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

## 4. Routines (one page each)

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

## 5. Tools

| job | tool | cost |
| --- | --- | --- |
| App, dispatch, payments, admin | Mooovv app + Supabase + Paystack (built) | in numbers.json |
| Driver comms | WhatsApp group (free); WhatsApp Business app for support | R0 |
| Bookkeeping | an online package such as Sage or Xero, or a bookkeeper | in the R800/month estimate; get a quote |
| Website | GitHub Pages, mooovv.com (live) | R0 |

## 6. Licences, permits and insurance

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

## 7. Risk register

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

## Still to build (from offer.md and this file)

1. Photo at pickup and drop-off, in the driver app.
2. "30 minutes late, cancel free".
3. Card-only switch (turn cash off at launch).
4. Launch-month switch-off of busy-time pricing for bakkies: set `peak_rules.active = false`. That's a settings change, not code.
5. Scheduled bookings: the next build after launch.

Nothing above has been built yet. Each item needs your go-ahead.
