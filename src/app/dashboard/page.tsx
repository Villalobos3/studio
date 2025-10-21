import { getPlayersBySeason, getSeasons, getTCIScore } from '../actions';
import { getStatsbombCompetitions } from '../statsbomb-actions';
import { DashboardClient } from './client-page';
import { Card, CardContent } from '@/components/ui/card';
import type { Player } from '@/lib/types';

type PlayerWithTCI = Player & { tci: number };

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { season?: string };
}) {
  const seasons = await getSeasons();
  const statsbombCompetitions = await getStatsbombCompetitions();
  
  if (seasons.length === 0) {
      return (
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Dashboard Analítico</h1>
            <p className="text-muted-foreground">Sistema de análisis avanzado para scouting del Club América</p>
          </div>
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                No se encontraron datos. La base de datos parece estar vacía.
                <br />
                Por favor, ejecuta los siguientes comandos en tu terminal para poblar la base de datos:
                <br />
                <code className="mx-1 mt-2 inline-block rounded bg-muted p-1 text-xs">npm run db:fetch</code>
                <br />
                <code className="mx-1 mt-2 inline-block rounded bg-muted p-1 text-xs">npm run db:process-events</code>
              </p>
            </CardContent>
          </Card>
        </div>
      );
  }

  const selectedSeasonId =
    searchParams.season || seasons[0]?.season_id.toString();

  const players = await getPlayersBySeason(Number(selectedSeasonId));

  const playersWithTCI: PlayerWithTCI[] = await Promise.all(
    players.map(async (player) => ({
      ...player,
      tci: await getTCIScore(player),
    }))
  );

  return (
    <DashboardClient
      players={playersWithTCI}
      seasons={seasons}
      selectedSeason={selectedSeasonId}
      // @ts-ignore
      statsbombCompetitions={statsbombCompetitions}
    />
  );
}