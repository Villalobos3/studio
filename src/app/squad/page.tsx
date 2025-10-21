'use client';

import { PlayerCard } from "@/components/player-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Player } from "@/lib/types";
import { useEffect, useState } from "react";
import { getPlayers } from "../actions";
import { Card, CardContent } from "@/components/ui/card";

export default function SquadPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const players = await getPlayers();
      setPlayers(players);
      setLoading(false);
    }
    load();
  }, []);
  
  const positionTranslations: Record<string, string> = {
    'Forward': 'Delanteros',
    'Winger': 'Extremos',
    'Midfielder': 'Mediocampistas',
    'Defender': 'Defensas',
    'Goalkeeper': 'Porteros'
  }

  const groupedPlayers = players.reduce((acc, player) => {
    if (!player.position) return acc;
    
    let group: string = positionTranslations[player.position] || 'Otros';

    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(player);
    return acc;
  }, {} as Record<string, Player[]>);

  const positionOrder = [
    'Delanteros',
    'Extremos',
    'Mediocampistas',
    'Defensas',
    'Porteros',
    'Otros',
  ];

  return (
    <div className="flex flex-col gap-6">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Perfiles de Jugadores</h1>
          <p className="text-muted-foreground">Explora el perfil de cada jugador en la base de datos.</p>
        </div>

      {loading ? (
        positionOrder.map(group => (
           <div key={group}>
            <h2 className="mb-4 text-2xl font-bold tracking-tight">{group}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-96 w-full" />
              ))}
            </div>
          </div>
        ))
      ) : players.length > 0 ? (
        <div className="grid gap-8">
          {positionOrder.map(group => (
            groupedPlayers[group] && (
              <div key={group}>
                <h2 className="mb-4 text-2xl font-bold tracking-tight">{group}</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {groupedPlayers[group].map(player => (
                    <PlayerCard key={player.id} player={player} />
                  ))}
                </div>
              </div>
            )
          ))}
        </div>
      ) : (
         <Card>
          <CardContent className="pt-6">
             <p className="text-center text-muted-foreground">
                No se encontraron jugadores. Por favor, asegúrate de haber ejecutado los scripts de carga de datos:
                <br />
                <code className="mx-1 mt-2 inline-block rounded bg-muted p-1 text-xs">npm run db:fetch</code>
                <br />
                <code className="mx-1 mt-2 inline-block rounded bg-muted p-1 text-xs">npm run db:process-events</code>
              </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
