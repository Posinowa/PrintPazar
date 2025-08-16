// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getStorage, connectStorageEmulator } from "firebase/storage";
import { getFunctions, connectFunctionsEmulator } from "firebase/functions";

// .env.local içinde bu anahtarları tanımlı tut:
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Tekil app instance
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Servisler
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Functions (region opsiyonel: .env’de NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION=us-central1/europe-west1 ...)
const region = process.env.NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION;
const functions = region ? getFunctions(app, region) : getFunctions(app);

// Opsiyonel: Emülatörlere bağlanmak için .env.local'a NEXT_PUBLIC_FIREBASE_EMULATORS=true ekleyebilirsin
if (process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "true") {
  // window check: SSR sırasında bağlanma
  if (typeof window !== "undefined") {
    try {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
      connectFirestoreEmulator(db, "localhost", 8080);
      connectStorageEmulator(storage, "localhost", 9199);
      connectFunctionsEmulator(functions, "localhost", 5001);
    } catch {
      // no-op
    }
  }
}

export { app, auth, db, storage, functions };
