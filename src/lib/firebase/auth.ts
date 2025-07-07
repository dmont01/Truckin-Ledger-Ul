import { GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { auth } from './config';

export async function signInWithGoogle() {
  if (!auth) {
    const error = 'Firebase is not configured.';
    console.error(error);
    return { user: null, error };
  }
  try {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return { user: result.user, error: null };
  } catch (error) {
    console.error('Google sign-in error', error);
    return { user: null, error: 'Failed to sign in with Google.' };
  }
}


export async function signOutHandler() {
  if (!auth) {
    const error = 'Firebase is not configured.';
    console.error(error);
    return error;
  };
  try {
    await signOut(auth);
    return null;
  } catch (error) {
    console.error('Sign-out error', error);
    return 'Failed to sign out.';
  }
}
