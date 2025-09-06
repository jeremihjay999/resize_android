import { ExpoConfig } from 'expo/config';

// Import the static config
const staticConfig = require('./app.json').expo;

const config: ExpoConfig = {
  ...staticConfig,
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff'
  },
  assetBundlePatterns: ['**/*'],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.yourcompany.resizeit"
  },
  android: {
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#ffffff'
    },
    permissions: ["READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE"],
    package: "com.resizeit.resizeitapp"
  },
  web: {
    favicon: './assets/favicon.png',
    bundler: 'metro'
  },
  plugins: [
    'expo-router',
    [
      'expo-image-picker',
      {
        photosPermission: 'Allow $(PRODUCT_NAME) to access your photos for image compression.'
      }
    ]
  ],
  extra: {
    eas: {
      projectId: "c091ed60-ad83-4e47-b292-644e650a5555"
    }
  }
};

export default config; 