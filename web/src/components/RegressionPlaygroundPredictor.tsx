import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

export interface RegressionPlaygroundPredictorProps {
  testTemp: number;
  predictedOutput: number | null;
  onChangeTemp: (temp: number) => void;
}

export default function RegressionPlaygroundPredictor({
  testTemp,
  predictedOutput,
  onChangeTemp,
}: RegressionPlaygroundPredictorProps) {
  return (
    <Card>
      <CardContent className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-60 flex-1 flex-col gap-3">
          <span className="text-sm">
            Test Prediction — Ambient Temperature:{" "}
            <strong className="font-mono">{testTemp.toFixed(1)} °C</strong>
          </span>
          <Slider
            min={2}
            max={38}
            step={0.5}
            value={[testTemp]}
            onValueChange={(val) => {
              const v = Array.isArray(val) ? val[0] : val;
              onChangeTemp(v);
            }}
          />
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">
            Predicted Power Output
          </div>
          <div className="font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {predictedOutput !== null && Number.isFinite(predictedOutput)
              ? `${predictedOutput.toFixed(1)} MW`
              : "—"}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
