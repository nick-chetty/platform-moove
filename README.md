# Mooovv

Mooovv (formerly Moove): book a bakkie, van or truck to move big stuff: couches, fridges, a whole house, a load of rubble.
Drivers with their own vehicles sign up in the same app, go online, and take jobs.

React Native (Expo) app + Supabase backend + Paystack payments + Google Maps.

## What's in here

```
App.js, src/                 the phone app (customers and drivers)
supabase/migrations/         database: tables, security rules, booking actions
supabase/functions/          server code: maps, prices, bookings, Paystack, push, payouts
supabase/tests/              security tests for the database (72 checks)
admin/index.html             admin page: approve drivers, pay drivers, refunds
```

### How it works

- **Customers** sign in with their phone number → **Where to?** → pick a vehicle (prices come from the server) → pay **cash** or **card** (Paystack) → watch the driver on the map → rate them.
- **Drivers** use the same app: **Account → Drive with Moove**, add vehicle, registration and photos of licence + licence disc → an admin approves them → tap **GO** → accept a job → step through pickup, loading, drop-off.
- **Money**: Moove keeps a platform fee (default 20%). Card mooves: Moove collects, then owes the driver their share. Cash mooves: the driver collects, then owes Moove the fee. Each driver has a balance; admins pay out positive balances to their bank with Paystack Transfers.
- **Safety rules live in the database**: customers only see their own mooves; drivers only see open requests for their vehicle type, and a customer's phone only once they've accepted. Prices are always calculated on the server.

---

## Setup (about 45 minutes, once)

