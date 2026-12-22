
import type { ExpoConfig } from 'expo/config';
import { existsSync } from 'node:fs';

// Environment variables
const backgroundGeofence =
  process.env.EXPO_PUBLIC_BACKGROUND_GEOFENCE === 'true';

const mapsKey =
  process.env.EXPO_PUBLIC_MAPS_KEY?.trim();

const easProjectId =
  process.env.EXPO_PUBLIC_EAS_PROJECT_ID?.trim();

const googleServicesFile = './google-services.json';

const config: ExpoConfig = {
  // Identitas aplikasi
  name: 'Laundry Solo',
  slug: 'laundry-solo',
  scheme: 'laundrysolo',
  version: '1.0.0',

  // Tampilan aplikasi
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  icon: './assets/icon.png',

  // Konfigurasi Android
  android: {
    package: 'com.laundrysolo.app',
    versionCode: 1,

    adaptiveIcon: {
      foregroundImage: './assets/adaptive.png',
      backgroundColor: '#176B87',
    },

    // Firebase Cloud Messaging
    ...(existsSync(googleServicesFile)
      ? {
          googleServicesFile,
        }
      : {}),
  },

  // Konfigurasi plugin Expo
  plugins: [
    'expo-router',
    'expo-font',
    'expo-image',
    'expo-status-bar',
    'expo-secure-store',
    'expo-sqlite',
    'expo-local-authentication',

    // Splash screen
    [
      'expo-splash-screen',
      {
        image: './assets/splash.png',
        backgroundColor: '#176B87',
        resizeMode: 'contain',
        imageWidth: 200,
      },
    ],

    // Akses kamera
    [
      'expo-camera',
      {
        cameraPermission:
          'Izinkan Laundry Solo mengambil foto cucian.',

        recordAudioAndroid: false,
      },
    ],

    // GPS dan geofencing
    [
      'expo-location',
      {
        locationWhenInUsePermission:
          'Izinkan Laundry Solo mengakses lokasi untuk penjemputan cucian.',

        locationAlwaysAndWhenInUsePermission:
          'Izinkan Laundry Solo mengakses lokasi di latar belakang untuk fitur geofencing.',

        isAndroidBackgroundLocationEnabled:
          backgroundGeofence,

        isIosBackgroundLocationEnabled:
          backgroundGeofence,

        isAndroidForegroundServiceEnabled:
          backgroundGeofence,
      },
    ],

    // Push notification
    [
      'expo-notifications',
      {
        color: '#176B87',
      },
    ],
  ],

  // Konfigurasi Expo Application Services
  extra: {
    ...(easProjectId
      ? {
          eas: {
            projectId: easProjectId,
          },
        }
      : {}),
  },
};

// Konfigurasi Google Maps
if (mapsKey) {
  config.plugins?.push([
    'react-native-maps',
    {
      androidGoogleMapsApiKey: mapsKey,
    },
  ]);
}

export default config;
