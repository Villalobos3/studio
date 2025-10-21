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
import Image from 'next/image';

const formation = {
  '4-3-3': [
    { position: 'ST', top: '10%', left: '45%' },
    { position: 'LW', top: '20%', left: '15%' },
    { position: 'RW', top: '20%', left: '75%' },
    { position: 'CAM', top: '40%', left: '60%' },
    { position: 'CM', top: '40%', left: '30%' },
    { position: 'CDM', top: '55%', left: '45%' },
    { position: 'LB', top: '75%', left: '5%' },
    { position: 'CB-L', top: '75%', left: '35%' },
    { position: 'CB-R', top: '75%', left: '55%' },
    { position: 'RB', top: '75%', left: '85%' },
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
  
  const getPlayerForPosition = (position: string) => {
    return selectedPlayers[position];
  }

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

        <Card className="lg:col-span-2">
           <CardHeader>
            <CardTitle>Alineación en Campo</CardTitle>
            <CardDescription>Visualización de la formación 4-3-3.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[4/3] w-full rounded-lg bg-green-900/40 p-4">
                <Image
                    src="/images/soccer-field.svg"
                    fill
                    alt="Campo de fútbol"
                    className="object-cover opacity-30"
                />
                <div className="relative h-full w-full">
                    {formation['4-3-3'].map(({ position, top, left }) => {
                        const player = getPlayerForPosition(position);
                        return (
                            <div
                                key={position}
                                className="absolute -translate-x-1/2 -translate-y-1/2"
                                style={{ top, left }}
                            >
                                <div className="flex flex-col items-center gap-1 w-24">
                                  {player ? (
                                     <Image
                                        src={player.imageUrl}
                                        alt={player.name}
                                        width={40}
                                        height={40}
                                        className="rounded-full border-2 border-primary bg-background"
                                     />
                                  ) : (
                                    <div className="h-10 w-10 rounded-full bg-muted border-2 border-dashed flex items-center justify-center text-xs text-muted-foreground">
                                        {getPositionAbbreviation(position)}
                                    </div>
                                  )}
                                  <span className="truncate text-center text-[10px] font-semibold text-white bg-black/50 px-2 py-0.5 rounded">
                                    {player ? player.name.split(' ').pop() : position}
                                  </span>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
