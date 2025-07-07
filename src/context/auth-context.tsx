'use client';

import { createContext, useEffect, useState, ReactNode, useCallback, useMemo } from 'react';
import { type User } from 'firebase/auth';
import { isFirebaseConfigured } from '@/lib/firebase/config';
import type { TruckCategory, TruckEntry, WithId } from '@/types';
import { Timestamp } from 'firebase/firestore';

// Mock data for guest mode
const mockCategories: WithId<TruckCategory>[] = [
  { id: 'cat-1', name: 'Fuel', userId: 'guest-user-id', timestamp: Timestamp.now() },
  { id: 'cat-2', name: 'Maintenance', userId: 'guest-user-id', timestamp: Timestamp.now() },
  { id: 'cat-3', name: 'Food', userId: 'guest-user-id', timestamp: Timestamp.now() },
  { id: 'cat-4', name: 'Freight Payment', userId: 'guest-user-id', timestamp: Timestamp.now() },
];

const mockEntries: WithId<TruckEntry>[] = [
    { id: 'entry-1', description: 'Diesel at Loves', amount: 450.25, type: 'gasto', category: 'Fuel', userId: 'guest-user-id', timestamp: new Timestamp(Math.floor(Date.now() / 1000) - 86400 * 2, 0) },
    { id: 'entry-2', description: 'Load from Dallas to ATL', amount: 2200, type: 'ingreso', category: 'Freight Payment', userId: 'guest-user-id', timestamp: new Timestamp(Math.floor(Date.now() / 1000) - 86400 * 3, 0) },
    { id: 'entry-3', description: 'Oil change and inspection', amount: 275.50, type: 'gasto', category: 'Maintenance', userId: 'guest-user-id', timestamp: new Timestamp(Math.floor(Date.now() / 1000) - 86400, 0) },
    { id: 'entry-4', description: 'Lunch on the road', amount: 18.90, type: 'gasto', category: 'Food', userId: 'guest-user-id', timestamp: new Timestamp(Math.floor(Date.now() / 1000), 0) },
];

// Sort mock entries by timestamp desc
mockEntries.sort((a, b) => b.timestamp.seconds - a.timestamp.seconds);


interface GuestDataContextType {
  entries: WithId<TruckEntry>[];
  categories: WithId<TruckCategory>[];
  addEntry: (data: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => void;
  updateEntry: (entryId: string, data: Partial<Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>>) => void;
  deleteEntry: (entryId: string) => void;
  addCategory: (data: Omit<TruckCategory, 'id' | 'timestamp' | 'userId'>) => void;
  deleteCategory: (categoryId: string) => void;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  firebaseConfigured: boolean;
  guestData: GuestDataContextType | null;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  firebaseConfigured: false,
  guestData: null,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const guestUser = {
    uid: 'guest-user-id',
    displayName: 'Guest User',
    email: 'guest@example.com',
    photoURL: `https://avatar.vercel.sh/guest-user.png`,
    isAnonymous: true,
  } as User;

  const [user, setUser] = useState<User | null>(guestUser);
  const [loading, setLoading] = useState(false);

  // --- Guest Mode State Management ---
  const [guestEntries, setGuestEntries] = useState<WithId<TruckEntry>[]>(mockEntries);
  const [guestCategories, setGuestCategories] = useState<WithId<TruckCategory>[]>(mockCategories);

  const addGuestEntry = useCallback((data: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => {
    const newEntry: WithId<TruckEntry> = {
      ...data,
      id: `entry-${Date.now()}`,
      userId: 'guest-user-id',
      timestamp: Timestamp.now(),
    };
    setGuestEntries(prev => [newEntry, ...prev].sort((a,b) => b.timestamp.seconds - a.timestamp.seconds));
  }, []);

  const updateGuestEntry = useCallback((entryId: string, data: Partial<Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>>) => {
    setGuestEntries(prev => prev.map(e => e.id === entryId ? { ...e, ...data } as WithId<TruckEntry> : e));
  }, []);

  const deleteGuestEntry = useCallback((entryId: string) => {
    setGuestEntries(prev => prev.filter(e => e.id !== entryId));
  }, []);

  const addGuestCategory = useCallback((data: Omit<TruckCategory, 'id' | 'timestamp' | 'userId'>) => {
    const newCategory: WithId<TruckCategory> = {
      ...data,
      name: data.name,
      id: `cat-${Date.now()}`,
      userId: 'guest-user-id',
      timestamp: Timestamp.now(),
    };
    setGuestCategories(prev => [...prev, newCategory]);
  }, []);

  const deleteGuestCategory = useCallback((categoryId: string) => {
    setGuestCategories(prev => prev.filter(c => c.id !== categoryId));
  }, []);

  const guestData: GuestDataContextType | null = useMemo(() => user?.isAnonymous ? {
    entries: guestEntries,
    categories: guestCategories,
    addEntry: addGuestEntry,
    updateEntry: updateGuestEntry,
    deleteEntry: deleteGuestEntry,
    addCategory: addGuestCategory,
    deleteCategory: deleteGuestCategory,
  } : null, [user, guestEntries, guestCategories, addGuestEntry, updateGuestEntry, deleteGuestEntry, addGuestCategory, deleteGuestCategory]);


  // --- To restore Firebase authentication, comment out the lines for guestUser and useState above ---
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
    <AuthContext.Provider value={{ user, loading, firebaseConfigured: isFirebaseConfigured, guestData }}>
      {children}
    </AuthContext.Provider>
  );
};
