import { SidebarTrigger } from '../ui/sidebar';
import { Trophy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex flex-1 items-center gap-3 md:hidden">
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
      <div className="ml-auto flex items-center gap-4">
        <Button variant="ghost" size="icon">
          <Settings className="h-5 w-5" />
          <span className="sr-only">Ajustes</span>
        </Button>
      </div>
    </header>
  );
}
