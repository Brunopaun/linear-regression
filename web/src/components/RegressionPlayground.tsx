"use client";

import { Button } from "@/components/ui/button";
import { useRegressionTrainer } from "@/hooks/useRegressionTrainer";
import { formatNum } from "@/lib/format";
import CommonAlert from "./common/CommonAlert";
import CommonLoading from "./common/CommonLoading";
import RegressionPlaygroundCharts from "./RegressionPlaygroundCharts";
import RegressionPlaygroundControls from "./RegressionPlaygroundControls";
import RegressionPlaygroundHeader from "./RegressionPlaygroundHeader";
import RegressionPlaygroundMetrics, {
  type MetricItem,
} from "./RegressionPlaygroundMetrics";
import RegressionPlaygroundPredictor from "./RegressionPlaygroundPredictor";

export default function RegressionPlayground() {
  const trainer = useRegressionTrainer();

  if (trainer.status === "loading") {
    return (
      <CommonLoading description="Loading Rust WebAssembly model & Power Plant dataset..." />
    );
  }

  if (trainer.status === "error") {
    return <CommonAlert description={trainer.loadError} />;
  }

  const { snapshot, weight, isDiverging } = trainer;
  const metrics: MetricItem[] = [
    { label: "Iteration", value: snapshot.iteration.toLocaleString() },
    {
      label: "MSE Loss",
      value: snapshot.iteration === 0 ? "—" : formatNum(snapshot.loss, 2),
      danger: isDiverging,
    },
    {
      label: "RMSE (Avg Error)",
      value:
        snapshot.iteration === 0 ? "—" : `${formatNum(snapshot.rmse, 2)} MW`,
      danger: isDiverging,
    },
    { label: "Weight (MW/°C)", value: formatNum(weight, 4) },
    { label: "Bias (Base MW)", value: formatNum(snapshot.bias, 2) },
  ];

  return (
    <div className="flex w-full flex-col gap-5">
      <RegressionPlaygroundHeader
        datasetLen={trainer.datasetLen}
        correlation={trainer.correlation}
        weight={weight}
        bias={snapshot.bias}
      />

      {trainer.divergeMessage && (
        <CommonAlert
          title="Model Diverged"
          description={trainer.divergeMessage}
          action={
            <Button
              size="sm"
              variant="destructive"
              onClick={() => trainer.reset(0.002)}
            >
              Reset (lr = 0.002)
            </Button>
          }
        />
      )}

      <RegressionPlaygroundControls
        isPlaying={trainer.isPlaying}
        learningRate={trainer.learningRate}
        stepsPerTick={trainer.stepsPerTick}
        onTogglePlay={trainer.togglePlay}
        onStep={trainer.stepBy}
        onReset={() => trainer.reset()}
        onChangeLr={trainer.updateLr}
        onChangeSpeed={trainer.setStepsPerTick}
      />

      <RegressionPlaygroundMetrics data={metrics} />

      <RegressionPlaygroundCharts
        points={trainer.points}
        weight={weight}
        bias={snapshot.bias}
        testTemp={trainer.testTemp}
        predictedOutput={trainer.predictedOutput}
        lossHistory={trainer.lossHistory}
        diverged={isDiverging}
      />

      <RegressionPlaygroundPredictor
        testTemp={trainer.testTemp}
        predictedOutput={trainer.predictedOutput}
        onChangeTemp={trainer.updateTestTemp}
      />
    </div>
  );
}
