# Moove

Book a bakkie, van or truck to move big stuff: couches, fridges, a whole house, or a load of rubble. Drivers with heavy-duty vehicles sign up and take jobs.

This is a working **prototype** built with React Native + Expo. Bookings, drivers and payments are simulated on the phone, so you can click through the whole experience without a backend.

## Test it on your phone

**Option 1: Expo Go (fastest, needs your laptop running)**

1. Install **Expo Go** from the Play Store or App Store.
2. On your laptop (Node 20+):
   ```bash
   git clone -b moove-app https://github.com/nick-chetty/platform-moove
   cd platform-moove
   npm install
   npx expo install expo@latest   # match the SDK your Expo Go supports
   npx expo install --fix         # align native package versions
   npx expo start
   ```
3. Scan the QR code (Android: in Expo Go; iPhone: with the Camera app).
   Different Wi-Fi? Use `npx expo start --tunnel`.

**Option 2: A real installable Android app (APK you can send to testers)**

```bash
npx eas-cli login                 # free Expo account
npm run build:apk                 # = eas build -p android --profile preview
```
Expo builds it in the cloud (around 10–15 min) and gives you a link and QR code.
Open it on any Android phone to install Moove with its own icon and splash screen.
Share the link with friends to test. iPhone needs an Apple Developer account ($99/yr) and TestFlight.

## How it works

One app for everyone, like a simpler Uber:

- **Customers** open the app → splash → **Where to?** → pick a place → **Choose a moove** (bakkie, panel van, flatbed, furniture truck, tipper) → live trip → rate.
  Optional: tap what you're moving (couch, fridge…) and vehicles that are too small are greyed out. Add loaders with one tap.
- **Drivers** use the same app: **Account → Drive with Moove**, fill in name, number, vehicle and registration, then tap **GO** to receive jobs, accept, and step through pickup → load → drop-off.

## Structure

```
App.js                 splash, navigation, tab bar
src/theme.js           colours, radii, money formatting
src/data.js            Durban places, items, vehicles, pricing logic
src/store.js           app state (rider/driver mode, trips, earnings)
src/components/        buttons, pills, steppers, map
assets/                app icon + splash image
eas.json               installable APK build config
src/screens/           every screen
```

## Next steps toward a real product
- Backend (e.g. Supabase / Firebase) for accounts, bookings and real-time driver location
- Google Places autocomplete + Directions API for real addresses and road routes
- Payments (Yoco / PayFast / Peach)
- Driver document uploads and verification
