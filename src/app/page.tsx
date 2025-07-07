'use client';

import { useAuth } from '@/hooks/use-auth';
import AuthForm from '@/components/auth/auth-form';
import AppLayout from '@/components/layout/app-layout';
import { Spinner } from '@/components/ui/spinner';
import DashboardPage from '@/components/dashboard/dashboard-page';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle } from 'lucide-react';

export default function Home() {
  const { user, loading, firebaseConfigured } = useAuth();

  if (!firebaseConfigured) {
    return (
      <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-destructive">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-8 w-8" />
            </div>
            <CardTitle>Firebase no configurado</CardTitle>
            <CardDescription>La aplicación no puede conectarse a Firebase.</CardDescription>
          </CardHeader>
          <CardContent className="text-center text-sm text-muted-foreground">
            <p>
              Por favor, asegúrate de haber creado un archivo <code>.env.local</code> en la raíz de tu
              proyecto y añadido tus credenciales de Firebase.
            </p>
            <p className="mt-2">
              Consulta el archivo <code>README.md</code> para más instrucciones.
            </p>
          </CardContent>
        </Card>
      </main>
    );
  }

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <AuthForm />;
  }

  return (
    <AppLayout>
      <DashboardPage />
    </AppLayout>
  );
}
