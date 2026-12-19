# Getting Mooovv into the App Store and Google Play

You do the account and upload steps, because they need your identity, card and passwords. Everything the stores ask Mooovv for is written out below, ready to paste.

## 0. Before the first upload (one time)

| step | where | cost |
| --- | --- | --- |
| Google Play developer account (personal or for the company) | play.google.com/console | $25 once |
| Apple Developer Program | developer.apple.com/programs | $99 a year |
| Expo account (free) for cloud builds | expo.dev | R0 |
| A **support email that works**: the app and site say `support@mooovv.co.za`, but you own mooovv.com | GoDaddy email, or change the address in `AccountScreen.js`, `DriverPending.js` and `website/index.html` | — |

**Company accounts:** if you register the (Pty) Ltd first, Apple needs a D-U-N-S number for an organisation account (free, but it can take a couple of weeks). A personal account is faster. The app shows as published by "Nikhiel Chetty" until you transfer it to the company later.

**Bundle ID:** `com.nickchetty.moove`. It can't be changed after the first upload. If you want `com.mooovv.app` instead, change it in `app.config.js` now.

## 1. Live backend first

```bash
cd platform-moove
npx expo install --fix                 # installs expo-task-manager at the right version for SDK 54
supabase db push                       # runs the new migration (card only, photos)
supabase functions deploy              # all 10, including the new delete-account
```

In Supabase → Authentication → Phone, add a **test phone number** for the store reviewers, for example `+27 60 000 0001` with code `123456`. They can't receive SMS codes in Durban.

Switch Paystack to **live keys** once the business is verified.

## 2. Build

```bash
npx eas-cli login
npx eas-cli init                         # links the project; copy the project ID into EAS_PROJECT_ID
npx eas-cli env:create --environment production   # add EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY,
                                                  # GOOGLE_MAPS_ANDROID_KEY, EAS_PROJECT_ID (same as the preview ones)
npx eas-cli build -p android --profile production   # .aab for Google Play
npx eas-cli build -p ios --profile production       # signs in to Apple, creates certificates for you
```

**Test before you submit:** install the preview APK (`npm run build:apk`) on your own phone. Go online as a driver, tap Navigate, and check on a second phone that the bakkie keeps moving on the customer's map while Google Maps is open.

## 3. Submit

```bash
npx eas-cli submit -p android --profile production   # goes to Internal testing as a draft
npx eas-cli submit -p ios --profile production       # goes to TestFlight
```

**Go live in this order:**

1. **Google Play:**
   - Internal testing, with you and 5 drivers.
   - Closed testing. **A new personal developer account must run a closed test with at least 12 testers for 14 days before it can publish to everyone.** Start this the same week; your 20–30 drivers and the waitlist are your testers. Aim for 20 or more testers, because the 14-day clock can reset if the count drops below 12. Organisation (company) accounts don't need this test, but they need a D-U-N-S number first.
   - Production.
2. **Apple:** TestFlight → submit for review. Review usually takes 1–3 days.

## 4. Store listing (paste these)

**App name:** Mooovv: Bakkie & Truck Hire
**Short description (Play, 80 characters):** Book a bakkie or truck in Durban in minutes. See the price before you book.
**Subtitle (Apple, 30 characters):** Bakkies & trucks, on demand

**Full description:**

> Bought a couch on Marketplace? Moving out? Need a fridge collected today?
>
> Mooovv finds a verified bakkie or truck driver near you in Durban and shows the full price before you book. No phoning around, no haggling.
>
> • See the price first: distance, loaders and a flat loading fee, all in one price
> • No driver, no charge: if nobody accepts, you're refunded in full
> • Cancel free any time before loading starts
> • Track your driver live on the map
> • Drivers photograph your items at pickup and drop-off
> • Add loaders to carry it up the stairs
> • Rate every driver
> • Pay securely by card
>
> Drive with Mooovv: got a bakkie, van or truck? Sign up in the same app, go online when it suits you and keep 80% of every fare, paid weekly.
>
> Mooovv connects you with independent, verified drivers. The move is between you and your driver. See mooovv.com/terms.html.

**Category:** Travel & Local (Play) / Travel (Apple). Lifestyle is an alternative on both.
**Privacy policy URL:** https://mooovv.com/terms.html#privacy
**Account deletion URL (Play asks for it):** https://mooovv.com/terms.html#delete
**Website:** https://mooovv.com

**Screenshots needed:**
- Play: 2–8 phone screenshots
- Apple: 6.9-inch iPhone, 1320 × 2868
- Show: home, choosing a vehicle with the price, live tracking, a driver's job screen

## 5. Google Play: background location declaration

Play Console → App content → Sensitive permissions → Location.

- **Core feature that needs background location:** "Drivers' live location for delivery tracking and job dispatch."
- **Explanation (paste):**
  > Mooovv is an on-demand delivery app. Drivers share their location while they are online or on a job, so the app can offer them jobs near them and so the customer can track their delivery in real time. Drivers almost always navigate with Google Maps or Waze, which puts Mooovv in the background; without background location, the customer's tracking map would freeze for the whole trip. Location stops as soon as the driver goes offline. Customers' location is only used while the app is open. The app shows a full-screen notice explaining this before asking for "Allow all the time", and a persistent notification while it runs.
- **Video:** a 30-second screen recording showing:
  1. the driver tapping GO and seeing the Mooovv notice
  2. choosing "Allow all the time"
  3. the "Mooovv is using your location" notification
  4. the customer's map moving while the driver is in Google Maps

  Upload it to YouTube as unlisted and paste the link.
- **Foreground service type:** location. Same explanation.

## 6. Google Play: Data safety form

| data | collected | shared | why | optional? |
| --- | --- | --- | --- | --- |
| Precise location | yes | yes, with the other person on the job | app functionality | required for drivers; customers optional |
| Name, phone number, email | yes | yes (name and phone, with the other person on the job) | account, app functionality | required |
| Photos | yes | yes, with the other person on the job | app functionality (driver documents, load photos, reports) | required for drivers |
| Financial info (bank name, last 4 digits) | yes (drivers) | no | payouts | required for drivers |
| Purchase history | yes | no | app functionality | required |
| Device push token | yes | no | notifications | — |

- Data is encrypted in transit: **yes**.
- Users can request deletion: **yes** (in the app, plus the URL above).
- Payments are handled by Paystack. Mooovv never sees the card number.

## 7. Apple App Review notes (paste)

> Mooovv is an on-demand marketplace for booking a bakkie or truck in Durban, South Africa.
> Sign in with the test phone number +27 60 000 0001, code 123456. (Replace these with the test number you set up in step 1.)
> To try the driver side: Account → Drive with Mooovv. A demo driver account is approved for review.
> Background location: drivers share their location while online or on a job, so customers can track their delivery while the driver navigates in another app. It stops when the driver goes offline. Customers' location is only used while the app is open.
> Account deletion: Account → Delete account.
> Payments are for a real-world service (transport), so they use an external payment provider (Paystack), not in-app purchase.

**Approve the test number as a driver in the admin page before you submit.** Apple's reviewers outside South Africa may see "No drivers free right now". Put one approved demo driver online near the Durban pickup address shown in the notes, or say in the notes that the booking flow ends at "No drivers free".
