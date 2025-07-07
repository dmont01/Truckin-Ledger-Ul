import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';
import { COLLECTIONS } from '../constants';

const notConfiguredError = () => {
  const err = new Error('Firebase is not configured.');
  console.error(err);
  return err;
};

// --- Truck Entries ---

export async function addEntry(data: {
  description: string;
  amount: number;
  type: 'ingreso' | 'gasto';
  category: string;
  userId: string;
}) {
  if (!db) return notConfiguredError();
  try {
    await addDoc(collection(db, COLLECTIONS.ENTRIES), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return null;
  } catch (error) {
    console.error('Error adding entry:', error);
    return error;
  }
}

export async function updateEntry(
  entryId: string,
  data: {
    description: string;
    amount: number;
    type: 'ingreso' | 'gasto';
    category: string;
  }
) {
  if (!db) return notConfiguredError();
  try {
    const entryRef = doc(db, COLLECTIONS.ENTRIES, entryId);
    await updateDoc(entryRef, data);
    return null;
  } catch (error) {
    console.error('Error updating entry:', error);
    return error;
  }
}

export async function deleteEntry(entryId: string) {
  if (!db) return notConfiguredError();
  try {
    const entryRef = doc(db, COLLECTIONS.ENTRIES, entryId);
    await deleteDoc(entryRef);
    return null;
  } catch (error) {
    console.error('Error deleting entry:', error);
    return error;
  }
}

// --- Truck Categories ---

export async function addCategory(data: { name: string; userId: string }) {
  if (!db) return notConfiguredError();
  try {
    await addDoc(collection(db, COLLECTIONS.CATEGORIES), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return null;
  } catch (error) {
    console.error('Error adding category:', error);
    return error;
  }
}

export async function deleteCategory(categoryId: string) {
  if (!db) return notConfiguredError();
  try {
    const categoryRef = doc(db, COLLECTIONS.CATEGORIES, categoryId);
    await deleteDoc(categoryRef);
    return null;
  } catch (error) {
    console.error('Error deleting category:', error);
    return error;
  }
}
