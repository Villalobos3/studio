import { PlayerCard } from "@/components/player-card";
import { getPlayers } from "@/lib/statsbomb";
import { Player } from "@/lib/types";

export default async function SquadPage() {
  const players = await getPlayers();
  
  const positions: Player['position'][] = ['GK', 'LB', 'CB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];
  const groupedPlayers = players.reduce((acc, player) => {
    const position = player.position;
    if (!acc[position]) {
      acc[position] = [];
    }
    acc[position].push(player);
    return acc;
  }, {} as Record<Player['position'], Player[]>);

  return (
    <div className="grid gap-8">
      {positions.map(position => (
        groupedPlayers[position] && (
          <div key={position}>
            <h2 className="mb-4 text-2xl font-bold tracking-tight">{position}</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {groupedPlayers[position].map(player => (
                <PlayerCard key={player.id} player={player} />
              ))}
            </div>
          </div>
        )
      ))}
    </div>
  );
}
