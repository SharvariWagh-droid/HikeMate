import { cert, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env.js';

let auth = null;

export function isFirebaseConfigured() {
  return Boolean(env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY);
}

// Created on first use, so the server starts (and public routes work) without credentials.
function getFirebaseAuth() {
  if (!auth) {
    const app = initializeApp({
      credential: cert({
        projectId: env.FIREBASE_PROJECT_ID,
        clientEmail: env.FIREBASE_CLIENT_EMAIL,
        // .env files store the key on one line with literal "\n"; the SDK needs real newlines.
        privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      }),
    });
    auth = getAuth(app);
  }
  return auth;
}

// Checks the token's signature, expiry and audience with Google and returns its claims.
export function verifyFirebaseToken(idToken) {
  return getFirebaseAuth().verifyIdToken(idToken);
}
