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
import { Users, LayoutDashboard } from 'lucide-react';
import { TruckinLedgerIcon } from '../icons';

export default function AppLayout({ children }: { children: React.ReactNode }) {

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
               <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <Users className="h-5 w-5 text-muted-foreground" />
                </div>
              <div className="flex flex-col text-sm">
                <span className="font-semibold text-muted-foreground truncate">Modo Local</span>
                <span className="text-xs text-muted-foreground truncate">Los datos no se guardan en la nube.</span>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>
        <SidebarInset className="bg-background">{children}</SidebarInset>
      </div>
    </SidebarProvider>
  );
}
