"use client";

import type { Player } from "@/lib/types";
import { useState } from "react";
import { PlayerCard } from "@/components/player-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PlayerComparisonProps {
  players: Player[];
}

export function PlayerComparison({ players }: PlayerComparisonProps) {
  const [selectedPlayer1, setSelectedPlayer1] = useState<Player | null>(null);
  const [selectedPlayer2, setSelectedPlayer2] = useState<Player | null>(null);
  const [selectedPlayer3, setSelectedPlayer3] = useState<Player | null>(null);

  const handleSelect = (playerId: string, slot: number) => {
    const player = players.find((p) => p.id.toString() === playerId) || null;
    if (slot === 1) setSelectedPlayer1(player);
    if (slot === 2) setSelectedPlayer2(player);
    if (slot === 3) setSelectedPlayer3(player);
  };
  
  const comparisonSlots = [
    { slot: 1, selectedPlayer: selectedPlayer1, handler: (id: string) => handleSelect(id, 1) },
    { slot: 2, selectedPlayer: selectedPlayer2, handler: (id: string) => handleSelect(id, 2) },
    { slot: 3, selectedPlayer: selectedPlayer3, handler: (id: string) => handleSelect(id, 3) },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
  );
}
