import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
// See: https://firebase.google.com/docs/web/setup#config-object
const firebaseConfig = {
  apiKey: "AIzaSyCQMv5F0wMNVyUxd6nGqQuKndZDqxQqj-s",
  authDomain: "truckin--legder-ui.firebaseapp.com",
  projectId: "truckin--legder-ui",
  storageBucket: "truckin--legder-ui.firebasestorage.app",
  messagingSenderId: "87249543905",
  appId: "1:87249543905:web:bd6762b8b7008143e88da0",
  measurementId: "G-BJ6SF2C0BD"
};

// --- INSTRUCTIONS ---
// To get started, create a `.env.local` file in the root of your project
// and add your Firebase configuration details:
//
// NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
// NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-auth-domain"
// NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
// NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
// NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-messaging-sender-id"
// NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
//
// You can find these details in your Firebase project settings.

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

const isFirebaseConfigured =
  !!firebaseConfig.apiKey &&
  !!firebaseConfig.projectId &&
  firebaseConfig.apiKey !== 'your-api-key';

if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error('Failed to initialize Firebase', e);
  }
} else {
  console.warn(
    'Firebase config is not provided or is incomplete. Please add your Firebase project credentials to .env.local. The app will not function correctly.'
  );
}

export { app, auth, db, isFirebaseConfigured };
