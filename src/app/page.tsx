import { Header } from '@/components/layout/header';
import { PlayerComparison } from '@/components/player-comparison';
import { getPlayers } from '@/lib/statsbomb';

export default async function Home() {
  const players = await getPlayers();

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <PlayerComparison players={players} />
      </main>
    </div>
  );
}
