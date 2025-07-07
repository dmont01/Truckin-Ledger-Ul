'use client';

import { createContext, useState, ReactNode, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/lib/firebase/config';
import * as firestoreApi from '@/lib/firebase/firestore';
import type { TruckEntry, TruckCategory, WithId } from '@/types';
import { COLLECTIONS } from '@/lib/constants';
import { signOutHandler } from '@/lib/firebase/auth';
import AuthForm from '@/components/auth/auth-form';
import { Spinner } from '@/components/ui/spinner';

interface DataContextType {
  user: User | null;
  entries: WithId<TruckEntry>[];
  categories: WithId<TruckCategory>[];
  loading: boolean;
  addEntry: (entry: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => void;
  updateEntry: (id: string, entry: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => void;
  deleteEntry: (id: string) => void;
  addCategory: (category: Omit<TruckCategory, 'id' | 'timestamp' | 'userId'>) => void;
  deleteCategory: (id: string) => void;
  signOut: () => Promise<void>;
}

export const DataContext = createContext<DataContextType>({
  user: null,
  entries: [],
  categories: [],
  loading: true,
  addEntry: () => {},
  updateEntry: () => {},
  deleteEntry: () => {},
  addCategory: () => {},
  deleteCategory: () => {},
  signOut: async () => {},
});

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<WithId<TruckEntry>[]>([]);
  const [categories, setCategories] = useState<WithId<TruckCategory>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      console.warn("Firebase no está configurado, la aplicación no funcionará con la nube.");
      return;
    }

    const unsubscribe = auth.onAuthStateChanged(user => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && db) {
      const entriesQuery = query(collection(db, COLLECTIONS.ENTRIES), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));
      const categoriesQuery = query(collection(db, COLLECTIONS.CATEGORIES), where('userId', '==', user.uid), orderBy('timestamp', 'desc'));

      const unsubscribeEntries = onSnapshot(entriesQuery, snapshot => {
        const entriesData = snapshot.docs.map(doc => {
          const data = doc.data();
          const timestamp = data.timestamp as Timestamp;
          return {
            id: doc.id,
            ...data,
            timestamp: timestamp?.toDate() ?? new Date(),
          } as WithId<TruckEntry>;
        });
        setEntries(entriesData);
      });

      const unsubscribeCategories = onSnapshot(categoriesQuery, snapshot => {
        const categoriesData = snapshot.docs.map(doc => {
          const data = doc.data();
          const timestamp = data.timestamp as Timestamp;
          return {
            id: doc.id,
            ...data,
            timestamp: timestamp?.toDate() ?? new Date(),
          } as WithId<TruckCategory>;
        });
        setCategories(categoriesData);
      });

      return () => {
        unsubscribeEntries();
        unsubscribeCategories();
      };
    } else {
      setEntries([]);
      setCategories([]);
    }
  }, [user]);

  const addEntry = useCallback(async (entry: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => {
    if (user) {
      await firestoreApi.addEntry({ ...entry, userId: user.uid });
    }
  }, [user]);

  const updateEntry = useCallback(async (id: string, updatedData: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => {
    await firestoreApi.updateEntry(id, updatedData);
  }, []);

  const deleteEntry = useCallback(async (id: string) => {
    await firestoreApi.deleteEntry(id);
  }, []);

  const addCategory = useCallback(async (category: Omit<TruckCategory, 'id' | 'timestamp' | 'userId'>) => {
    if (user) {
      await firestoreApi.addCategory({ ...category, userId: user.uid });
    }
  }, [user]);

  const deleteCategory = useCallback(async (id: string) => {
    await firestoreApi.deleteCategory(id);
  }, []);

  const signOut = async () => {
      await signOutHandler();
  };
  
  const value = {
    user,
    entries,
    categories,
    loading: loading || (!!user && (entries.length === 0 && categories.length === 0)),
    addEntry,
    updateEntry,
    deleteEntry,
    addCategory,
    deleteCategory,
    signOut,
  };

  if (loading) {
      return (
          <div className="flex h-screen w-full items-center justify-center bg-background">
              <Spinner size="lg"/>
          </div>
      )
  }

  return (
    <DataContext.Provider value={value}>
      {isFirebaseConfigured && user ? children : <AuthForm />}
    </DataContext.Provider>
  );
};
