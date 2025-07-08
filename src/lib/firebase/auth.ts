import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  type AuthError,
} from 'firebase/auth';
import { auth } from './config';

// Helper to handle Firebase auth errors
function getAuthErrorMessage(error: unknown) {
    const authError = error as AuthError;
    switch (authError.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Correo electrónico o contraseña incorrectos.';
        case 'auth/email-already-in-use':
            return 'Este correo electrónico ya está en uso.';
        case 'auth/weak-password':
            return 'La contraseña debe tener al menos 6 caracteres.';
        case 'auth/invalid-email':
            return 'El formato del correo electrónico no es válido.';
        case 'auth/api-key-not-valid':
            return 'La clave de API de Firebase no es válida. Por favor, revisa tus credenciales en el archivo .env.local.';
        default:
            return 'Ocurrió un error. Por favor, inténtalo de nuevo.';
    }
}

export async function signIn(email: string, password: string): Promise<{ user: any; error: string | null }> {
  if (!auth) {
    const error = 'Firebase no está configurado.';
    console.error(error);
    return { user: null, error };
  }
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    return { user: result.user, error: null };
  } catch (error) {
    console.error('Error de inicio de sesión:', error);
    return { user: null, error: getAuthErrorMessage(error) };
  }
}

export async function signUp(email: string, password: string): Promise<{ user: any; error: string | null }> {
  if (!auth) {
    const error = 'Firebase no está configurado.';
    console.error(error);
    return { user: null, error };
  }
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    return { user: result.user, error: null };
  } catch (error) {
    console.error('Error de registro:', error);
    return { user: null, error: getAuthErrorMessage(error) };
  }
}


export async function signOutHandler() {
  if (!auth) {
    const error = 'Firebase no está configurado.';
    console.error(error);
    return error;
  };
  try {
    await signOut(auth);
    return null;
  } catch (error) {
    console.error('Error al cerrar sesión', error);
    return 'Error al cerrar sesión.';
  }
}