You need: Node 20+, a free [Supabase](https://supabase.com) account, a [Google Cloud](https://console.cloud.google.com) account with billing, a [Paystack](https://paystack.com) account, and a free [Expo](https://expo.dev) account.

### 1. Supabase project

1. Create a project at supabase.com (pick the region closest to South Africa).
2. Install the CLI and link it:
   ```bash
   npm install -g supabase
   supabase login
   supabase link --project-ref YOUR-PROJECT-REF     # ref is in the project URL
   supabase db push                                 # creates all tables, rules and the bucket
   ```
3. **Phone sign-in**: Authentication → Sign In / Providers → **Phone** → enable.
   - For testing (free): add **Test phone numbers**, e.g. `27820000001=123456`. Sign in with `082 000 0001` and code `123456`, no SMS sent.
   - For real users: pick an SMS provider there (Twilio, MessageBird, Vonage or Textlocal) and paste its keys.

### 2. Google Maps

In Google Cloud → APIs & Services, enable **Places API (New)**, **Routes API**, **Geocoding API** and **Maps SDK for Android**. Create two API keys:
- **Server key**: restrict to Places, Routes and Geocoding APIs. This one goes to Supabase (step 4).
- **Android key**: restrict to *Android apps*, package `com.nickchetty.moove`. This one goes in the app's `.env`.

> No key yet? The app still works: address search falls back to a list of Durban places and prices use straight-line distance.

### 3. Paystack

Dashboard → Settings → **API Keys & Webhooks**:
- Copy the **secret key** (use the `sk_test_…` one while testing).
- Set **Webhook URL** to `https://YOUR-PROJECT-REF.supabase.co/functions/v1/paystack-webhook`.

Driver payouts use Paystack **Transfers**, which need your business verified with Paystack and money in your Paystack balance.

### 4. Server secrets and functions

```bash
supabase secrets set \
  GOOGLE_MAPS_SERVER_KEY=your-server-key \
  PAYSTACK_SECRET_KEY=sk_test_xxx \
  WEBHOOK_SECRET=$(openssl rand -hex 24)

supabase functions deploy          # deploys all 10 functions
```

Then add the push-notification webhook: Database → **Webhooks** → Create:
- Table `bookings`, events **Insert** and **Update**
- Type **Supabase Edge Function** → `booking-events`
- HTTP header `x-webhook-secret` = the same WEBHOOK_SECRET you set above

### 5. The app

```bash
git clone -b moove-app https://github.com/nick-chetty/platform-moove
cd platform-moove
cp .env.example .env      # fill in Supabase URL + anon/publishable key (Project Settings → API)
npm install
npx expo install --fix
npx expo start
```
Scan the QR code with **Expo Go**. Sign in with your test number.

### 6. Make yourself admin

In Supabase → SQL editor (Supabase saves phones without the +):
```sql
update profiles set is_admin = true where phone = '27820000001';
```
Open `admin/index.html` in your browser (double-click it), paste the Supabase URL and key, and sign in with that number.

### 7. Try the whole flow with two phones

1. Phone A (driver): sign in → Account → **Drive with Moove** → submit.
2. Admin page → **Approve**.
3. Phone A: tap **GO**.
4. Phone B (customer): **Where to?** → pick a place → choose the same vehicle type → **Book** (cash).
5. Phone A gets the request → **Accept** → step through to **Complete delivery**. Phone B watches the truck move and rates the driver.

---

## Real installable app (APK)

Expo Go can't receive push notifications on Android, so build the real app for proper testing:
```bash
npx eas-cli login
npx eas-cli init                            # copy the projectId into .env as EAS_PROJECT_ID
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value https://xxx.supabase.co --visibility plaintext
npx eas-cli env:create --environment preview --name EXPO_PUBLIC_SUPABASE_KEY --value your-key --visibility plaintext
npx eas-cli env:create --environment preview --name GOOGLE_MAPS_ANDROID_KEY --value your-android-key --visibility plaintext
npx eas-cli env:create --environment preview --name EAS_PROJECT_ID --value your-project-id --visibility plaintext
npm run build:apk
```
You get a link that installs Moove on any Android phone. Share it with test drivers.

For Google Play / App Store: `npx eas-cli build --profile production`, then `eas submit` (Google Play $25 once; Apple $99/year).

## How jobs reach drivers (on demand)

People want a driver now, so the app never lets them book and then wait for nothing:

- **Before booking**, each vehicle shows whether a driver is free near the pickup and how many minutes away. Vehicles with nobody free are greyed out ("None free nearby right now"), and the server refuses those bookings too, so no card is charged.
- **When they book**, the job goes to the **3 nearest free drivers at once** (`offer_batch`). The first to accept gets it. Each has 20 seconds (`offer_seconds`).
- The search starts within **8 km** of the pickup (`start_radius_km`) and widens by 8 km every 20 seconds (`widen_every_s`), up to `search_radius_km`.
- A driver who declines, lets the timer run out, goes offline or hands the job back isn't asked again. The next nearest drivers are asked straight away. New offers are checked every 5 seconds.
- If nobody accepts within **3 minutes** (`request_expiry_min`), the job expires, the customer is told, and any card payment is refunded.

"Free" means approved, online, phone location sent in the last 3 minutes (`location_fresh_min`), not on a job and not looking at another offer. All of this runs in the database (`supabase/migrations/20261219000300_dispatch.sql`), so it works even when a driver's app is in the background. All the numbers above are in the `settings` table.

## Marketplace terms and trust

Mooovv connects customers with verified, independent drivers; each side carries its own risk. The terms are at `website/terms.html` (live at mooovv.com/terms.html). **Have a lawyer review them before launch.**

- Customers tick "I agree" when they create their profile; drivers tick the driver terms when they sign up (existing drivers are asked once before going online). The server records the date.
- The booking screen says drivers are independent operators and links to the terms.
- Approved drivers show a green **Verified** badge, their rating and number of ratings.
- **Report a problem**: within `settings.issue_window_days` (3) of delivery, the customer sends a description and photo. The customer and driver on the job both see it and sort it out between themselves; **Mooovv pays nothing**. Admins see all reports under **Reports** (with a flag for drivers who have 2+), and mark each resolved or closed.
- Items worth more than R25 000 need the customer's own insurance (terms and booking screen).
- **Photos at pickup and drop-off**: the driver can't start the trip without a photo of the load, or complete the job without a photo at drop-off (private bucket `job-photos`). The customer sees both on the trip screen; admins see them next to any report.
- **No driver, no charge**: if a card job expires with no driver, or a payment lands after the job ended, the `booking-events` function refunds it straight away. Customers can cancel free (full refund) any time before loading starts.
- Drivers are paused automatically when their average falls below `settings.min_driver_rating` (4.2) after `settings.min_ratings_to_pause` (10) ratings. Re-approve them in the admin page.

## Changing prices

Supabase → Table editor:
- `vehicle_types`: base fare and per-km price (in **cents**) per vehicle.
- `vehicle_types.waiting_fee_cents`: flat waiting fee per leg (one loaded trip) for loading and offloading, however long it takes. Defaults: bakkie R50, van R75, flatbed R100, furniture truck R150, tipper R100, tow R50. Set to 0 to switch off.
- `peak_rules`: busy-time increases on the whole price, in South African time. Defaults: weekends +10%, month-end (25th to the 1st) +15%, after hours (18:00 to 06:00) +20%. Only the highest matching rule applies. Turn one off with `active = false`.
- `settings`: platform fee %, loader price, minimum fare, search radius, how long requests wait before expiring.
- `settings.cash_enabled`: `false` (default) = **card only**. Set `true` to offer cash again.
- `settings.no_peak_vehicles` / `no_peak_until`: vehicles that pay no busy-time extra until a date. Default: bakkies, until 1 March 2027 (the launch month). Set `no_peak_until` to null to make it permanent, or empty the list to end it early.

Changes apply instantly, no app update needed.

## Testing the security rules

```bash
# with a local Postgres running (psql -h /tmp -U postgres works)
supabase/tests/run.sh
```

## Before launching to the public

- [ ] Real SMS provider set up (not just test numbers)
- [ ] Paystack live keys + business verified for Transfers
- [ ] Privacy policy (POPIA) and terms of service, linked from the sign-in screen
- [ ] Goods-in-transit insurance and a background-check process for drivers
- [ ] Google keys restricted as above; billing alerts set
- [ ] Cancellation fee rules (currently free to cancel before loading)
- [ ] Background location for drivers (currently tracked while the app is open)
