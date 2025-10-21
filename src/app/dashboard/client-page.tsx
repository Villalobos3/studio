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
import Link from 'next/link';

const chartConfig = {
  value: {
    label: 'Jugadores',
    color: 'hsl(var(--primary))',
  },
};

type PlayerWithTCI = Player & { tci: number };

interface Competition {
  competition_id: number;
  season_id: number;
  country_name: string;
  competition_name: string;
  competition_gender: string;
  season_name: string;
  match_updated: string;
  match_available: string;
}

interface DashboardClientProps {
  players: PlayerWithTCI[];
  seasons: { season_id: number; season_name: string }[];
  selectedSeason: string | null;
  statsbombCompetitions: Competition[];
}

export function DashboardClient({ players: playersWithTCI, seasons, selectedSeason: initialSelectedSeason, statsbombCompetitions }: DashboardClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);

  const selectedSeason = searchParams.get('season') || initialSelectedSeason;

  const handleSeasonChange = (seasonId: string) => {
    setLoading(true);
    router.push(`/dashboard?season=${seasonId}`);
  };

  useEffect(() => {
    // This effect runs when the parent Server Component refetches data
    // and passes new `initialPlayers`, effectively stopping the loading spinner.
    setLoading(false);
  }, [playersWithTCI]);
  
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

    const posCounts = playersWithTCI.reduce((acc, player) => {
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
  }, [playersWithTCI]);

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

      {playersWithTCI.length === 0 && !loading ? (
        <Card>
          <CardHeader>
            <CardTitle>No hay datos de jugadores</CardTitle>
          </CardHeader>
          <CardContent>
            <p>No se encontraron jugadores para la temporada seleccionada.</p>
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

          <Card>
            <CardHeader>
              <CardTitle>Competiciones de StatsBomb</CardTitle>
              <CardDescription>
                Estas son las competiciones a las que tienes acceso a través de la API de StatsBomb.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {statsbombCompetitions && statsbombCompetitions.length > 0 ? (
                <ul>
                  {statsbombCompetitions.map((comp) => (
                    <li key={`${comp.competition_id}-${comp.season_id}`}>
                      {comp.competition_name} - {comp.season_name}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No se encontraron competiciones de StatsBomb.</p>
              )}
            </CardContent>
          </Card>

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
                            <TableCell className="font-medium">
                               <Link href={`/players/${player.id}`} className="hover:underline">
                                {player.name}
                               </Link>
                            </TableCell>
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