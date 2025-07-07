import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from './config';

export async function signInWithGoogle() {
  if (!auth) {
    const error = 'Firebase no está configurado.';
    console.error(error);
    return { user: null, error };
  }
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return { user: result.user, error: null };
  } catch (error) {
    console.error('Error de inicio de sesión con Google', error);
    return { user: null, error: 'Error al iniciar sesión con Google.' };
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
