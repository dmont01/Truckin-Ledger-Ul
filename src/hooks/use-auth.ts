'use client';

import { useContext } from 'react';
import { AuthContext } from '@/context/auth-context';

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  // guestData is removed, so we don't need to return it.
  // The components will now only receive user, loading, and firebaseConfigured.
  return context;
};
