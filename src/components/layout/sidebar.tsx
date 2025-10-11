'use client';

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarSeparator,
  SidebarGroup,
  SidebarGroupLabel
} from '@/components/ui/sidebar';
import { Trophy, LayoutDashboard, Users, GitCompareArrows, FlaskConical, TrendingUp, Presentation } from 'lucide-react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useFirebaseAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';

export function AppSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const auth = useFirebaseAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);
  
  if (loading || !user) {
     return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  const handleSignOut = async () => {
    if (!auth) return;
    await auth.signOut();
    router.push('/login');
  };

  return (
    <SidebarProvider>
      <Sidebar variant="sidebar" collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-3 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
              <Trophy className="h-6 w-6 text-primary-foreground" />
            </div>
            <div className="flex flex-col">
              <span className="text-md font-semibold tracking-wider text-sidebar-foreground">
                SPORTS
              </span>
               <span className="text-sm font-semibold text-sidebar-foreground/80">
                Analytics
              </span>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>NAVEGACIÓN</SidebarGroupLabel>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === '/dashboard'}
                  tooltip="Dashboard"
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                  <Link href="/dashboard">
                    <LayoutDashboard />
                    <span>Dashboard</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith('/comparador')}
                  tooltip="Comparador"
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                  <Link href="/comparador">
                    <GitCompareArrows />
                    <span>Comparador</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith('/squad')}
                  tooltip="Perfiles"
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                  <Link href="/squad">
                    <Users />
                    <span>Perfiles</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith('/transfer-lab')}
                  tooltip="Transfer Lab"
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                  <Link href="/transfer-lab">
                    <FlaskConical />
                    <span>Transfer Lab</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  asChild
                  isActive={pathname.startsWith('/tactical-board')}
                  tooltip="Tablero Táctico"
                  className="data-[active=true]:bg-primary data-[active=true]:text-primary-foreground"
                >
                   <Link href="/tactical-board">
                    <Presentation />
                    <span>Tablero Táctico</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroup>
          <SidebarSeparator className="my-4"/>
          <SidebarGroup>
             <SidebarGroupLabel>MÉTRICAS EN TIEMPO REAL</SidebarGroupLabel>
             <div className="grid gap-4 p-2">
                <Card className="bg-card/80">
                  <CardContent className="p-3">
                    <div className="flex justify-between items-center mb-1">
                      <p className="text-xs text-muted-foreground">TCI Promedio</p>
                      <TrendingUp className="h-4 w-4 text-green-500" />
                    </div>
                    <p className="text-2xl font-bold">78.5</p>
                  </CardContent>
                </Card>
                <Card className="bg-card/80">
                  <CardContent className="p-3">
                    <p className="text-xs text-muted-foreground mb-1">Jugadores Activos</p>
                    <p className="text-2xl font-bold">247</p>
                  </CardContent>
                </Card>
             </div>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Button onClick={handleSignOut} variant="ghost" className="justify-start w-full">Sign Out</Button>
        </SidebarFooter>
      </Sidebar>
      <div className="flex-1">{children}</div>
    </SidebarProvider>
  );
}
