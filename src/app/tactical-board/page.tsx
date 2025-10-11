'use client';

import { useState, useEffect } from 'react';
import { getPlayers } from '@/lib/statsbomb';
import { Player } from '@/lib/types';
import Image from 'next/image';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlayerCard } from '@/components/player-card';

const formation = {
  '4-3-3': [
    { position: 'ST', top: '10%', left: '45%' },
    { position: 'LW', top: '25%', left: '15%' },
    { position: 'RW', top: '25%', left: '75%' },
    { position: 'CM', top: '45%', left: '30%' },
    { position: 'CAM', top: '45%', left: '60%' },
    { position: 'CDM', top: '60%', left: '45%' },
    { position: 'LB', top: '75%', left: '10%' },
    { position: 'CB-L', top: '80%', left: '35%' },
    { position: 'CB-R', top: '80%', left: '55%' },
    { position: 'RB', top: '75%', left: '80%' },
    { position: 'GK', top: '90%', left: '45%' },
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
          Visualiza tu alineación y analiza el impacto de cada jugador.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-4">
              <div className="relative aspect-[7/5] w-full">
                <Image
                  src="/images/soccer-field.svg"
                  alt="Soccer Field"
                  layout="fill"
                  objectFit="contain"
                />
                <div className="absolute inset-0">
                  {formation['4-3-3'].map(({ position, top, left }) => (
                    <div
                      key={position}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2"
                      style={{ top, left }}
                      onClick={() => setActivePlayer(selectedPlayers[position] ?? null)}
                    >
                      <div className="flex flex-col items-center gap-1 cursor-pointer">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-primary bg-background/80 shadow-lg">
                          {selectedPlayers[position] ? (
                            <Image
                              src={selectedPlayers[position]!.imageUrl}
                              alt={selectedPlayers[position]!.name}
                              width={48}
                              height={48}
                              className="rounded-full"
                            />
                          ) : (
                            <span className="text-xs font-bold text-primary">
                              {position}
                            </span>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-white bg-black/50 px-1 rounded">
                          {selectedPlayers[position]?.name.split(' ').pop() ?? 'Vacante'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Configurar Alineación</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              {formation['4-3-3'].map(({ position }) => (
                <div key={position} className="grid gap-1">
                  <label className="text-xs font-medium">{position}</label>
                  <Select
                    onValueChange={(playerId) => handleSelectPlayer(playerId, position)}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="Seleccionar" />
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
           {activePlayer && (
            <div className="min-h-[400px]">
               <PlayerCard player={activePlayer} analyzable />
            </div>
           )}
        </div>
      </div>
    </div>
  );
}
