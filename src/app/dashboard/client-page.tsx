'use client';

import { Player } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Target, Users, TrendingUp, Trophy as TrophyIcon } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { SeasonSelector } from '@/components/season-selector';

const chartConfig = {
  value: {
    label: 'Jugadores',
    color: 'hsl(var(--primary))',
  },
};

// This function calculates the Team Compatibility Index (TCI)
const getTCIScore = (player: Player) => {
  const weights = {
    Pace: 0.1,
    Shooting: 0.25,
    Passing: 0.2,
    Dribbling: 0.15,
    Defending: 0.1,
    Physical: 0.2,
  };

  const attributeMap = new Map(player.attributes.map(attr => [attr.subject, attr.value]));
  
  let weightedSum = 0;
  for (const subject in weights) {
    const value = attributeMap.get(subject) || 60; // default to 60 if an attribute is missing
    weightedSum += value * weights[subject as keyof typeof weights];
  }
  
  // Bonus for tangible outputs
  const performanceBonus = (player.stats.goals * 0.5) + (player.stats.assists * 0.4);
  const finalScore = Math.min(99, Math.round(weightedSum + performanceBonus));

  return finalScore;
};

type PlayerWithTCI = Player & { tci: number };

interface DashboardClientProps {
  players: Player[];
  seasons: { season_id: number; season_name: string }[];
  selectedSeason: string | null;
}

export function DashboardClient({ players: initialPlayers, seasons, selectedSeason: initialSelectedSeason }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const selectedSeason = searchParams.get('season') || initialSelectedSeason;

  const handleSeasonChange = (seasonId: string) => {
    setLoading(true);
    const params = new URLSearchParams(window.location.search);
    params.set('season', seasonId);
    router.push(`?${params.toString()}`);
  };

  useEffect(() => {
    setLoading(false);
  }, [initialPlayers]);

  const playersWithTCI: PlayerWithTCI[] = useMemo(() => 
    initialPlayers.map(player => ({ ...player, tci: getTCIScore(player) }))
  , [initialPlayers]);
  
  const totalPlayers = playersWithTCI.length;

  const { topPlayers, averageTCI, highCompatibility, tciDistribution, playersByPosition } = useMemo(() => {
    if (playersWithTCI.length === 0) {
      return {
        topPlayers: [],
        averageTCI: 0,
        highCompatibility: 0,
        tciDistribution: [],
        playersByPosition: {},
      };
    }
    
    const sortedPlayers = [...playersWithTCI].sort((a, b) => b.tci - a.tci).slice(0, 10);
    const totalTCI = playersWithTCI.reduce((acc, player) => acc + player.tci, 0);
    const avgTCI = totalTCI / playersWithTCI.length;
    const highCompCount = playersWithTCI.filter(p => p.tci >= 80).length;

    const distribution = playersWithTCI.reduce((acc, player) => {
      if (player.tci >= 90) acc['90+']++;
      else if (player.tci >= 80) acc['80-89']++;
      else if (player.tci >= 70) acc['70-79']++;
      else if (player.tci >= 60) acc['60-69']++;
      else acc['<60']++;
      return acc;
    }, { '<60': 0, '60-69': 0, '70-79': 0, '80-89': 0, '90+': 0 });
    
    const tciDist = [
      { range: '<60', value: distribution['<60'] },
      { range: '60-69', value: distribution['60-69'] },
      { range: '70-79', value: distribution['70-79'] },
      { range: '80-89', value: distribution['80-89'] },
      { range: '90+', value: distribution['90+'] },
    ];

    const posCounts = initialPlayers.reduce((acc, player) => {
      if (player.position) {
        acc[player.position] = (acc[player.position] || 0) + 1;
      }
      return acc;
    }, {} as Record<string, number>);

    return {
      topPlayers: sortedPlayers,
      averageTCI: avgTCI,
      highCompatibility: highCompCount,
      tciDistribution: tciDist,
      playersByPosition: posCounts,
    };
  }, [playersWithTCI, initialPlayers]);

  const positionTranslations: Record<string, string> = {
    'Forward': 'Delantero',
    'Midfielder': 'Mediocampista',
    'Defender': 'Defensa',
    'Goalkeeper': 'Portero',
    'Winger': 'Extremo'
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Analítico</h1>
          <p className="text-muted-foreground">Sistema de análisis avanzado para scouting del Club América</p>
        </div>
        <SeasonSelector 
          seasons={seasons} 
          selectedSeason={selectedSeason} 
          onSeasonChange={handleSeasonChange}
        />
      </div>

      {initialPlayers.length === 0 && !loading ? (
        <Card>
          <CardHeader>
            <CardTitle>No hay datos de jugadores</CardTitle>
          </CardHeader>
          <CardContent>
            <p>No se encontraron jugadores para la temporada seleccionada.</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Asegúrate de haber ejecutado los scripts de carga de datos: 
              <code className="mx-1 rounded bg-muted p-1 text-xs">npm run db:fetch</code> y 
              <code className="ml-1 rounded bg-muted p-1 text-xs">npm run db:process-events</code>.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">TCI Promedio</CardTitle>
                <Target className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? <Skeleton className="h-10 w-24 mt-2" /> : <div className="text-4xl font-bold">{averageTCI.toFixed(1)}</div>}
                <p className="text-xs text-muted-foreground">Índice de Compatibilidad con el Equipo</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Jugadores Analizados</CardTitle>
                <Users className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? <Skeleton className="h-10 w-16 mt-2" /> : <div className="text-4xl font-bold">{totalPlayers}</div>}
                <p className="text-xs text-muted-foreground">
                    {seasons.find(s => s.season_id.toString() === selectedSeason)?.season_name || 'Sin datos'}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Potencial Alto (TCI)</CardTitle>
                <TrendingUp className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? <Skeleton className="h-10 w-12 mt-2" /> : <div className="text-4xl font-bold">{highCompatibility}</div>}
                <p className="text-xs text-muted-foreground">Jugadores con TCI ≥ 80</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Mejor Jugador (TCI)</CardTitle>
                <TrophyIcon className="h-5 w-5 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? <Skeleton className="h-10 w-full mt-2" /> : 
                <div className="text-2xl font-bold truncate">{topPlayers.length > 0 ? topPlayers[0].name : 'N/A'}</div>
                }
                <p className="text-xs text-muted-foreground">
                  {topPlayers.length > 0 ? `TCI: ${topPlayers[0].tci}` : 'No disponible'}
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Top 10 Jugadores por TCI</CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                    <div className="space-y-2">
                      {[...Array(10)].map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="w-[40px]">#</TableHead>
                          <TableHead>Jugador</TableHead>
                          <TableHead>Posición</TableHead>
                          <TableHead>Equipo</TableHead>
                          <TableHead className="text-right">TCI</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {topPlayers.map((player, index) => (
                          <TableRow key={player.id}>
                            <TableCell>{index + 1}</TableCell>
                            <TableCell className="font-medium">{player.name}</TableCell>
                            <TableCell>{positionTranslations[player.position || ''] || player.position}</TableCell>
                            <TableCell>{player.team}</TableCell>
                            <TableCell className="text-right">
                              <Badge className="bg-primary/20 text-primary hover:bg-primary/30 font-bold">
                                {player.tci}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
              </CardContent>
            </Card>
            <div className="flex flex-col gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Distribución de TCI</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? <Skeleton className="h-48 w-full" /> : (
                      <ChartContainer config={chartConfig} className="h-48 w-full">
                        <BarChart data={tciDistribution} margin={{ top: 20, right: 20, bottom: 5, left: -20}}>
                          <CartesianGrid vertical={false} strokeDasharray="3 3" />
                          <XAxis dataKey="range" tickLine={false} axisLine={false} tickMargin={8} />
                          <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                          <ChartTooltip content={<ChartTooltipContent />} />
                          <Bar dataKey="value" fill="var(--color-value)" radius={4} />
                        </BarChart>
                      </ChartContainer>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Jugadores por Posición</CardTitle>
                </CardHeader>
                <CardContent className="grid gap-4">
                  {loading ? (
                      <div className="space-y-4">
                        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-6 w-full" />)}
                      </div>
                    ) : (
                      Object.entries(playersByPosition)
                        .sort(([, a], [, b]) => b - a)
                        .map(([position, count]) => (
                          <div key={position}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>{positionTranslations[position] || position}</span>
                              <span>{count}</span>
                            </div>
                            <div className="h-2 w-full bg-muted rounded-full">
                              <div className="h-2 bg-primary rounded-full" style={{width: `${(count / totalPlayers) * 100}%`}}></div>
                            </div>
                          </div>
                        ))
                    )}
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
