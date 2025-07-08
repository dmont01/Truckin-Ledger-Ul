
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';

// --- INSTRUCCIONES ---
// Para empezar, crea un archivo `.env.local` en la raíz de tu proyecto
// y añade los detalles de configuración de Firebase:
//
// NEXT_PUBLIC_FIREBASE_API_KEY="tu-api-key"
// NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="tu-auth-domain"
// NEXT_PUBLIC_FIREBASE_PROJECT_ID="tu-project-id"
// NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="tu-storage-bucket"
// NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="tu-messaging-sender-id"
// NEXT_PUBLIC_FIREBASE_APP_ID="tu-app-id"
//
// Puedes encontrar estos detalles en la configuración de tu proyecto de Firebase.
//
// ¡IMPORTANTE! También debes habilitar el proveedor de "Email/Password" en la sección
// de Authentication > Sign-in method en tu consola de Firebase.

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

// Verifica si las variables de entorno están presentes y no son los valores de ejemplo.
const isFirebaseConfigured =
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.startsWith('tu-api-key') &&
  !firebaseConfig.projectId.startsWith('tu-project-id');


if (isFirebaseConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
  } catch (e) {
    console.error('Error al inicializar Firebase. Revisa tus credenciales en .env.local:', e);
  }
} else {
  console.warn(
    '******************************************************************\n' +
    'ATENCIÓN: La configuración de Firebase está incompleta o es incorrecta.\n' +
    'Por favor, revisa el archivo .env.local y asegúrate de que TODAS las\n' +
    'variables de entorno de Firebase tengan los valores correctos de tu proyecto.\n' +
    'Asegúrate también de haber habilitado el proveedor de Email/Password en la consola de Firebase.\n' +
    'La aplicación no funcionará correctamente sin esto.\n'+
    '******************************************************************'
  );
}

export { app, auth, db, isFirebaseConfigured };
