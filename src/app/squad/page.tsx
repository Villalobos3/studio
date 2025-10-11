import { PlayerCard } from "@/components/player-card";
import { getPlayers } from "@/lib/statsbomb";
import { Player } from "@/lib/types";

export default async function SquadPage() {
  const players = await getPlayers();
  
  const positions: Player['position'][] = ['GK', 'LB', 'CB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];
  const groupedPlayers = players.reduce((acc, player) => {
    if (!player.position) return acc;
    const position = player.position;
    if (!acc[position]) {
      acc[position] = [];
    }
    acc[position].push(player);
    return acc;
  }, {} as Record<string, Player[]>);

  return (
    <div className="flex flex-col gap-6">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Perfiles de Jugadores</h1>
          <p className="text-muted-foreground">Explora el perfil de cada jugador en la base de datos.</p>
        </div>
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
    </div>
  );
}
