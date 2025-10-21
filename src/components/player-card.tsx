"use client";

import type { Player, TeamFitAnalyzerOutput } from "@/lib/types";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PlayerRadarChart } from "@/components/charts/player-radar-chart";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { analyzePlayerFit } from "@/app/actions";
import { BrainCircuit, Loader2 } from "lucide-react";
import { ScrollArea } from "./ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";
import Image from "next/image";

export function PlayerCard({ player, analyzable = false }: { player: Player, analyzable?: boolean }) {
  const [analysis, setAnalysis] = useState<TeamFitAnalyzerOutput | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const result = await analyzePlayerFit(player);
    
    if(result.fitAnalysis.includes("error") || result.fitAnalysis.includes("unavailable")){
      toast({
        variant: "destructive",
        title: "Falló el Análisis",
        description: result.fitAnalysis,
      });
    } else {
      setAnalysis(result);
      setIsDialogOpen(true);
    }
    setIsAnalyzing(false);
  };

  return (
    <>
      <Card className="flex flex-col overflow-hidden shadow-lg transition-shadow hover:shadow-xl h-full">
        <Link href={`/players/${player.id}`} className="hover:cursor-pointer group">
          <div className="overflow-hidden relative">
            <Image 
              src={player.imageUrl}
              alt={player.name}
              width={300}
              height={300}
              className="w-full object-cover transition-transform duration-300 group-hover:scale-110"
            />
          </div>
          <CardHeader className="flex flex-row items-start gap-4 p-4">
            <div className="flex-1">
              <CardTitle className="font-headline text-xl group-hover:text-primary">{player.name}</CardTitle>
              <CardDescription>{player.position} | {player.team}</CardDescription>
            </div>
          </CardHeader>
        </Link>
        <CardContent className="grid gap-4 p-4 pt-0 flex-1">
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Atributos</h3>
            <div className="h-48 w-full">
              <PlayerRadarChart attributes={player.attributes} />
            </div>
          </div>
          <Separator />
          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Estadísticas Clave ({player.stats.season})</h3>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <StatItem label="Partidos" value={player.stats.matchesPlayed} />
                <StatItem label="Goles" value={player.stats.goals} />
                <StatItem label="Asistencias" value={player.stats.assists} />
                <StatItem label="Tiros/P." value={player.stats.shotsPerGame} />
                <StatItem label="% Pases" value={player.stats.passAccuracy ? (player.stats.passAccuracy * 100).toFixed(0) : 'N/A'} />
                <StatItem label="Dribles/P." value={player.stats.dribblesPerGame} />
            </div>
          </div>
        </CardContent>
       {analyzable && (
         <CardFooter className="mt-auto bg-slate-50 p-4 dark:bg-card/50">
            <Button onClick={handleAnalyze} disabled={isAnalyzing} className="w-full">
              {isAnalyzing ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <BrainCircuit className="mr-2 h-4 w-4" />
              )}
              Analizar Ajuste
            </Button>
          </CardFooter>
        )}
      </Card>
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md sm:max-w-lg md:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-headline text-2xl">Análisis Táctico: {player.name}</DialogTitle>
            <DialogDescription>
              Análisis de cómo el jugador se alinea con el estilo táctico del Club América.
            </DialogDescription>
          </DialogHeader>
          {analysis && (
            <ScrollArea className="max-h-[60vh] pr-6">
              <div className="grid gap-6 py-4 text-sm">
                <AnalysisSection title="Análisis de Ajuste" content={analysis.fitAnalysis} />
                <AnalysisSection title="Fortalezas Clave" content={analysis.keyStrengths} />
                <AnalysisSection title="Áreas de Mejora" content={analysis.areasForImprovement} />
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
    </div>
  );
}

function AnalysisSection({ title, content }: { title: string; content: string }) {
    return (
        <div className="grid gap-2">
            <h4 className="font-bold font-headline text-primary">{title}</h4>
            <p className="text-muted-foreground leading-relaxed">{content}</p>
        </div>
    )
}
