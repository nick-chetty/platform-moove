// Expo config. Secrets/keys come from .env (local) or EAS environment variables (builds).
// Bump `version` for each store release; EAS increases the build numbers itself (eas.json autoIncrement).
const LOCATION_WHY =
  'Mooovv uses your location to set your pickup point and, if you drive, to send you nearby jobs and show your customer where you are.';
const LOCATION_ALWAYS_WHY =
  'If you drive for Mooovv, your location is shared while you are online or on a job, even when the app is in the background, so customers can track their delivery. It stops when you go offline.';

export default () => ({
  name: 'Mooovv',
  slug: 'moove',
  scheme: 'moove',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  backgroundColor: '#000000',
  ios: {
    supportsTablet: false,
    bundleIdentifier: 'com.nickchetty.moove',
    infoPlist: {
      NSLocationWhenInUseUsageDescription: LOCATION_WHY,
      NSLocationAlwaysAndWhenInUseUsageDescription: LOCATION_ALWAYS_WHY,
      UIBackgroundModes: ['location', 'remote-notification'],
      ITSAppUsesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'com.nickchetty.moove',
    adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', backgroundColor: '#000000' },
    permissions: [
      'ACCESS_FINE_LOCATION',
      'ACCESS_COARSE_LOCATION',
      'ACCESS_BACKGROUND_LOCATION',
      'FOREGROUND_SERVICE',
      'FOREGROUND_SERVICE_LOCATION',
      'CAMERA',
    ],
    config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY } },
  },
  web: { favicon: './assets/favicon.png' },
  plugins: [
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 220, resizeMode: 'contain', backgroundColor: '#000000' }],
    ['expo-location', {
      locationWhenInUsePermission: LOCATION_WHY,
      locationAlwaysAndWhenInUsePermission: LOCATION_ALWAYS_WHY,
      isIosBackgroundLocationEnabled: true,
      isAndroidBackgroundLocationEnabled: true,
      isAndroidForegroundServiceEnabled: true,
    }],
    ['expo-notifications', { color: '#FF5A36' }],
    ['expo-image-picker', {
      photosPermission: 'Mooovv uses your photos for driver documents and problem reports.',
      cameraPermission: 'Mooovv uses the camera for driver documents, photos of the load at pickup and drop-off, and problem reports.',
    }],
  ],
  extra: { eas: { projectId: process.env.EAS_PROJECT_ID } },
});
