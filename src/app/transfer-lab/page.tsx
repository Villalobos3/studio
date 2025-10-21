'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  BrainCircuit,
} from 'lucide-react';
import { Player, TeamFitAnalyzerOutput } from '@/lib/types';
import { useEffect, useState, useMemo } from 'react';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { analyzePlayerFit, getPlayers } from '../actions';
import { Skeleton } from '@/components/ui/skeleton';
import Image from 'next/image';

const performanceChartConfig = {
  actual: {
    label: 'Actual',
    color: 'hsl(var(--secondary))',
  },
  proyectado: {
    label: 'Proyectado',
    color: 'hsl(var(--primary))',
  },
};

export default function TransferLabPage() {
  const [players, setPlayers] = useState<Player[]>([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [analysis, setAnalysis] = useState<TeamFitAnalyzerOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchPlayers() {
      setLoading(true);
      const allPlayers = await getPlayers();
      setPlayers(allPlayers);
      setLoading(false);
    }
    fetchPlayers();
  }, []);

  const handleSelectPlayer = async (playerId: string) => {
    const player = players.find((p) => p.id.toString() === playerId) || null;
    setSelectedPlayer(player);
    if (player) {
      setIsSimulating(true);
      setAnalysis(null);
      const result = await analyzePlayerFit(player);
      setAnalysis(result);
      setIsSimulating(false);
    } else {
      setAnalysis(null);
    }
  };

  const performanceChartData = useMemo(() => {
    const baseData = [
      { metric: 'Goles Esperados', actual: 2.1, proyectado: 2.1 },
      { metric: 'Posesión', actual: 62, proyectado: 62 },
      { metric: 'Presión Alta', actual: 78, proyectado: 78 },
      { metric: 'Solidez Defensiva', actual: 85, proyectado: 85 },
    ];

    if (!selectedPlayer) return baseData;

    return baseData.map(item => {
      let projected = item.actual;
      const shootingAttr = selectedPlayer.attributes.find(a => a.subject === 'Shooting')?.value || 70;
      const passingAttr = selectedPlayer.attributes.find(a => a.subject === 'Passing')?.value || 70;
      const defendingAttr = selectedPlayer.attributes.find(a => a.subject === 'Defending')?.value || 70;
      const physicalAttr = selectedPlayer.attributes.find(a => a.subject === 'Physical')?.value || 70;

      switch(item.metric) {
        case 'Goles Esperados':
          projected += (shootingAttr - 75) / 50;
          break;
        case 'Posesión':
          projected += (passingAttr - 75) / 20;
          break;
        case 'Presión Alta':
          projected += (physicalAttr - 75) / 15;
          break;
        case 'Solidez Defensiva':
          projected -= (defendingAttr - 75) / 25; // Less defending might decrease solidity if they're not a defender
          break;
      }
      return { ...item, proyectado: parseFloat(Math.max(0, projected).toFixed(1)) };
    });
  }, [selectedPlayer]);


  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          Laboratorio de Fichajes
        </h1>
        <p className="text-muted-foreground">
          Simula y analiza el impacto de posibles transferencias.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Simulador de Traspasos</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <label className="text-sm font-medium">Analizar Jugador</label>
               <Select onValueChange={handleSelectPlayer} disabled={loading}>
                <SelectTrigger>
                  <SelectValue placeholder={loading ? "Cargando jugadores..." : "Busca en la base de datos..."} />
                </SelectTrigger>
                <SelectContent>
                  {players.map((p) => (
                    <SelectItem key={`buy-${p.id}`} value={p.id.toString()}>
                      {p.name} ({p.position})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BrainCircuit className="text-primary" />
              Análisis de Compatibilidad
            </CardTitle>
            <CardDescription>
              {selectedPlayer ? `Análisis para ${selectedPlayer.name}`: "Selecciona un jugador para analizar"}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 text-sm">
            {isSimulating && (
              <>
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-4 w-1/3" />
                <Skeleton className="h-12 w-full" />
              </>
            )}
            {!isSimulating && analysis && (
              <>
                <div>
                  <h4 className="font-semibold text-primary">Análisis de Ajuste</h4>
                  <p className="text-muted-foreground">{analysis.fitAnalysis}</p>
                </div>
                 <div>
                  <h4 className="font-semibold text-primary">Fortalezas Clave</h4>
                  <p className="text-muted-foreground">{analysis.keyStrengths}</p>
                </div>
                 <div>
                  <h4 className="font-semibold text-primary">Áreas de Mejora</h4>
                  <p className="text-muted-foreground">{analysis.areasForImprovement}</p>
                </div>
              </>
            )}
             {!isSimulating && !analysis && (
                <div className="flex items-center justify-center h-40 text-center text-muted-foreground">
                    <p>Los resultados del análisis de la IA aparecerán aquí.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Proyección de Rendimiento del Equipo</CardTitle>
            <CardDescription>
              Impacto estimado en las métricas clave del equipo.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={performanceChartConfig}
              className="h-64 w-full"
            >
              <BarChart
                data={performanceChartData}
                layout="vertical"
                margin={{ left: 20, right: 20 }}
              >
                <CartesianGrid horizontal={false} />
                <YAxis
                  dataKey="metric"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={120}
                  tick={{fontSize: 12}}
                />
                <XAxis type="number" hide />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="actual"
                  name="Actual"
                  fill="var(--color-actual)"
                  radius={4}
                  barSize={16}
                />
                <Bar
                  dataKey="proyectado"
                  name="Proyectado"
                  fill="var(--color-proyectado)"
                  radius={4}
                  barSize={16}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Análisis Táctico</CardTitle>
            <CardDescription>Alineación proyectada (ejemplo)</CardDescription>
          </CardHeader>
           <CardContent>
            <div className="relative aspect-[4/3] w-full rounded-lg bg-green-900/40 p-4">
                <Image
                    src="/images/soccer-field.svg"
                    fill
                    alt="Campo de fútbol"
                    className="object-cover opacity-30"
                />
                <div className="relative h-full w-full">
                    {/* Simplified 4-3-3 formation */}
                    <div className="absolute top-[10%] left-1/2 -translate-x-1/2"><div className="rounded-full bg-primary/80 px-2 py-1 text-xs leading-none text-black font-semibold">ST</div></div>
                    <div className="absolute top-[20%] left-[20%] -translate-x-1/2"><div className="rounded-full bg-primary/80 px-2 py-1 text-xs leading-none text-black font-semibold">LW</div></div>
                    <div className="absolute top-[20%] right-[20%] translate-x-1/2"><div className="rounded-full bg-primary/80 px-2 py-1 text-xs leading-none text-black font-semibold">RW</div></div>

                    <div className="absolute top-[45%] left-[30%] -translate-x-1/2"><div className="rounded-full bg-secondary px-2 py-1 text-xs leading-none text-white">CM</div></div>
                    <div className="absolute top-[45%] right-[30%] translate-x-1/2"><div className="rounded-full bg-secondary px-2 py-1 text-xs leading-none text-white">CM</div></div>
                    
                    <div className="absolute top-[60%] left-1/2 -translate-x-1/2"><div className="rounded-full bg-secondary px-2 py-1 text-xs leading-none text-white">CDM</div></div>

                    <div className="absolute top-[80%] left-[10%] -translate-x-1/2"><div className="rounded-full bg-card-foreground/50 px-2 py-1 text-xs leading-none text-white">LB</div></div>
                    <div className="absolute top-[80%] left-[40%] -translate-x-1/2"><div className="rounded-full bg-card-foreground/50 px-2 py-1 text-xs leading-none text-white">CB</div></div>
                     <div className="absolute top-[80%] right-[40%] translate-x-1/2"><div className="rounded-full bg-card-foreground/50 px-2 py-1 text-xs leading-none text-white">CB</div></div>
                    <div className="absolute top-[80%] right-[10%] translate-x-1/2"><div className="rounded-full bg-card-foreground/50 px-2 py-1 text-xs leading-none text-white">RB</div></div>

                    <div className="absolute top-[90%] left-1/2 -translate-x-1/2"><div className="rounded-full bg-card-foreground/30 px-2 py-1 text-xs leading-none text-white">GK</div></div>
                </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
