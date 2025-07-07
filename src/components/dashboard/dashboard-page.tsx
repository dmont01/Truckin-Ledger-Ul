'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Tag, BrainCircuit, Loader2 } from 'lucide-react';
import type { TruckCategory, TruckEntry } from '@/types';
import { COLLECTIONS } from '@/lib/constants';
import { useCollection } from '@/hooks/use-firestore';
import { SummaryCards } from './summary-cards';
import { RecordsList } from './records-list';
import { EntryForm } from './entry-form';
import { CategoryManager } from './category-manager';
import { FinancialSummary } from './financial-summary';
import { Skeleton } from '../ui/skeleton';

export default function DashboardPage() {
  const { data: entries, loading: entriesLoading } = useCollection<TruckEntry>(COLLECTIONS.ENTRIES);
  const { data: categories, loading: categoriesLoading } = useCollection<TruckCategory>(COLLECTIONS.CATEGORIES);
  const [selectedEntry, setSelectedEntry] = useState<TruckEntry | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleEdit = (entry: TruckEntry) => {
    setSelectedEntry(entry);
    setIsFormOpen(true);
  };
  
  const handleAddNew = () => {
    setSelectedEntry(null);
    setIsFormOpen(true);
  };
  
  const closeForm = () => {
    setIsFormOpen(false);
    setSelectedEntry(null);
  }

  const isLoading = entriesLoading || categoriesLoading;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Panel de Control</h1>
        <div className="flex items-center space-x-2">
          <FinancialSummary entries={entries} disabled={isLoading}>
            <Button variant="outline">
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
              Generar Informe Detallado
            </Button>
          </FinancialSummary>
          <CategoryManager categories={categories}>
             <Button variant="outline">
               <Tag className="mr-2 h-4 w-4" />
                Gestionar Categorías
            </Button>
          </CategoryManager>
          <Button onClick={handleAddNew}>
            <PlusCircle className="mr-2 h-4 w-4" /> Añadir Nuevo Registro
          </Button>
        </div>
      </div>
      
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Skeleton className="h-[126px] w-full" />
            <Skeleton className="h-[126px] w-full" />
            <Skeleton className="h-[126px] w-full" />
        </div>
      ) : (
        <SummaryCards entries={entries} />
      )}
      
      <RecordsList 
        entries={entries} 
        categories={categories}
        onEdit={handleEdit}
        isLoading={isLoading}
      />
      
      <EntryForm 
        isOpen={isFormOpen}
        onClose={closeForm}
        entry={selectedEntry}
        categories={categories} 
      />
    </div>
  );
}
