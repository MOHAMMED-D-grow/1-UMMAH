import { initializeApp, getApps, getApp, type FirebaseOptions } from 'firebase/app';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

function readEnv(key: string): string | undefined {
  const value = (import.meta as { env?: Record<string, string | undefined> }).env?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

const resolvedFirebaseConfig: FirebaseOptions = {
  apiKey: readEnv('VITE_FIREBASE_API_KEY') || firebaseConfig.apiKey,
  authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN') || firebaseConfig.authDomain,
  projectId: readEnv('VITE_FIREBASE_PROJECT_ID') || firebaseConfig.projectId,
  storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET') || firebaseConfig.storageBucket,
  messagingSenderId:
    readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || firebaseConfig.messagingSenderId,
  appId: readEnv('VITE_FIREBASE_APP_ID') || firebaseConfig.appId,
  ...(readEnv('VITE_FIREBASE_MEASUREMENT_ID') || firebaseConfig.measurementId
    ? { measurementId: readEnv('VITE_FIREBASE_MEASUREMENT_ID') || firebaseConfig.measurementId }
    : {}),
};

export const isFirebaseConfigured = Boolean(
  resolvedFirebaseConfig.apiKey &&
    resolvedFirebaseConfig.authDomain &&
    resolvedFirebaseConfig.projectId &&
    resolvedFirebaseConfig.appId
);

const app = getApps().length > 0 ? getApp() : initializeApp(resolvedFirebaseConfig);
export const auth = getAuth(app);

if (typeof window !== 'undefined') {
  setPersistence(auth, browserLocalPersistence).catch(() => {
    // Graceful fallback: Firebase uses its default available persistence in restricted browsers
  });
}

export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });
