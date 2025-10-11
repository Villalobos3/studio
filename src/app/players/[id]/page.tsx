import { getPlayerById } from '@/lib/statsbomb';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { PlayerRadarChart } from '@/components/charts/player-radar-chart';
import { ArrowRight } from 'lucide-react';

export default async function PlayerProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const player = await getPlayerById(Number(params.id));

  if (!player) {
    notFound();
  }

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-col items-start gap-4 md:flex-row">
          <Image
            src={player.imageUrl}
            alt={player.name}
            width={120}
            height={120}
            className="aspect-square rounded-full border-4 object-cover"
            data-ai-hint={player.imageHint}
          />
          <div className="flex-1">
            <CardTitle className="font-headline text-3xl">{player.name}</CardTitle>
            <CardDescription className="text-lg">
              {player.position} | {player.age} yrs | {player.nationality} |{' '}
              {player.team}
            </CardDescription>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Season Heatmap</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[3/2] w-full rounded-lg bg-green-900/20 p-4">
               <Image src="/images/heatmap.svg" fill alt="Season Heatmap" className="object-contain"/>
               <div className="absolute top-4 right-4 flex items-center gap-2 text-sm text-foreground/80">
                  <span>Attacking Direction</span>
                  <ArrowRight className="h-4 w-4" />
               </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Key Attributes</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="h-64 w-full lg:h-80">
                <PlayerRadarChart attributes={player.attributes} />
            </div>
          </CardContent>
        </Card>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Player Statistics - {player.stats.season}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            <StatCategory title="Matches">
                <StatItem label="Appearances" value={player.stats.matchesPlayed} />
                <StatItem label="Minutes per game" value={player.stats.minutesPerGame ? `${player.stats.minutesPerGame}'` : 'N/A'} />
                <StatItem label="Team of the week" value={player.stats.teamOfTheWeek ?? 'N/A'} />
            </StatCategory>
             <StatCategory title="Attacking">
                <StatItem label="Goals" value={player.stats.goals} />
                <StatItem label="Shots per game" value={player.stats.shotsPerGame} />
                <StatItem label="Scoring frequency" value={player.stats.goals > 0 && player.stats.minutesPerGame ? `${Math.round(player.stats.matchesPlayed * player.stats.minutesPerGame / player.stats.goals)}'` : 'N/A'} />
            </StatCategory>
             <StatCategory title="Passing">
                <StatItem label="Assists" value={player.stats.assists} />
                <StatItem label="Pass success rate" value={`${player.stats.passSuccessRate}%`} />
                <StatItem label="Touches" value={player.stats.touches ?? 'N/A'} />
                <StatItem label="Big chances created" value={player.stats.bigChancesCreated ?? 'N/A'} />
                <StatItem label="Key passes" value={player.stats.keyPasses ?? 'N/A'} />
            </StatCategory>
             <StatCategory title="Defending">
                <StatItem label="Tackles" value={player.stats.tacklesPerGame} />
                <StatItem label="Interceptions" value={player.stats.interceptions ?? 'N/A'} />
                <StatItem label="Clearances" value={player.stats.clearances ?? 'N/A'} />
            </StatCategory>
        </CardContent>
      </Card>

    </div>
  );
}


function StatCategory({title, children}: {title: string, children: React.ReactNode}) {
    return (
        <div className="grid gap-3">
            <h4 className="text-md font-semibold text-muted-foreground">{title}</h4>
            <Separator />
            <div className="grid gap-3 text-sm">
                {children}
            </div>
        </div>
    )
}


function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}
