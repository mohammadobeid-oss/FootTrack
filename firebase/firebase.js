import { getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  onAuthStateChanged,
  signInAnonymously,
} from 'firebase/auth';
import { getFirestore, initializeFirestore } from 'firebase/firestore';
import Storage from 'expo-sqlite/kv-store';
import { firebaseConfig, isFirebaseConfigured } from './config';

// Firebase is started only if config.js contains real values.
let app = null;
let auth = null;
let db = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

  try {
    // AsyncStorage-like storage keeps the anonymous user signed in after a restart.
    // expo-sqlite/kv-store is already part of expo-sqlite, so no extra package is needed.
    auth = initializeAuth(app, {
      persistence: getReactNativePersistence(Storage),
    });
  } catch (error) {
    // initializeAuth may throw during Fast Refresh when auth already exists.
    auth = getAuth(app);
  }

  try {
    // Long polling is more reliable than WebSockets inside Expo Go on Android.
    db = initializeFirestore(app, { experimentalForceLongPolling: true });
  } catch (error) {
    // getFirestore handles Fast Refresh, when Firestore is already initialized.
    db = getFirestore(app);
  }
}

export { app, auth, db, isFirebaseConfigured };

// Watches the login state. If nobody is signed in, it creates an anonymous user.
// onAuthStateChanged then runs again with that new user, so the screen can load
// the drills that belong to them.
export function observeAnonymousUser(onUser, onError) {
  if (!auth) {
    onError(new Error('Firebase is not configured.'));
    return () => {};
  }

  return onAuthStateChanged(
    auth,
    async (user) => {
      if (user) {
        onUser(user);
        return;
      }

      try {
        await signInAnonymously(auth);
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}
