// Expo config. Secrets/keys come from .env (local) or EAS environment variables (builds).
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
      NSLocationWhenInUseUsageDescription:
        'Moove uses your location to set your pickup point and, if you drive, to show customers where you are.',
    },
  },
  android: {
    package: 'com.nickchetty.moove',
    adaptiveIcon: { foregroundImage: './assets/adaptive-icon.png', backgroundColor: '#000000' },
    permissions: ['ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION'],
    config: { googleMaps: { apiKey: process.env.GOOGLE_MAPS_ANDROID_KEY } },
  },
  web: { favicon: './assets/favicon.png' },
  plugins: [
    ['expo-splash-screen', { image: './assets/splash.png', imageWidth: 220, resizeMode: 'contain', backgroundColor: '#000000' }],
    ['expo-location', { locationWhenInUsePermission: 'Moove uses your location to set your pickup point and, if you drive, to show customers where you are.' }],
    ['expo-notifications', { color: '#000000' }],
    ['expo-image-picker', {
      photosPermission: 'Moove needs your photos to upload driver documents.',
      cameraPermission: 'Moove uses the camera to photograph driver documents.',
    }],
  ],
  extra: { eas: { projectId: process.env.EAS_PROJECT_ID } },
});
