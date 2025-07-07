import type { Timestamp } from 'firebase/firestore';

export type WithId<T> = T & { id: string };

export interface TruckEntry {
  id?: string;
  description: string;
  amount: number;
  type: 'ingreso' | 'gasto';
  category: string;
  userId: string;
  timestamp: Timestamp;
}

export interface TruckCategory {
  id?: string;
  name: string;
  userId: string;
  timestamp: Timestamp;
}
