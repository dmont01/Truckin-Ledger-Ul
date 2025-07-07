'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, type DocumentData, type Query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';
import type { WithId } from '@/types';
import { COLLECTIONS } from '@/lib/constants';

export function useCollection<T extends DocumentData>(collectionName: string) {
  const { user, guestData } = useAuth();
  const [data, setData] = useState<WithId<T>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In guest mode, use in-memory data from context.
    if (user?.isAnonymous && guestData) {
      if (collectionName === COLLECTIONS.ENTRIES) {
        setData(guestData.entries as WithId<T>[]);
      } else if (collectionName === COLLECTIONS.CATEGORIES) {
        setData(guestData.categories as WithId<T>[]);
      }
      setLoading(false);
    } else if (user && db) {
      // This part runs only for real users.
      let q: Query<DocumentData> = collection(db, collectionName);

      // Some collections may not have a timestamp, so we check before ordering
      // A more robust solution might pass orderBy as an argument.
      try {
          q = query(
              collection(db, collectionName),
              where('userId', '==', user.uid),
              orderBy('timestamp', 'desc')
          );
      } catch (e) {
          q = query(
              collection(db, collectionName),
              where('userId', '==', user.uid)
          );
      }


      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const documents = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as WithId<T>[];
        setData(documents);
        setLoading(false);
      }, (error) => {
        console.error(`Error fetching collection ${collectionName}: `, error);
        setLoading(false);
      });

      return () => unsubscribe();
    } else {
      // Handles case where there is no user or db, or not in guest mode.
      setData([]);
      setLoading(false);
    }
  }, [user, collectionName, guestData]);

  return { data, loading };
}
