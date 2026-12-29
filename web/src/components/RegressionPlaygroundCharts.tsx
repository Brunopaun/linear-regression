import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import ScatterChart, { type ScatterPoint } from "./ScatterChart";
import LossChart, { type LossPoint } from "./LossChart";

export interface RegressionPlaygroundChartsProps {
  points: ScatterPoint[];
  weight: number;
  bias: number;
  testTemp: number;
  predictedOutput: number | null;
  lossHistory: LossPoint[];
  diverged: boolean;
}

export default function RegressionPlaygroundCharts({
  points,
  weight,
  bias,
  testTemp,
  predictedOutput,
  lossHistory,
  diverged,
}: RegressionPlaygroundChartsProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Ambient Temp vs. Power Output</CardTitle>
          <CardDescription>
            Scatter plot &amp; fitted regression line (°C → MW)
          </CardDescription>
          <CardAction>
            <Badge variant="secondary">{points.length} pts</Badge>
          </CardAction>
        </CardHeader>
        <CardContent>
          <ScatterChart
            points={points}
            weight={weight}
            bias={bias}
            testTemp={testTemp}
            predictedOutput={predictedOutput}
            diverged={diverged}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Loss Curve</CardTitle>
          <CardDescription>MSE vs. iteration (optimum ≈ 29.43)</CardDescription>
        </CardHeader>
        <CardContent>
          <LossChart history={lossHistory} diverged={diverged} />
        </CardContent>
      </Card>
    </div>
  );
}
