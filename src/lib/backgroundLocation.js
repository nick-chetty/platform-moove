// Driver GPS that keeps running when Mooovv is in the background (e.g. while the driver navigates
// in Google Maps). Android shows a "Mooovv is using your location" notification while it runs;
// iPhone shows the blue location pill. It only runs while the driver is online or on a job.
import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { Alert, Platform } from 'react-native';
import { supabase } from './supabase';

export const DRIVER_LOCATION_TASK = 'mooovv-driver-location';
const supported = Platform.OS !== 'web';
let lastSent = 0;

// Must be defined at startup, outside any component (imported from index.js).
if (supported) {
  TaskManager.defineTask(DRIVER_LOCATION_TASK, async ({ data, error }) => {
    if (error || !data?.locations?.length) return;
    const now = Date.now();
    if (now - lastSent < 5000) return;
    lastSent = now;
    const p = data.locations[data.locations.length - 1].coords;
    try {
      await supabase.rpc('update_location', { p_lat: p.latitude, p_lng: p.longitude, p_heading: p.heading ?? null });
    } catch {
      // No signal for a moment: the next fix will try again.
    }
  });
}

// Google Play requires a clear notice in the app before asking for background location.
function explain() {
  return new Promise((resolve) =>
    Alert.alert(
      'Share your location while you drive',
      'Mooovv collects your location, even when the app is closed or in the background, while you are online or on a job. ' +
        'This lets us send you nearby jobs and lets your customer track their delivery. It stops when you go offline.\n\n' +
        'On the next screen, choose "Allow all the time".',
      [
        { text: 'Not now', style: 'cancel', onPress: () => resolve(false) },
        { text: 'Continue', onPress: () => resolve(true) },
      ],
    ),
  );
}

/** Start background GPS. Returns true if it's running; false means only in-app tracking works. */
export async function startDriverTracking() {
  if (!supported) return false;
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== 'granted') throw new Error('Turn on location for Mooovv in your phone settings');
  let bg = await Location.getBackgroundPermissionsAsync();
  if (bg.status !== 'granted') {
    if (!(await explain())) return false;
    bg = await Location.requestBackgroundPermissionsAsync();
    if (bg.status !== 'granted') return false;
  }
  if (await Location.hasStartedLocationUpdatesAsync(DRIVER_LOCATION_TASK)) return true;
  await Location.startLocationUpdatesAsync(DRIVER_LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 8000,
    distanceInterval: 25,
    activityType: Location.ActivityType.AutomotiveNavigation,
    pausesUpdatesAutomatically: false,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: 'Mooovv is using your location',
      notificationBody: 'Customers can see you while you are online or on a job. Go offline to stop.',
      notificationColor: '#FF5A36',
    },
  });
  return true;
}

export async function stopDriverTracking() {
  if (!supported) return;
  try {
    if (await Location.hasStartedLocationUpdatesAsync(DRIVER_LOCATION_TASK)) {
      await Location.stopLocationUpdatesAsync(DRIVER_LOCATION_TASK);
    }
  } catch {
    // Already stopped.
  }
}
