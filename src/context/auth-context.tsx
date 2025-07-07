'use client';

import { createContext, useEffect, useState, ReactNode } from 'react';
import { type User } from 'firebase/auth';
import { isFirebaseConfigured } from '@/lib/firebase/config';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  firebaseConfigured: boolean;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  firebaseConfigured: false,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Mock user for guest access. We cast a simple object to User to avoid
  // implementing all properties, as only a few are used in the app.
  // To restore real authentication, remove this and uncomment the useEffect below.
  const guestUser = {
    uid: 'guest-user-id',
    displayName: 'Guest User',
    email: 'guest@example.com',
    photoURL: `https://avatar.vercel.sh/guest-user.png`,
    isAnonymous: true,
  } as User;

  const [user, setUser] = useState<User | null>(guestUser);
  const [loading, setLoading] = useState(false);

  // --- To restore Firebase authentication, comment out the 3 lines above ---
  // --- and uncomment the entire `useEffect` block below.              ---
  // const [user, setUser] = useState<User | null>(null);
  // const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   if (!auth) {
  //     setLoading(false);
  //     return;
  //   }
  //   const unsubscribe = onAuthStateChanged(auth, (user) => {
  //     setUser(user);
  //     setLoading(false);
  //   });
  //   return () => unsubscribe();
  // }, []);


  return (
    <AuthContext.Provider value={{ user, loading, firebaseConfigured: isFirebaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
};
