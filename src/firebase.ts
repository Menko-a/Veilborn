/**
 * VEILBORN – Firebase Configuration
 * ─────────────────────────────────
 * Replace the values below with your own Firebase project configuration.
 * Firebase Console → Project Settings → Your Apps → Web App → Config
 */

import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyDagOpMCcgF03qPBWPfYhC9ZxSnR21E9MI",
  authDomain: "veilborn-297d6.firebaseapp.com",
  projectId: "veilborn-297d6",
  storageBucket: "veilborn-297d6.firebasestorage.app",
  messagingSenderId: "113027634548",
  appId: "1:113027634548:android:f8baa211e6bee185508821",
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);

export const db = getFirestore(app);
export const storage = getStorage(app);
export default app;
