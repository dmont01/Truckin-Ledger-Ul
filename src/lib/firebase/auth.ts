import { signInAnonymously, signOut } from 'firebase/auth';
import { auth } from './config';

export async function signInAnonymouslyHandler() {
  // Bypassed to allow app preview.
  console.log('Sign-in is currently bypassed.');
  return null;
}

export async function signOutHandler() {
  // Bypassed to allow app preview.
  console.log('Sign-out is currently bypassed. Reloading page.');
  if (typeof window !== 'undefined') {
    window.location.reload();
  }
  return null;
}
