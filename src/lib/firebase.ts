import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Fetch Firebase config from local file, with fallback environment variables if any
let firebaseConfig = {
  apiKey: "AIzaSyA1c-sgcPzJHKit4TcQaFqATo6ycZZSo90",
  authDomain: "elite-mediator-15w43.firebaseapp.com",
  projectId: "elite-mediator-15w43",
  storageBucket: "elite-mediator-15w43.firebasestorage.app",
  messagingSenderId: "614382346687",
  appId: "1:614382346687:web:736373b199d07fb9ea010a",
};

// Double check if there's external environment overrides (production pattern)
const metaEnv = (import.meta as any).env;
if (metaEnv?.VITE_FIREBASE_API_KEY) {
  firebaseConfig.apiKey = metaEnv.VITE_FIREBASE_API_KEY;
}
if (metaEnv?.VITE_FIREBASE_PROJECT_ID) {
  firebaseConfig.projectId = metaEnv.VITE_FIREBASE_PROJECT_ID;
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
