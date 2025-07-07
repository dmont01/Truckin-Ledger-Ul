'use client';

import { createContext, useState, ReactNode, useEffect } from 'react';
import type { TruckEntry, TruckCategory, WithId } from '@/types';

// Initial data for guest mode
const GUEST_CATEGORIES: WithId<TruckCategory>[] = [
  { id: 'cat-1', name: 'Combustible', userId: 'local-user', timestamp: new Date() },
  { id: 'cat-2', name: 'Peajes', userId: 'local-user', timestamp: new Date() },
  { id: 'cat-3', name: 'Mantenimiento', userId: 'local-user', timestamp: new Date() },
  { id: 'cat-4', name: 'Ingresos por Flete', userId: 'local-user', timestamp: new Date() },
];

const GUEST_ENTRIES: WithId<TruckEntry>[] = [
  { id: 'entry-1', description: 'Tanqueo ACPM Terpel', amount: 350000, type: 'gasto', category: 'Combustible', userId: 'local-user', timestamp: new Date(new Date().setDate(new Date().getDate() - 2)) },
  { id: 'entry-2', description: 'Peaje Guarne', amount: 25000, type: 'gasto', category: 'Peajes', userId: 'local-user', timestamp: new Date(new Date().setDate(new Date().getDate() - 1)) },
  { id: 'entry-3', description: 'Pago flete Bogotá-Medellín', amount: 2500000, type: 'ingreso', category: 'Ingresos por Flete', userId: 'local-user', timestamp: new Date(new Date().setDate(new Date().getDate() - 5)) },
  { id: 'entry-4', description: 'Cambio de aceite', amount: 120000, type: 'gasto', category: 'Mantenimiento', userId: 'local-user', timestamp: new Date(new Date().setDate(new Date().getDate() - 10)) },
];


interface DataContextType {
  entries: WithId<TruckEntry>[];
  categories: WithId<TruckCategory>[];
  loading: boolean;
  addEntry: (entry: Omit<TruckEntry, 'id' | 'timestamp'>) => void;
  updateEntry: (id: string, entry: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => void;
  deleteEntry: (id: string) => void;
  addCategory: (category: Omit<TruckCategory, 'id' | 'timestamp'>) => void;
  deleteCategory: (id: string) => void;
}

export const DataContext = createContext<DataContextType>({
  entries: [],
  categories: [],
  loading: true,
  addEntry: () => {},
  updateEntry: () => {},
  deleteEntry: () => {},
  addCategory: () => {},
  deleteCategory: () => {},
});

export const DataProvider = ({ children }: { children: ReactNode }) => {
  const [entries, setEntries] = useState<WithId<TruckEntry>[]>([]);
  const [categories, setCategories] = useState<WithId<TruckCategory>[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading data
    setTimeout(() => {
      setEntries(GUEST_ENTRIES.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
      setCategories(GUEST_CATEGORIES.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime()));
      setLoading(false);
    }, 500);
  }, []);

  const addEntry = (entry: Omit<TruckEntry, 'id' | 'timestamp'>) => {
    const newEntry: WithId<TruckEntry> = {
      ...entry,
      id: `entry-${Date.now()}`,
      timestamp: new Date(),
    };
    setEntries(prev => [newEntry, ...prev]);
  };

  const updateEntry = (id: string, updatedData: Omit<TruckEntry, 'id' | 'timestamp' | 'userId'>) => {
    setEntries(prev =>
      prev.map(entry =>
        entry.id === id ? { ...entry, ...updatedData } : entry
      )
    );
  };

  const deleteEntry = (id: string) => {
    setEntries(prev => prev.filter(entry => entry.id !== id));
  };

  const addCategory = (category: Omit<TruckCategory, 'id' | 'timestamp'>) => {
    const newCategory: WithId<TruckCategory> = {
      ...category,
      id: `cat-${Date.now()}`,
      timestamp: new Date(),
    };
    setCategories(prev => [newCategory, ...prev]);
  };

  const deleteCategory = (id: string) => {
    setCategories(prev => prev.filter(cat => cat.id !== id));
  };
  
  const value = {
    entries,
    categories,
    loading,
    addEntry,
    updateEntry,
    deleteEntry,
    addCategory,
    deleteCategory,
  };

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
};
