'use client';

import { Button } from '@/components/ui/button';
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
  ArrowRight,
  FlaskConical,
  Loader2,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Image from 'next/image';
import { Player } from '@/lib/types';
import { useEffect, useState } from 'react';
import { getPlayers } from '@/lib/statsbomb';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';

const performanceChartData = [
  { metric: 'Goles Esperados', actual: 2.1, proyectado: 2.5 },
  { metric: 'Posesión', actual: 62, proyectado: 65 },
  { metric: 'Presión Alta', actual: 78, proyectado: 85 },
  { metric: 'Solidez Defensiva', actual: 85, proyectado: 82 },
];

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

  useEffect(() => {
    async function fetchPlayers() {
      const allPlayers = await getPlayers();
      setPlayers(allPlayers);
    }
    fetchPlayers();
  }, []);

  const handleSimulate = () => {
    setIsSimulating(true);
    setTimeout(() => {
      setIsSimulating(false);
    }, 1500);
  };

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
              <label className="text-sm font-medium">Vender Jugador</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Selecciona un jugador" />
                </SelectTrigger>
                <SelectContent>
                  {players.map((p) => (
                    <SelectItem key={`sell-${p.id}`} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <label className="text-sm font-medium">Comprar Jugador</label>
               <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Busca en la base de datos..." />
                </SelectTrigger>
                <SelectContent>
                  {players.map((p) => (
                    <SelectItem key={`buy-${p.id}`} value={p.id.toString()}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSimulate} disabled={isSimulating}>
              {isSimulating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FlaskConical className="mr-2 h-4 w-4" />
              )}
              Simular Impacto
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-primary" />
              Análisis de Compatibilidad (IA)
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 text-sm">
            <div className="flex justify-between">
              <span className="font-semibold">Adaptabilidad Táctica:</span>
              <span className="flex items-center gap-1 font-bold text-green-400">
                <TrendingUp className="h-4 w-4" /> 92%
              </span>
            </div>
            <p className="text-muted-foreground">
              El jugador se adapta excelentemente a la presión alta y al juego
              vertical del equipo.
            </p>
            <div className="flex justify-between">
              <span className="font-semibold">Química con el Equipo:</span>
              <span className="font-bold text-yellow-400">78%</span>
            </div>
            <p className="text-muted-foreground">
              Buena sinergia con los extremos, pero puede requerir ajuste con el
              mediocampo.
            </p>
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
            <CardDescription>Alineación proyectada</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative aspect-[3/2] w-full rounded-lg bg-green-900/20 p-2">
              <Image
                src="/images/heatmap.svg"
                fill
                alt="Tablero Táctico"
                className="object-contain opacity-20"
              />
              <div className="absolute inset-0 flex flex-col justify-around text-center text-xs font-bold text-foreground">
                {/* Formación 4-3-3 */}
                <div className="flex justify-center">
                  <div className="rounded-full bg-primary/80 p-2 leading-none">
                    ST
                  </div>
                </div>
                <div className="flex justify-between px-4">
                  <div className="rounded-full bg-primary/80 p-2 leading-none">
                    LW
                  </div>
                  <div className="rounded-full bg-primary/80 p-2 leading-none">
                    RW
                  </div>
                </div>
                <div className="flex justify-around px-8">
                  <div className="rounded-full bg-secondary p-2 leading-none">
                    CM
                  </div>
                  <div className="rounded-full bg-secondary p-2 leading-none">
                    CAM
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="rounded-full bg-secondary p-2 leading-none">
                    CDM
                  </div>
                </div>
                <div className="flex justify-between">
                  <div className="rounded-full bg-card-foreground/50 p-2 leading-none">
                    LB
                  </div>
                  <div className="rounded-full bg-card-foreground/50 p-2 leading-none">
                    CB
                  </div>
                  <div className="rounded-full bg-card-foreground/50 p-2 leading-none">
                    CB
                  </div>
                  <div className="rounded-full bg-card-foreground/50 p-2 leading-none">
                    RB
                  </div>
                </div>
                <div className="flex justify-center">
                  <div className="rounded-full bg-card-foreground/30 p-2 leading-none">
                    GK
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
