'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { signInAnonymouslyHandler } from '@/lib/firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { TruckIcon } from 'lucide-react';
import { Spinner } from '../ui/spinner';

export default function AuthForm() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleLogin = async () => {
    setLoading(true);
    const error = await signInAnonymouslyHandler();
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Could not sign you in. Please try again.',
      });
      setLoading(false);
    }
    // On success, the AuthProvider will redirect
  };

  return (
    <main className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
            <TruckIcon className="h-8 w-8" />
          </div>
          <CardTitle className="font-headline text-3xl">Truckin' Ledger</CardTitle>
          <CardDescription>Your smart truck accounting solution.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col space-y-4">
            <p className="text-center text-sm text-muted-foreground">
              Sign in anonymously to start tracking your finances.
            </p>
            <Button onClick={handleLogin} disabled={loading} className="w-full" size="lg">
              {loading ? <Spinner size="sm" /> : 'Continue as Guest'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
