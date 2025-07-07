'use client';

import { createContext, ReactNode } from 'react';
import type { User } from 'firebase/auth';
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

// Create a mock user object that has the properties our app uses.
// We cast it to `User` to satisfy TypeScript.
const mockUser = {
  uid: 'guest-user',
} as User;

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Bypassing real authentication and providing a mock user to view the app.
  return (
    <AuthContext.Provider value={{ user: mockUser, loading: false, firebaseConfigured: isFirebaseConfigured }}>
      {children}
    </AuthContext.Provider>
  );
};
