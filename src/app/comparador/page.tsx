'use client';
import { PlayerComparison } from '@/components/player-comparison';
import { getPlayers } from '@/lib/statsbomb';
import { Player } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default function ComparadorPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPlayers() {
      setLoading(true);
      const allPlayers = await getPlayers();
      setPlayers(allPlayers);
      setLoading(false);
    }
    loadPlayers();
  }, []);

  return (
    <div className="flex flex-col gap-6">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Comparador de Jugadores</h1>
          <p className="text-muted-foreground">Compara las estadísticas y atributos de diferentes jugadores, lado a lado.</p>
        </div>
        {loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        ) : (
          <PlayerComparison players={players} />
        )}
    </div>
  );
}
