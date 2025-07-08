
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
  const err = new Error('Firebase no está configurado.');
  console.error(err);
  return err;
};

// --- Registros de Camión ---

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
    console.error('Error al añadir el registro:', error);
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
    console.error('Error al actualizar el registro:', error);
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
    console.error('Error al eliminar el registro:', error);
    return error;
  }
}

// --- Categorías de Camión ---

export async function addCategory(data: { name: string; userId: string }) {
  if (!db) return notConfiguredError();
  try {
    await addDoc(collection(db, COLLECTIONS.CATEGORIES), {
      ...data,
      timestamp: serverTimestamp(),
    });
    return null;
  } catch (error) {
    console.error('Error al añadir la categoría:', error);
    return error;
  }
}

export async function updateCategory(
  categoryId: string,
  data: { name: string }
) {
  if (!db) return notConfiguredError();
  try {
    const categoryRef = doc(db, COLLECTIONS.CATEGORIES, categoryId);
    await updateDoc(categoryRef, { name: data.name });
    return null;
  } catch (error) {
    console.error('Error al actualizar la categoría:', error);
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
    console.error('Error al eliminar la categoría:', error);
    return error;
  }
}
