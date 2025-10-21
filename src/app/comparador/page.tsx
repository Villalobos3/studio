'use client';
import { PlayerCard } from '@/components/player-card';
import { Player } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { getPlayers } from '../actions';

export default function ComparadorPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPlayer1, setSelectedPlayer1] = useState<Player | null>(null);
  const [selectedPlayer2, setSelectedPlayer2] = useState<Player | null>(null);

  useEffect(() => {
    async function loadPlayers() {
      setLoading(true);
      const allPlayers = await getPlayers();
      setPlayers(allPlayers);
      setLoading(false);
    }
    loadPlayers();
  }, []);

  const handleSelect = (playerId: string, slot: number) => {
    const player = players.find((p) => p.id.toString() === playerId) || null;
    if (slot === 1) setSelectedPlayer1(player);
    if (slot === 2) setSelectedPlayer2(player);
  };
  
  const comparisonSlots = [
    { slot: 1, selectedPlayer: selectedPlayer1, handler: (id: string) => handleSelect(id, 1) },
    { slot: 2, selectedPlayer: selectedPlayer2, handler: (id: string) => handleSelect(id, 2) },
  ];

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
        <div className="grid gap-6 md:grid-cols-2">
          {comparisonSlots.map(({ slot, selectedPlayer, handler }) => (
            <div key={slot} className="flex flex-col gap-6">
              <Card className="shadow-md">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-lg">
                    <span>Jugador {slot}</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <Select onValueChange={handler}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona un jugador..." />
                    </SelectTrigger>
                    <SelectContent>
                      {players
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((player) => (
                          <SelectItem key={player.id} value={player.id.toString()}>
                            {player.name} ({player.position})
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <div className="min-h-[400px]">
                {selectedPlayer ? (
                  <PlayerCard player={selectedPlayer} analyzable={true} />
                ) : (
                  <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30">
                    <p className="text-sm text-muted-foreground">Selecciona un jugador para ver detalles</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
