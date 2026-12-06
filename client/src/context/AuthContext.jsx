import { createContext, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
} from 'firebase/auth';
import { useQueryClient } from '@tanstack/react-query';
import { auth, firebaseEnabled } from '../lib/firebase.js';

const AuthContext = createContext(null);

// What the UI needs about the user. API tokens always come from auth.currentUser.
function toProfile(firebaseUser) {
  if (!firebaseUser) return null;
  const { uid, email, displayName, photoURL } = firebaseUser;
  return { uid, email, displayName, photoURL };
}

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  // Until Firebase reports the saved session we do not know if the user is signed in.
  const [loading, setLoading] = useState(firebaseEnabled);

  useEffect(() => {
    if (!firebaseEnabled) return undefined;
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(toProfile(firebaseUser));
      setLoading(false);
    });
  }, []);

  const value = {
    user,
    loading,
    enabled: firebaseEnabled,
    signInWithGoogle: () => signInWithPopup(auth, new GoogleAuthProvider()),
    signInWithEmail: (email, password) => signInWithEmailAndPassword(auth, email, password),
    async signUp(name, email, password) {
      const { user: created } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(created, { displayName: name });
      // Get a fresh token so the API sees the new display name straight away.
      await created.getIdToken(true);
      setUser(toProfile(created));
    },
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
    async updateDisplayName(name) {
      await updateProfile(auth.currentUser, { displayName: name });
      await auth.currentUser.getIdToken(true);
      setUser(toProfile(auth.currentUser));
    },
    async signOut() {
      await firebaseSignOut(auth);
      // Never show one user's cached hikes to the next person on this device.
      queryClient.clear();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

// Firebase error codes -> messages a hiker understands.
export function authErrorMessage(error) {
  const messages = {
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in.',
    'auth/weak-password': 'Use a password with at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
    'auth/popup-closed-by-user': 'The Google sign-in window was closed.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  };
  return messages[error?.code] ?? 'Sign-in failed. Please try again.';
}
