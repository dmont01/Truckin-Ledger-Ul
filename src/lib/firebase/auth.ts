import { signInAnonymously, signOut } from 'firebase/auth';
import { auth } from './config';

export async function signInAnonymouslyHandler() {
  if (!auth) {
    const err = new Error('Firebase is not configured.');
    console.error(err);
    return err;
  }
  try {
    await signInAnonymously(auth);
    return null;
  } catch (error) {
    console.error('Anonymous sign-in error', error);
    return error;
  }
}

export async function signOutHandler() {
  if (!auth) {
    const err = new Error('Firebase is not configured.');
    console.error(err);
    return err;
  }
  try {
    await signOut(auth);
    return null;
  } catch (error) {
    console.error('Sign-out error', error);
    return error;
  }
}
