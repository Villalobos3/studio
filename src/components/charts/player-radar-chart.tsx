"use client";

import { PolarAngleAxis, PolarGrid, Radar, RadarChart as RechartsRadarChart } from "recharts";
import type { PlayerAttributes } from "@/lib/types";
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

interface PlayerRadarChartProps {
  attributes: PlayerAttributes[];
}

const chartConfig = {
  value: {
    label: "Value",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function PlayerRadarChart({ attributes }: PlayerRadarChartProps) {
  return (
    <ChartContainer config={chartConfig} className="mx-auto aspect-square h-full">
      <RechartsRadarChart data={attributes}>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent indicator="dot" labelKey="subject" />}
        />
        <PolarGrid gridType="polygon" />
        <PolarAngleAxis dataKey="subject" className="text-xs"/>
        <Radar
          dataKey="value"
          fill="var(--color-value)"
          fillOpacity={0.6}
          stroke="var(--color-value)"
          dot={{
            r: 2,
            fill: "var(--color-value)",
          }}
          strokeWidth={2}
        />
      </RechartsRadarChart>
    </ChartContainer>
  );
}
