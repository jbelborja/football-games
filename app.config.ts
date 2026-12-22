import type { ExpoConfig, ConfigContext } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'LaLiga Partidos',
  slug: 'football-games',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  scheme: 'laligapartidos',
  userInterfaceStyle: 'dark',
  newArchEnabled: true,
  platforms: ['android', 'ios', 'web'],
  splash: {
    image: './assets/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#0b0e17',
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.laliga.matches',
  },
  android: {
    package: 'com.laliga.matches',
    versionCode: 1,
    permissions: ['android.permission.REQUEST_INSTALL_PACKAGES'],
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#0b0e17',
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/favicon.png',
  },
  experiments: {
    baseUrl: '/football-games',
  },
  plugins: [
    [
      '@jbelborja/expo-kit/plugin',
      {
        fixKotlin: false,
        patchPodfile: false,
        iosDeploymentTarget: '15.1',
        firebaseNativePods: false,
        swiftVersion: '5.0',
      },
    ],
  ],
});
