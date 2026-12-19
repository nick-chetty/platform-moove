# Mooovv

- What it is: an on-demand app (like Uber) to book a bakkie, van, flatbed, furniture truck, tipper or tow truck, with optional loaders, to move furniture, big items, rubble or a vehicle; drivers with their own vehicles sign up in the same app and earn per job.
- Who it is for: households and small businesses in Durban (eThekwini) who need something big moved today and don't own a bakkie: people moving flats or houses, buying furniture or appliances second-hand (Marketplace, Gumtree), clearing rubble or garden refuse, or needing a car towed. On the supply side, owner-drivers of bakkies, vans and trucks who want extra paid work.
- What it sells, at what price: a moving job with the full price shown before booking. Base fare + per km on the road route + R150 per loader (0 to 4) + a flat waiting fee per leg for loading/offloading, with busy-time increases (weekends +10%, month-end +15%, after hours +20%). Base / per km: bakkie R250 + R12/km, panel van R380 + R15/km, flatbed R620 + R19/km, furniture truck R780 + R22/km, tipper R950 + R25/km, tow truck R900 + R30/km. Waiting fee per leg: R50 to R150 by vehicle. Example: a 10 km bakkie job is about R420; a 10 km furniture truck with 2 loaders about R1 450. Mooovv keeps 20% of every fare; drivers keep 80%. Pay by card (Paystack) or cash.
- Where and how: Durban first (Ballito to Amanzimtoti, inland to Hillcrest). Customers book in the app (Android and iPhone, built in React Native on Supabase) or start from mooovv.com. Each request is offered to the 3 nearest free drivers at once; first to accept gets it; only vehicles with a free driver nearby can be booked; requests expire after 3 minutes. Live tracking, in-app calling, ratings, verified-driver badge.
- Model and risk: a marketplace, not a moving company. Drivers are verified independent operators; the customer and driver each carry their own risk and insurance. Mooovv pays out nothing for damage; customers can report a problem with a photo within 3 days and it is shared with the driver. Items worth over R25 000 need the customer's own insurance.
- Budget and constraints: solo founder (Nick, a software engineer in Durban with a full-time job) who has built the app, admin page and website himself; no budget figure given yet. App not yet on the stores; no drivers or customers signed up yet. Domain mooovv.com is live.

## Extra context a stranger would need

- Stage: product built (customer app, driver app in the same app, admin page, website). Not launched. Zero users, zero drivers, no revenue.
- The app's tech: Supabase database (dispatch logic, security rules), Paystack card payments, Google Maps for routes and prices, Expo push notifications.
- The founder has not decided on scheduled (future-dated) bookings or multi-trip moves yet; on-demand only today.
- Optional paid trip insurance through a licensed insurer partner is being considered; not arranged.
- South African context: many people don't own a bakkie; informal "bakkie for hire" operators advertise on Facebook groups, Gumtree and roadside signs; cash is still common; month-end is when leases change and people move.
