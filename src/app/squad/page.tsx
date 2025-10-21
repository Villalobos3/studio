import { PlayerCard } from "@/components/player-card";
import { getPlayers } from "@/lib/statsbomb";
import { Player } from "@/lib/types";

export default async function SquadPage() {
  const players = await getPlayers();
  
  const positionTranslations: Record<string, string> = {
    'ST': 'Delanteros',
    'LW': 'Extremos',
    'RW': 'Extremos',
    'CAM': 'Mediocampistas Ofensivos',
    'CM': 'Mediocampistas Centrales',
    'CDM': 'Mediocampistas Defensivos',
    'LB': 'Laterales',
    'RB': 'Laterales',
    'CB': 'Defensas Centrales',
    'GK': 'Porteros'
  }

  const groupedPlayers = players.reduce((acc, player) => {
    if (!player.position) return acc;
    
    // Group LW/RW and LB/RB together
    let group: string = player.position;
    if (player.position === 'LW' || player.position === 'RW') group = 'Extremos';
    else if (player.position === 'LB' || player.position === 'RB') group = 'Laterales';
    else group = positionTranslations[player.position] || 'Otros';

    if (!acc[group]) {
      acc[group] = [];
    }
    acc[group].push(player);
    return acc;
  }, {} as Record<string, Player[]>);

  const positionOrder = [
    'Delanteros',
    'Extremos',
    'Mediocampistas Ofensivos',
    'Mediocampistas Centrales',
    'Mediocampistas Defensivos',
    'Laterales',
    'Defensas Centrales',
    'Porteros',
    'Otros',
  ];

  return (
    <div className="flex flex-col gap-6">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Perfiles de Jugadores</h1>
          <p className="text-muted-foreground">Explora el perfil de cada jugador en la base de datos.</p>셔
        </div>
      <div className="grid gap-8">
        {positionOrder.map(group => (
          groupedPlayers[group] && (
            <div key={group}>
              <h2 className="mb-4 text-2xl font-bold tracking-tight">{group}</h2>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {groupedPlayers[group].map(player => (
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
