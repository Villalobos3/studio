'use client';

import { useState, useEffect } from 'react';
import { getPlayers } from '@/lib/statsbomb';
import { Player } from '@/lib/types';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlayerCard } from '@/components/player-card';

const formation = {
  '4-3-3': [
    { position: 'ST' },
    { position: 'LW' },
    { position: 'RW' },
    { position: 'CM' },
    { position: 'CAM' },
    { position: 'CDM' },
    { position: 'LB' },
    { position: 'CB-L' },
    { position: 'CB-R' },
    { position: 'RB' },
    { position: 'GK' },
  ],
};

type Position =
  | 'GK'
  | 'LB'
  | 'CB'
  | 'RB'
  | 'CDM'
  | 'CM'
  | 'CAM'
  | 'LW'
  | 'RW'
  | 'ST';

export default function TacticalBoardPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [selectedPlayers, setSelectedPlayers] = useState<
    Record<string, Player | null>
  >({});
  const [activePlayer, setActivePlayer] = useState<Player | null>(null);

  useEffect(() => {
    async function loadData() {
      const allPlayers = await getPlayers();
      setPlayers(allPlayers);
    }
    loadData();
  }, []);

  const handleSelectPlayer = (playerId: string, position: string) => {
    const player = players.find((p) => p.id.toString() === playerId) || null;
    setSelectedPlayers((prev) => ({
      ...prev,
      [position]: player,
    }));
    setActivePlayer(player);
  };

  const getPositionAbbreviation = (position: string): Position => {
    if (position.includes('-')) {
      return position.split('-')[0] as Position;
    }
    return position as Position;
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Tablero Táctico</h1>
        <p className="text-muted-foreground">
          Construye tu alineación y analiza el impacto de cada jugador.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Configurar Alineación</CardTitle>
            <CardDescription>Formación 4-3-3</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4">
            {formation['4-3-3'].map(({ position }) => (
              <div key={position} className="grid gap-1">
                <label className="text-xs font-medium">{position}</label>
                <Select
                  onValueChange={(playerId) => handleSelectPlayer(playerId, position)}
                >
                  <SelectTrigger className="h-9">
                    <SelectValue placeholder="Seleccionar Jugador" />
                  </SelectTrigger>
                  <SelectContent>
                    {players
                      .filter(
                        (p) =>
                          p.position === getPositionAbbreviation(position)
                      )
                      .map((p) => (
                        <SelectItem key={p.id} value={p.id.toString()}>
                          {p.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="lg:col-span-2">
            <Card className="sticky top-6">
                <CardHeader>
                    <CardTitle>Análisis de Jugador</CardTitle>
                    <CardDescription>
                        {activePlayer ? `Mostrando detalles de ${activePlayer.name}` : "Selecciona un jugador para ver sus detalles y analizarlo."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {activePlayer ? (
                        <PlayerCard player={activePlayer} analyzable />
                    ) : (
                        <div className="flex h-[400px] items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30">
                            <p className="text-sm text-muted-foreground">No hay jugador seleccionado</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
