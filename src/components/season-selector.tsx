"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Trophy } from "lucide-react";

interface SeasonSelectorProps {
  seasons: { season_id: number; season_name: string }[];
  selectedSeason: string | null;
  onSeasonChange: (seasonId: string) => void;
}

export function SeasonSelector({
  seasons,
  selectedSeason,
  onSeasonChange,
}: SeasonSelectorProps) {
  if (seasons.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <Trophy className="h-5 w-5 text-primary" />
      <Select
        value={selectedSeason ?? ""}
        onValueChange={onSeasonChange}
      >
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Seleccionar temporada..." />
        </SelectTrigger>
        <SelectContent>
          {seasons.map((season) => (
            <SelectItem
              key={season.season_id}
              value={season.season_id.toString()}
            >
              {season.season_name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
