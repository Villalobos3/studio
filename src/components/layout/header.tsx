import { Bird } from 'lucide-react';
import { SidebarTrigger } from '../ui/sidebar';
import { UserNav } from './user-nav';
import { Suspense } from 'react';

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
      <SidebarTrigger className="md:hidden" />
      <div className="flex flex-1 items-center gap-2 md:hidden">
        <Bird className="h-7 w-7 text-primary" />
        <h1 className="font-headline text-xl font-bold tracking-tight text-primary">
          Aguilas Analyzer
        </h1>
      </div>
      <div className="ml-auto flex items-center gap-4">
        <Suspense fallback={<div>Loading...</div>}>
         <UserNav />
        </Suspense>
      </div>
    </header>
  );
}
