'use client';

import { createContext, useEffect, useState, ReactNode } from 'react';
import { type User } from 'firebase/auth';
import { isFirebaseConfigured, auth } from '@/lib/firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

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
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);


  return (
    <AuthContext.Provider value={{ user, loading, firebaseConfigured: isFirebaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
};
