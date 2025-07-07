'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
} from '@/components/ui/sidebar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { signOutHandler } from '@/lib/firebase/auth';
import { LogOut, User, LayoutDashboard } from 'lucide-react';
import { TruckinLedgerIcon } from '../icons';
import { useToast } from '@/hooks/use-toast';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const handleSignOut = async () => {
    if (user?.isAnonymous) {
      // En modo invitado, simplemente recarga para reiniciar la sesión.
      window.location.reload();
      return;
    }
    const error = await signOutHandler();
    if (error) {
      toast({
        variant: 'destructive',
        title: 'Error al cerrar sesión',
        description: error,
      });
    }
    // En caso de éxito, el AuthProvider se encargará de la redirección
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-3">
              <TruckinLedgerIcon />
              <div className="flex flex-col">
                <span className="text-lg font-semibold font-headline">Control Camionero</span>
              </div>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive>
                  <LayoutDashboard />
                  Panel de Control
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
          <SidebarFooter>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user?.photoURL ?? `https://avatar.vercel.sh/${user?.uid}.png`} alt="User avatar" />
                <AvatarFallback>
                  <User />
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-sm">
                <span className="font-semibold text-muted-foreground truncate">{user?.displayName ?? 'Usuario Invitado'}</span>
                <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
              </div>
              <Button variant="ghost" size="icon" className="ml-auto" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="bg-background">{children}</SidebarInset>
      </div>
    </SidebarProvider>
  );
}
