'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet';
import { getFinancialSummary } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { TruckEntry } from '@/types';
import { ScrollArea } from '../ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BrainCircuit } from 'lucide-react';
import { Spinner } from '../ui/spinner';

interface FinancialSummaryProps {
  entries: TruckEntry[];
  children: React.ReactNode;
  disabled?: boolean;
}

export function FinancialSummary({ entries, children, disabled = false }: FinancialSummaryProps) {
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleGenerateSummary = async () => {
    if (entries.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Sin Datos',
            description: 'No hay registros de transacciones para analizar.',
        });
        return;
    }

    setIsLoading(true);
    setSummary('');

    // Convierte los objetos de entrada a un formato simple y serializable.
    // El objeto Timestamp de Firestore no se puede pasar directamente a las Server Actions.
    const plainEntries = entries.map(entry => ({
      description: entry.description,
      amount: entry.amount,
      type: entry.type,
      category: entry.category,
      userId: entry.userId,
      timestamp: entry.timestamp.toMillis(),
    }));
    
    const { summary: result, error } = await getFinancialSummary(plainEntries);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
    } else if(result) {
      setSummary(result);
    }
    setIsLoading(false);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Resumen Financiero con IA</SheetTitle>
          <SheetDescription>
            Obtén un análisis inteligente de tus ingresos y gastos.
          </SheetDescription>
        </SheetHeader>
        <div className="grid gap-4 py-4">
          <Button onClick={handleGenerateSummary} disabled={isLoading || disabled || entries.length === 0}>
            {isLoading ? <Spinner size="sm"/> : <BrainCircuit className="mr-2 h-4 w-4" />}
            {isLoading ? 'Analizando...' : 'Generar Nuevo Resumen'}
          </Button>

          <Card className="mt-4 min-h-[300px]">
            <CardHeader>
              <CardTitle>Análisis</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex h-full min-h-[200px] items-center justify-center">
                    <Spinner size="lg" />
                </div>
              ) : summary ? (
                <ScrollArea className="h-96">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{summary}</p>
                </ScrollArea>
              ) : (
                <div className="flex h-full min-h-[200px] flex-col items-center justify-center text-center text-muted-foreground">
                    <BrainCircuit className="h-12 w-12 mb-4"/>
                    <p>Tu resumen financiero aparecerá aquí.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <SheetFooter>
          <SheetClose asChild>
            <Button variant="outline">Cerrar</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
