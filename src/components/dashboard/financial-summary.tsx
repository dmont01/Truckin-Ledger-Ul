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
import { BrainCircuit, TrendingUp, TrendingDown, Sparkles, ChevronLeft, ChevronRight, BarChart as BarChartIcon } from 'lucide-react';
import { Spinner } from '../ui/spinner';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { getMonth, getYear, format, subMonths, addMonths } from 'date-fns';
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
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const { toast } = useToast();

  const handleGenerateSummary = async () => {
    const selectedMonthEntries = entries.filter(entry => {
        const entryDate = entry.timestamp;
        return getYear(entryDate) === getYear(currentMonth) && getMonth(entryDate) === getMonth(currentMonth);
    });

    if (selectedMonthEntries.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Sin Datos',
            description: `No hay registros en ${format(currentMonth, 'LLLL yyyy', {locale: es})} para analizar.`,
        });
        return;
    }

    setIsLoading(true);
    setReport(null);

    const plainEntries = selectedMonthEntries.map(entry => ({
      description: entry.description,
      amount: entry.amount,
      type: entry.type,
      category: entry.category,
      userId: entry.userId,
      timestamp: entry.timestamp.getTime(),
    }));

    const monthName = format(currentMonth, 'LLLL', { locale: es });
    const year = getYear(currentMonth);
    
    const { report: result, error } = await getFinancialSummary({
      records: plainEntries,
      month: monthName.charAt(0).toUpperCase() + monthName.slice(1),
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
  
  const incomeData = report?.categoryBreakdown
    .filter((item) => item.type === 'ingreso' && item.total > 0)
    .sort((a,b) => b.total - a.total);
    
  const expenseData = report?.categoryBreakdown
    .filter((item) => item.type === 'gasto' && item.total > 0)
    .sort((a,b) => b.total - a.total);
    
  const expenseChartConfig = {
      total: { label: 'Gastos', color: 'hsl(var(--destructive))' },
  };
  
  const incomeChartConfig = {
      total: { label: 'Ingresos', color: 'hsl(var(--chart-2))' },
  };


  return (
    <Sheet open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) setReport(null); // Reset report on close
    }}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent className="w-full sm:max-w-3xl">
        <SheetHeader>
          <SheetTitle>Informe Financiero Detallado</SheetTitle>
          <SheetDescription>
            Selecciona un mes y genera un análisis inteligente de tus finanzas.
          </SheetDescription>
        </SheetHeader>
        <div className="py-4 space-y-4">
            <div className="flex items-center justify-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="font-semibold text-lg w-48 text-center capitalize">{format(currentMonth, 'LLLL yyyy', {locale: es})}</span>
                <Button variant="outline" size="icon" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
          <Button onClick={handleGenerateSummary} disabled={isLoading || disabled || entries.length === 0} className="w-full">
            {isLoading ? <Spinner size="sm"/> : <BrainCircuit className="mr-2 h-4 w-4" />}
            {isLoading ? 'Analizando...' : `Generar Informe para ${format(currentMonth, 'LLLL', {locale: es})}`}
          </Button>

          <div className="mt-4">
            {isLoading ? (
              <div className="flex h-[60vh] items-center justify-center">
                  <Spinner size="lg" />
              </div>
            ) : report ? (
                <ScrollArea className="h-[calc(100vh-16rem)] pr-6">
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                            <CardTitle className="flex items-center"><Sparkles className="mr-2 h-5 w-5 text-primary"/>Resumen General</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{report.overallSummary}</p>
                            </CardContent>
                        </Card>
                         <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                             <Card>
                                <CardHeader>
                                <CardTitle className="flex items-center"><BarChartIcon className="mr-2 h-5 w-5 text-green-500"/>Desglose de Ingresos</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {incomeData && incomeData.length > 0 ? (
                                        <ChartContainer config={incomeChartConfig} className="h-[250px] w-full">
                                            <BarChart accessibilityLayer data={incomeData}>
                                                <CartesianGrid vertical={false} />
                                                <XAxis dataKey="category" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => value.slice(0, 10) + (value.length > 10 ? '...' : '')}/>
                                                <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace('COP','').trim()}/>
                                                <Tooltip cursor={false} content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} labelClassName="font-bold" indicator="dot"/>} />
                                                <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                                            </BarChart>
                                        </ChartContainer>
                                    ) : <p className="text-sm text-muted-foreground">No hay datos de ingresos para este mes.</p>}
                                </CardContent>
                            </Card>
                            <Card>
                                <CardHeader>
                                <CardTitle className="flex items-center"><BarChartIcon className="mr-2 h-5 w-5 text-destructive"/>Desglose de Gastos</CardTitle>
                                </CardHeader>
                                <CardContent>
                                     {expenseData && expenseData.length > 0 ? (
                                        <ChartContainer config={expenseChartConfig} className="h-[250px] w-full">
                                            <BarChart accessibilityLayer data={expenseData}>
                                                <CartesianGrid vertical={false} />
                                                <XAxis dataKey="category" tickLine={false} tickMargin={10} axisLine={false} tickFormatter={(value) => value.slice(0, 10) + (value.length > 10 ? '...' : '')}/>
                                                <YAxis tickFormatter={(value) => formatCurrency(Number(value)).replace('COP','').trim()}/>
                                                <Tooltip cursor={false} content={<ChartTooltipContent formatter={(value) => formatCurrency(Number(value))} labelClassName="font-bold" indicator="dot"/>} />
                                                <Bar dataKey="total" fill="var(--color-total)" radius={4} />
                                            </BarChart>
                                        </ChartContainer>
                                    ) : <p className="text-sm text-muted-foreground">No hay datos de gastos para este mes.</p>}
                                </CardContent>
                            </Card>
                         </div>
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
                  <p className="text-xs mt-2">Selecciona un mes y haz clic en "Generar Informe" para comenzar.</p>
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
