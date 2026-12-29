import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import CommonTooltip from "./common/CommonTooltip";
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
          <CardTitle className="flex items-center gap-1.5">
            Ambient Temp vs. Power Output
            <CommonTooltip
              label="About scatter plot"
              content="Each blue dot is a real power-plant turbine reading (°C vs MW). The orange line is the model's current linear fit (Power = Weight × Temp + Bias), and the green dot is your live test prediction."
            />
          </CardTitle>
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
          <CardTitle className="flex items-center gap-1.5">
            Loss Curve
            <CommonTooltip
              label="About loss curve"
              content="Tracks Mean Squared Error (MSE) across iterations. A smooth downward curve means gradient descent is converging; spiking upward means the learning rate is too high."
            />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <LossChart history={lossHistory} diverged={diverged} />
        </CardContent>
      </Card>
    </div>
  );
}
