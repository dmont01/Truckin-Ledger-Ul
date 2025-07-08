'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Tag, BrainCircuit, Loader2 } from 'lucide-react';
import type { TruckCategory, TruckEntry } from '@/types';
import { useData } from '@/hooks/use-auth';
import { SummaryCards } from './summary-cards';
import { RecordsList } from './records-list';
import { EntryForm } from './entry-form';
import { CategoryManager } from './category-manager';
import { FinancialSummary } from './financial-summary';
import { Skeleton } from '../ui/skeleton';

export default function DashboardPage() {
  const { entries, categories, loading: dataLoading } = useData();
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

  const isLoading = dataLoading;

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <h1 className="text-3xl font-bold tracking-tight font-headline">Panel de Control</h1>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <FinancialSummary entries={entries} disabled={isLoading}>
            <Button variant="outline" className="w-full justify-center sm:w-auto">
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
              Generar Informe
            </Button>
          </FinancialSummary>
          <CategoryManager categories={categories}>
             <Button variant="outline" className="w-full justify-center sm:w-auto">
               <Tag className="mr-2 h-4 w-4" />
                Gestionar Categorías
            </Button>
          </CategoryManager>
          <Button onClick={handleAddNew} className="w-full justify-center sm:w-auto">
            <PlusCircle className="mr-2 h-4 w-4" /> Añadir Registro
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
