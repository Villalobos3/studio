import { getPlayersBySeason, getSeasons } from '../actions';
import { DashboardClient } from './client-page';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { season?: string };
}) {
  const seasons = await getSeasons();
  const selectedSeasonId =
    searchParams.season || seasons[0]?.season_id.toString();

  const players = await getPlayersBySeason(Number(selectedSeasonId));

  return (
    <DashboardClient
      players={players}
      seasons={seasons}
      selectedSeason={selectedSeasonId}
    />
  );
}
