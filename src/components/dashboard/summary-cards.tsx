'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { TruckEntry } from '@/types';
import { DollarSign, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';
import { useMemo } from 'react';

interface SummaryCardsProps {
  entries: TruckEntry[];
}

export function SummaryCards({ entries }: SummaryCardsProps) {
  const { totalIncome, totalExpenses, netBalance } = useMemo(() => {
    const income = entries
      .filter((e) => e.type === 'ingreso')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const expenses = entries
      .filter((e) => e.type === 'gasto')
      .reduce((acc, curr) => acc + curr.amount, 0);

    const balance = income - expenses;

    return { totalIncome: income, totalExpenses: expenses, netBalance: balance };
  }, [entries]);
  
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
    }).format(amount);
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
          <ArrowUpCircle className="h-5 w-5 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalIncome)}</div>
          <p className="text-xs text-muted-foreground">Monto total recibido</p>
        </CardContent>
      </Card>
      <Card className="shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Gastos Totales</CardTitle>
          <ArrowDownCircle className="h-5 w-5 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{formatCurrency(totalExpenses)}</div>
           <p className="text-xs text-muted-foreground">Monto total gastado</p>
        </CardContent>
      </Card>
      <Card className="shadow-sm bg-primary/5">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Saldo Neto</CardTitle>
          <DollarSign className="h-5 w-5 text-primary" />
        </CardHeader>
        <CardContent>
          <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-primary' : 'text-destructive'}`}>
            {formatCurrency(netBalance)}
          </div>
           <p className="text-xs text-muted-foreground">Tu estado financiero actual</p>
        </CardContent>
      </Card>
    </div>
  );
}
