'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { signInWithGoogle } from '@/lib/firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { TruckIcon } from 'lucide-react';
import { Spinner } from '../ui/spinner';

const GoogleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" {...props}>
        <title>Google</title>
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.6 1.84-4.84 1.84-5.84 0-10.62-4.7-10.62-10.54s4.78-10.54 10.62-10.54c3.24 0 5.32 1.24 6.57 2.39l-2.43 2.43c-.97-.92-2.22-1.54-4.14-1.54-4.8 0-8.68 3.82-8.68 8.54s3.88 8.54 8.68 8.54c2.89 0 4.42-1.2 5.2-2.02.6-.64 1.02-1.6 1.2-2.84h-6.4z" />
    </svg>
);


export default function AuthForm() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async () => {
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Fallo de inicio de sesión',
        description: error,
      });
    }
    // En caso de éxito, el AuthProvider se encargará de la redirección
    setLoading(false);
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <TruckIcon className="h-8 w-8" />
          </div>
          <CardTitle className="font-headline text-3xl">Control Camionero</CardTitle>
          <CardDescription>Tu solución inteligente de contabilidad para camiones.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Inicia sesión con tu cuenta de Google para empezar.
            </p>
            <Button onClick={handleLogin} disabled={loading} className="w-full" size="lg" variant="outline">
              {loading ? <Spinner size="sm" /> : <><GoogleIcon className="mr-2 h-5 w-5" /> Iniciar sesión con Google</>}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
