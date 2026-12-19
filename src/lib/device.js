// Location + push notifications.
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { supabase } from './supabase';

async function ensureLocationPermission() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') throw new Error('Turn on location for Mooovv in your phone settings');
}

const toPoint = (p) => ({ lat: p.coords.latitude, lng: p.coords.longitude, heading: p.coords.heading ?? null });

export async function currentPosition() {
  await ensureLocationPermission();
  try {
    return toPoint(await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  } catch {
    const last = await Location.getLastKnownPositionAsync();
    if (!last) throw new Error("Couldn't find your location");
    return toPoint(last);
  }
}

/** Calls onMove({lat,lng,heading}) as the phone moves. Returns a subscription with .remove(). */
export async function watchPosition(onMove) {
  await ensureLocationPermission();
  return Location.watchPositionAsync(
    { accuracy: Location.Accuracy.High, timeInterval: 8000, distanceInterval: 25 },
    (p) => onMove(toPoint(p)),
  );
}

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** Ask for notification permission and save this phone's push token. Fails quietly (e.g. in Expo Go). */
export async function registerForPush(userId) {
  try {
    if (!Device.isDevice) return null;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('mooves', {
        name: 'Mooovv jobs and trips',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'default',
        vibrationPattern: [0, 250, 250, 250],
      });
    }
    let { status } = await Notifications.getPermissionsAsync();
    if (status !== 'granted') ({ status } = await Notifications.requestPermissionsAsync());
    if (status !== 'granted') return null;
    const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
    const { data } = await Notifications.getExpoPushTokenAsync(projectId ? { projectId } : undefined);
    await supabase.from('profiles').update({ push_token: data }).eq('id', userId);
    return data;
  } catch (e) {
    console.log('Push notifications unavailable:', e?.message);
    return null;
  }
}
