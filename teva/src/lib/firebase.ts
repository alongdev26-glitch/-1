import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { Platform } from 'react-native';

// Values come from .env (see .env.example). Without them the app runs in local mode:
// preferences, dedications and recordings stay on the device and sign-in is hidden.
const config = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const firebaseEnabled = Boolean(config.apiKey && config.projectId && config.appId);

let app: FirebaseApp | undefined;
let auth: Auth | undefined;
let db: Firestore | undefined;
let storage: FirebaseStorage | undefined;

if (firebaseEnabled) {
  app = getApps()[0] ?? initializeApp(config);
  if (Platform.OS === 'web') {
    auth = getAuth(app);
  } else {
    // The React Native build of firebase/auth exports this; the default typings do not list it.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getReactNativePersistence } = require('firebase/auth') as {
      getReactNativePersistence: (s: typeof AsyncStorage) => import('firebase/auth').Persistence;
    };
    auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  }
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
