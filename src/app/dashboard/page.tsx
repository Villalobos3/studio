import { PlayerComparison } from '@/components/player-comparison';
import { getPlayers } from '@/lib/statsbomb';

export default async function Dashboard() {
  const players = await getPlayers();

  return (
     <PlayerComparison players={players} />
  );
}
