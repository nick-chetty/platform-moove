# Moove

Book a bakkie, van or truck to move big stuff: couches, fridges, a whole house, or a load of rubble. Drivers with heavy-duty vehicles sign up and take jobs.

This is a working **prototype** built with React Native + Expo. Bookings, drivers and payments are simulated on the phone, so you can click through the whole experience without a backend.

## Run it on your phone

1. Install **Expo Go** on your phone (Play Store / App Store).
2. On your computer (Node 20+):

   ```bash
   git clone https://github.com/nick-chetty/platform-moove
   cd platform-moove
   npm install
   npx expo install expo@latest   # match the SDK your Expo Go app supports
   npx expo install --fix         # align all native package versions
   npx expo start
   ```

3. Scan the QR code: Android with Expo Go, iPhone with the Camera app.
   If your phone and laptop aren't on the same Wi-Fi, use `npx expo start --tunnel`.

## What's in it

**Customer side**
- Map home screen with a "Where's it going?" bar and one-tap item shortcuts (couch, fridge, bed…)
- 4-step booking: route → items → vehicle → confirm
- **Item-first matching**: pick what you're moving, a load meter fills up, and Moove marks the vehicle that fits (vehicles too small, or a tipper for a couch, are greyed out)
- Extras Uber doesn't have: **loaders** (R150 each), **stairs / no lift**, and **schedule for later**
- Price breakdown in rand (base + per-km + extras), pay with card / cash / instant EFT
- Live trip: finding driver → confirmed → arriving → **loading** → in transit → delivered, with a moving truck on the map, ETA pill and rating
- Activity history

**Driver side**
- Sign-up: details, vehicle type (bakkie, panel van, flatbed, furniture truck, tipper), registration, document checklist (licence, PrDP, disc, goods-in-transit insurance)
- Go online → incoming requests with a 15-second accept timer
- Step-by-step job flow: head to pickup → load → drive → offload & complete
- Earnings screen

Switch between customer and driver from the **Account** tab.

## Structure

```
App.js                 navigation + tab bar
src/theme.js           colours, radii, money formatting
src/data.js            Durban places, items, vehicles, pricing logic
src/store.js           app state (role, trips, driver earnings)
src/components/        buttons, chips, steppers, map
src/screens/           every screen
```

## Next steps toward a real product
- Backend (e.g. Supabase / Firebase) for accounts, bookings and real-time driver location
- Google Places autocomplete + Directions API for real addresses and road routes
- Payments (Yoco / PayFast / Peach)
- Driver document uploads and verification
