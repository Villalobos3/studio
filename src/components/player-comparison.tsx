"use client";

import type { Player } from "@/lib/types";
import { useState } from "react";
import { PlayerCard } from "@/components/player-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PlayerComparisonProps {
  players: Player[];
}

type Position = "LW" | "ST" | "RW";

export function PlayerComparison({ players }: PlayerComparisonProps) {
  const [selectedLw, setSelectedLw] = useState<Player | null>(null);
  const [selectedSt, setSelectedSt] = useState<Player | null>(null);
  const [selectedRw, setSelectedRw] = useState<Player | null>(() => players.find(p => p.id === 6) || null);

  const handleSelect = (playerId: string, position: Position) => {
    const player = players.find((p) => p.id.toString() === playerId) || null;
    if (position === "LW") setSelectedLw(player);
    if (position === "ST") setSelectedSt(player);
    if (position === "RW") setSelectedRw(player);
  };
  
  const positionSlots: { position: Position; selectedPlayer: Player | null; handler: (id: string) => void; defaultValue: Player | undefined }[] = [
    { position: 'LW', selectedPlayer: selectedLw, handler: (id) => handleSelect(id, 'LW'), defaultValue: undefined },
    { position: 'ST', selectedPlayer: selectedSt, handler: (id) => handleSelect(id, 'ST'), defaultValue: undefined },
    { position: 'RW', selectedPlayer: selectedRw, handler: (id) => handleSelect(id, 'RW'), defaultValue: players.find(p => p.id === 6) },
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {positionSlots.map(({ position, selectedPlayer, handler, defaultValue }) => (
        <div key={position} className="flex flex-col gap-6">
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Compare: {position}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Select onValueChange={handler} defaultValue={defaultValue?.id.toString()}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder={`Choose a player`} />
                </SelectTrigger>
                <SelectContent>
                  {players
                    .filter((p) => p.position === position)
                    .map((player) => (
                      <SelectItem key={player.id} value={player.id.toString()}>
                        {player.name}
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
                <p className="text-sm text-muted-foreground">Select a player to see details</p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
