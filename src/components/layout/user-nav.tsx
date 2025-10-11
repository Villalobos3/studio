'use client';
import { Button } from '@/components/ui/button';
import { Settings } from 'lucide-react';

export function UserNav() {
  return (
    <Button variant="ghost" size="icon">
      <Settings className="h-5 w-5" />
      <span className="sr-only">Ajustes</span>
    </Button>
  );
}
