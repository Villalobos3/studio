import { PlayerComparison } from '@/components/player-comparison';
import { getPlayers } from '@/lib/statsbomb';

export default async function ComparadorPage() {
  const players = await getPlayers();

  return (
    <div className="flex flex-col gap-6">
       <div>
          <h1 className="text-3xl font-bold tracking-tight">Comparador de Jugadores</h1>
          <p className="text-muted-foreground">Compara las estadísticas y atributos de diferentes jugadores, lado a lado.</p>
        </div>
      <PlayerComparison players={players} />
    </div>
  );
}
