"use client";

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export interface LossPoint {
  iteration: number;
  loss: number;
}

interface LossChartProps {
  history: LossPoint[];
  diverged: boolean;
}

const chartConfig = {
  loss: {
    label: "MSE Loss",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

function formatTick(v: number): string {
  if (!Number.isFinite(v)) return "∞";
  if (Math.abs(v) >= 10000) return v.toExponential(1);
  return v >= 100 ? v.toFixed(0) : v.toFixed(1);
}

export default function LossChart({ history, diverged }: LossChartProps) {
  const finiteHistory = history.filter((h) => Number.isFinite(h.loss));

  if (finiteHistory.length === 0) {
    return (
      <div className="flex h-72 w-full items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
        Press Play or Step to start gradient descent
      </div>
    );
  }

  const stroke = diverged ? "#ef4444" : "var(--color-loss)";

  return (
    <ChartContainer config={chartConfig} className="h-72 w-full">
      <AreaChart
        data={finiteHistory}
        margin={{ top: 12, right: 16, bottom: 20, left: 4 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          dataKey="iteration"
          type="number"
          domain={["dataMin", "dataMax"]}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tickFormatter={formatTick}
          tickLine={false}
          axisLine={false}
          width={52}
        />
        <ChartTooltip content={<ChartTooltipContent />} />
        <Area
          type="monotone"
          dataKey="loss"
          stroke={stroke}
          fill={stroke}
          fillOpacity={0.15}
          strokeWidth={2}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ChartContainer>
  );
}
