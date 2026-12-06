import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Without config (e.g. in CI) the app still runs: browsing works, sign-in is disabled.
export const firebaseEnabled = Boolean(config.apiKey && config.authDomain && config.projectId);

export const auth = firebaseEnabled ? getAuth(initializeApp(config)) : null;
