'use client';

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy, type DocumentData, type Query } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/hooks/use-auth';
import type { WithId } from '@/types';

export function useCollection<T extends DocumentData>(collectionName: string) {
  const { user } = useAuth();
  const [data, setData] = useState<WithId<T>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && db) {
      let q: Query<DocumentData> = collection(db, collectionName);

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
      setData([]);
      setLoading(false);
    }
  }, [user, collectionName]);

  return { data, loading };
}
