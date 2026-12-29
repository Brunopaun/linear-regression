"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  Scatter,
  ScatterChart as RechartsScatterChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export interface ScatterPoint {
  x: number;
  y: number;
}

interface ScatterChartProps {
  points: ScatterPoint[];
  weight: number;
  bias: number;
  testTemp: number;
  predictedOutput: number | null;
  diverged: boolean;
}

const MIN_X = 0;
const MAX_X = 40;
const MIN_Y = 380;
const MAX_Y = 520;

const chartConfig = {
  readings: {
    label: "Turbine Reading",
    color: "var(--chart-1)",
  },
} satisfies ChartConfig;

function clipLineSegment(
  weight: number,
  bias: number
): [ScatterPoint, ScatterPoint] | null {
  if (!Number.isFinite(weight) || !Number.isFinite(bias)) return null;

  const candidates: ScatterPoint[] = [];
  const addIfInBounds = (x: number, y: number) => {
    if (
      x >= MIN_X - 1e-9 &&
      x <= MAX_X + 1e-9 &&
      y >= MIN_Y - 1e-9 &&
      y <= MAX_Y + 1e-9
    ) {
      candidates.push({
        x: Math.min(Math.max(x, MIN_X), MAX_X),
        y: Math.min(Math.max(y, MIN_Y), MAX_Y),
      });
    }
  };

  addIfInBounds(MIN_X, weight * MIN_X + bias);
  addIfInBounds(MAX_X, weight * MAX_X + bias);
  if (Math.abs(weight) > 1e-9) {
    addIfInBounds((MIN_Y - bias) / weight, MIN_Y);
    addIfInBounds((MAX_Y - bias) / weight, MAX_Y);
  }

  const unique: ScatterPoint[] = [];
  for (const pt of candidates) {
    if (!unique.some((u) => Math.abs(u.x - pt.x) < 1e-6 && Math.abs(u.y - pt.y) < 1e-6)) {
      unique.push(pt);
    }
  }

  if (unique.length < 2) return null;
  unique.sort((a, b) => a.x - b.x);
  return [unique[0], unique[unique.length - 1]];
}

export default function ScatterChart({
  points,
  weight,
  bias,
  testTemp,
  predictedOutput,
  diverged,
}: ScatterChartProps) {
  const visiblePoints = useMemo(
    () =>
      points.filter(
        (p) => p.x >= MIN_X && p.x <= MAX_X && p.y >= MIN_Y && p.y <= MAX_Y
      ),
    [points]
  );

  const lineSegment = clipLineSegment(weight, bias);
  const hasPred =
    predictedOutput !== null &&
    Number.isFinite(predictedOutput) &&
    testTemp >= MIN_X &&
    testTemp <= MAX_X &&
    predictedOutput >= MIN_Y &&
    predictedOutput <= MAX_Y;

  return (
    <ChartContainer config={chartConfig} className="h-72 w-full">
      <RechartsScatterChart margin={{ top: 12, right: 16, bottom: 20, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis
          type="number"
          dataKey="x"
          name="Ambient Temp"
          domain={[MIN_X, MAX_X]}
          unit="°C"
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="number"
          dataKey="y"
          name="Power Output"
          domain={[MIN_Y, MAX_Y]}
          tickFormatter={(v: number) => `${v} MW`}
          tickLine={false}
          axisLine={false}
          width={58}
        />
        <ChartTooltip
          cursor={{ strokeDasharray: "3 3" }}
          content={<ChartTooltipContent hideLabel />}
        />
        <Scatter
          name="readings"
          data={visiblePoints}
          fill="var(--color-readings)"
          fillOpacity={0.55}
          isAnimationActive={false}
        />
        {lineSegment && (
          <ReferenceLine
            segment={lineSegment}
            stroke={diverged ? "#ef4444" : "#f97316"}
            strokeWidth={2.5}
          />
        )}
        {hasPred && (
          <ReferenceDot
            x={testTemp}
            y={predictedOutput}
            r={6}
            fill="#22c55e"
            stroke="var(--background)"
            strokeWidth={2}
          />
        )}
      </RechartsScatterChart>
    </ChartContainer>
  );
}
