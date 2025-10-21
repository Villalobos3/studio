'use client';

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
import { Player, TeamFitAnalyzerOutput } from '@/lib/types';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { BrainCircuit, Loader2 } from 'lucide-react';
import { analyzePlayerFit, getPlayerById } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function PlayerProfilePage({
  params,
}: {
  params: { id: string };
}) {
  const [player, setPlayer] = useState<Player | null>(null);
  const [analysis, setAnalysis] = useState<TeamFitAnalyzerOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (!params.id) return;
    async function loadPlayer() {
      const fetchedPlayer = await getPlayerById(Number(params.id));
      if (fetchedPlayer) {
        setPlayer(fetchedPlayer);
      }
    }
    loadPlayer();
  }, [params.id]);

  const handleAnalyze = async () => {
    if (!player) return;
    setIsAnalyzing(true);
    const result = await analyzePlayerFit(player);

    if (result.fitAnalysis.includes('error') || result.fitAnalysis.includes('unavailable') || result.fitAnalysis.includes('API key')) {
      toast({
        variant: 'destructive',
        title: 'Falló el Análisis',
        description: result.fitAnalysis,
      });
    } else {
      setAnalysis(result);
      setIsDialogOpen(true);
    }
    setIsAnalyzing(false);
  };

  if (!player) {
    return (
      <div className="flex h-full items-center justify-center p-8">
        <div className="flex flex-col items-center gap-4">
           <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
           <p className="text-muted-foreground">Cargando datos del jugador...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6">
        <Card>
          <CardHeader className="flex flex-col items-start gap-4 md:flex-row">
            <Image
              src={player.imageUrl}
              alt={player.name}
              width={120}
              height={120}
              className="aspect-square rounded-full border-4 border-primary object-cover"
              data-ai-hint={player.imageHint}
            />
            <div className="flex-1">
              <CardTitle className="font-headline text-3xl">
                {player.name}
              </CardTitle>
              <CardDescription className="text-lg">
                {player.position} | {player.age > 0 ? `${player.age} años` : 'Edad no disp.'} | {player.nationality} |{' '}
                {player.team}
              </CardDescription>
            </div>
          </CardHeader>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Análisis de Compatibilidad</CardTitle>
              <CardDescription>
                Analiza cómo el jugador se alinea con el estilo táctico del Club
                América.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex h-48 items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/30 bg-muted/30 p-6">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  size="lg"
                >
                  {isAnalyzing ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <BrainCircuit className="mr-2 h-5 w-5" />
                  )}
                  Analizar Compatibilidad con el Equipo
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Atributos Clave</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full lg:h-[280px]">
                <PlayerRadarChart attributes={player.attributes} />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Estadísticas del Jugador - {player.stats.season}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
            <StatCategory title="Partidos">
              <StatItem
                label="Apariciones"
                value={player.stats.matchesPlayed}
              />
              <StatItem
                label="Minutos por partido"
                value={
                  player.stats.minutesPerGame
                    ? `${player.stats.minutesPerGame}'`
                    : 'N/A'
                }
              />
              <StatItem
                label="Equipo de la semana"
                value={player.stats.teamOfTheWeek ?? 'N/A'}
              />
            </StatCategory>
            <StatCategory title="Ataque">
              <StatItem label="Goles" value={player.stats.goals} />
              <StatItem
                label="Tiros por partido"
                value={player.stats.shotsPerGame}
              />
              <StatItem
                label="Frecuencia de gol"
                value={
                  player.stats.goals > 0 && player.stats.minutes && player.stats.matchesPlayed > 0
                    ? `${Math.round(
                        (player.stats.minutes) /
                          player.stats.goals
                      )}'`
                    : 'N/A'
                }
              />
            </StatCategory>
            <StatCategory title="Pases">
              <StatItem label="Asistencias" value={player.stats.assists} />
              <StatItem
                label="% de pases completados"
                value={`${player.stats.passAccuracy ? (player.stats.passAccuracy * 100).toFixed(1) : 'N/A'}%`}
              />
              <StatItem label="Toques" value={player.stats.touches ?? 'N/A'} />
              <StatItem
                label="Grandes ocasiones creadas"
                value={player.stats.bigChancesCreated ?? 'N/A'}
              />
              <StatItem
                label="Pases clave"
                value={player.stats.keyPasses ?? 'N/A'}
              />
            </StatCategory>
            <StatCategory title="Defensa">
              <StatItem
                label="Entradas por partido"
                value={player.stats.tacklesPerGame}
              />
              <StatItem
                label="Intercepciones"
                value={player.stats.interceptions ?? 'N/A'}
              />
              <StatItem
                label="Despejes"
                value={player.stats.clearances ?? 'N/A'}
              />
            </StatCategory>
          </CardContent>
        </Card>
      </div>
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md sm:max-w-lg md:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">
              Análisis Táctico: {player.name}
            </DialogTitle>
            <DialogDescription>
              Análisis de cómo el jugador se alinea con el estilo táctico del Club América.
            </DialogDescription>
          </DialogHeader>
          {analysis && (
            <ScrollArea className="max-h-[60vh] pr-6">
              <div className="grid gap-6 py-4 text-sm">
                <AnalysisSection
                  title="Análisis de Ajuste"
                  content={analysis.fitAnalysis}
                />
                <AnalysisSection
                  title="Fortalezas Clave"
                  content={analysis.keyStrengths}
                />
                <AnalysisSection
                  title="Áreas de Mejora"
                  content={analysis.areasForImprovement}
                />
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatCategory({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-3">
      <h4 className="text-md font-semibold text-muted-foreground">{title}</h4>
      <Separator />
      <div className="grid gap-3 text-sm">{children}</div>
    </div>
  );
}

function StatItem({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}

function AnalysisSection({
  title,
  content,
}: {
  title: string;
  content: string;
}) {
  return (
    <div className="grid gap-2">
      <h4 className="font-bold font-headline text-primary">{title}</h4>
      <p className="text-muted-foreground leading-relaxed">{content}</p>
    </div>
  );
}
