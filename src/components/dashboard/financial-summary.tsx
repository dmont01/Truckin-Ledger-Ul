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
import type { GenerateFinancialSummaryOutput } from '@/ai/flows/generate-financial-summary';
import { ScrollArea } from '../ui/scroll-area';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { BrainCircuit, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { Spinner } from '../ui/spinner';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getMonth, getYear, format } from 'date-fns';
import { es } from 'date-fns/locale';

interface FinancialSummaryProps {
  entries: TruckEntry[];
  children: React.ReactNode;
  disabled?: boolean;
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
    }).format(amount);
};

export function FinancialSummary({ entries, children, disabled = false }: FinancialSummaryProps) {
  const [report, setReport] = useState<GenerateFinancialSummaryOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { toast } = useToast();

  const handleGenerateSummary = async () => {
    const now = new Date();
    const currentMonthEntries = entries.filter(entry => {
        const entryDate = entry.timestamp.toDate();
        return getYear(entryDate) === getYear(now) && getMonth(entryDate) === getMonth(now);
    });

    if (currentMonthEntries.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Sin Datos',
            description: 'No hay registros en el mes actual para analizar.',
        });
        return;
    }

    setIsLoading(true);
    setReport(null);

    const plainEntries = currentMonthEntries.map(entry => ({
      description: entry.description,
      amount: entry.amount,
      type: entry.type,
      category: entry.category,
      userId: entry.userId,
      timestamp: entry.timestamp.toMillis(),
    }));

    const month = format(now, 'LLLL', { locale: es });
    const year = getYear(now);
    
    const { report: result, error } = await getFinancialSummary({
      records: plainEntries,
      month: month.charAt(0).toUpperCase() + month.slice(1),
      year,
    });


    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error,
      });
    } else if(result) {
      setReport(result);
    }
    setIsLoading(false);
  };
  
  const expenseData = report?.categoryBreakdown
    .filter((item) => item.type === 'gasto' && item.total > 0)
    .sort((a,b) => b.total - a.total);
    
  const chartConfig = {
      total: {
        label: 'Total',
        color: 'hsl(var(--destructive))',
      },
    };

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>Informe Financiero Detallado</SheetTitle>
          <SheetDescription>
            Un análisis inteligente de tus finanzas con gráficos y recomendaciones.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4">
          <Button onClick={handleGenerateSummary} disabled={isLoading || disabled || entries.length === 0} className="w-full">
            {isLoading ? <Spinner size="sm"/> : <BrainCircuit className="mr-2 h-4 w-4" />}
            {isLoading ? 'Analizando...' : 'Generar Informe Mensual'}
          </Button>

          <div className="mt-4">
            {isLoading ? (
              <div className="flex h-[60vh] items-center justify-center">
                  <Spinner size="lg" />
              </div>
            ) : report ? (
                <ScrollArea className="h-[calc(100vh-12rem)] pr-6">
                    <div className="space-y-4">
                        {expenseData && expenseData.length > 0 && (
                             <Card>
                                <CardHeader>
                                <CardTitle>Desglose de Gastos</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                                        <BarChart accessibilityLayer data={expenseData}>
                                            <CartesianGrid vertical={false} />
                                            <XAxis
                                                dataKey="category"
                                                tickLine={false}
                                                tickMargin={10}
                                                axisLine={false}
                                                tickFormatter={(value) => value.slice(0, 10)}
                                            />
                                            <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace('COP','').trim()}/>
                                            <Tooltip 
                                                cursor={false}
                                                content={<ChartTooltipContent 
                                                    formatter={(value) => formatCurrency(Number(value))}
                                                    labelClassName="font-bold"
                                                    indicator="dot"
                                                />} 
                                            />
                                            <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                                        </BarChart>
                                    </ChartContainer>
                                </CardContent>
                            </Card>
                        )}
                       
                        <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center"><Sparkles className="mr-2 h-5 w-5 text-primary"/>Resumen General</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.overallSummary}</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center"><TrendingDown className="mr-2 h-5 w-5 text-destructive"/>Análisis de Gastos</CardTitle>
                            </CardHeader>
                            <CardContent>
                               <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.expenseAnalysis}</p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center"><TrendingUp className="mr-2 h-5 w-5 text-green-500"/>Análisis de Ingresos</CardTitle>
                            </CardHeader>
                            <CardContent>
                               <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.incomeAnalysis}</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center"><Sparkles className="mr-2 h-5 w-5 text-yellow-500"/>Potencial de Ahorro</CardTitle>
                            </CardHeader>
                            <CardContent>
                               <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.savingsPotential}</p>
                            </CardContent>
                        </Card>
                    </div>
              </ScrollArea>
            ) : (
              <div className="flex h-[60vh] flex-col items-center justify-center text-center text-muted-foreground">
                  <BrainCircuit className="h-12 w-12 mb-4"/>
                  <p>Tu informe detallado aparecerá aquí.</p>
                  <p className="text-xs mt-2">Haz clic en "Generar Informe Mensual" para comenzar.</p>
              </div>
            )}
          </div>
        </div>
        <SheetFooter className="mt-4">
          <SheetClose asChild>
            <Button variant="outline">Cerrar</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
