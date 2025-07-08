
'use client';

import { createContext, useState, ReactNode, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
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
  updateCategory: (id: string, category: { name: string }) => void;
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
  updateCategory: () => {},
  deleteCategory: () => {},
  signOut: async () => {},
});

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [entries, setEntries] = useState<WithId<TruckEntry>[]>([]);
  const [categories, setCategories] = useState<WithId<TruckCategory>[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [initialDataFetched, setInitialDataFetched] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      console.warn("Firebase no está configurado, la aplicación no funcionará con la nube.");
      return;
    }

    const unsubscribe = auth.onAuthStateChanged(user => {
      setUser(user);
      if (!user) {
        setInitialDataFetched(true); 
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user && db) {
      setInitialDataFetched(false);

      const entriesQuery = query(collection(db, COLLECTIONS.ENTRIES), where('userId', '==', user.uid));
      const categoriesQuery = query(collection(db, COLLECTIONS.CATEGORIES), where('userId', '==', user.uid));
      
      let initialEntriesLoaded = false;
      let initialCategoriesLoaded = false;

      const checkInitialLoadDone = () => {
        if (initialEntriesLoaded && initialCategoriesLoaded) {
          setInitialDataFetched(true);
        }
      };

      const unsubscribeEntries = onSnapshot(entriesQuery, snapshot => {
        const entriesData = snapshot.docs.map(doc => {
          const data = doc.data();
          const timestamp = data.timestamp as { toDate: () => Date };
          return {
            id: doc.id,
            ...data,
            timestamp: timestamp?.toDate() ?? new Date(),
          } as WithId<TruckEntry>;
        }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setEntries(entriesData);
        if (!initialEntriesLoaded) {
          initialEntriesLoaded = true;
          checkInitialLoadDone();
        }
      }, (error) => {
          console.error("Error en el listener de registros:", error);
      });

      const unsubscribeCategories = onSnapshot(categoriesQuery, snapshot => {
        const categoriesData = snapshot.docs.map(doc => {
          const data = doc.data();
          const timestamp = data.timestamp as { toDate: () => Date };
          return {
            id: doc.id,
            ...data,
            timestamp: timestamp?.toDate() ?? new Date(),
          } as WithId<TruckCategory>;
        }).sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        setCategories(categoriesData);
        if (!initialCategoriesLoaded) {
          initialCategoriesLoaded = true;
          checkInitialLoadDone();
        }
      }, (error) => {
          console.error("Error en el listener de categorías:", error);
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

  const updateCategory = useCallback(async (id: string, updatedData: { name: string }) => {
    await firestoreApi.updateCategory(id, updatedData);
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    await firestoreApi.deleteCategory(id);
  }, []);

  const signOut = async () => {
      await signOutHandler();
      setInitialDataFetched(false);
  };
  
  const finalLoadingState = authLoading || (!!user && !initialDataFetched);

  const value = {
    user,
    entries,
    categories,
    loading: finalLoadingState,
    addEntry,
    updateEntry,
    deleteEntry,
    addCategory,
    updateCategory,
    deleteCategory,
    signOut,
  };

  if (finalLoadingState) {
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
