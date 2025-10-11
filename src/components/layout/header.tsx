import { Bird } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4 shadow-sm md:px-6">
      <div className="flex items-center gap-2">
        <Bird className="h-7 w-7 text-primary" />
        <h1 className="font-headline text-xl font-bold tracking-tight text-primary">
          Aguilas Analyzer
        </h1>
      </div>
    </header>
  );
}
