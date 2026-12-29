import { FastForward, Pause, Play, RotateCcw, StepForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";

const LR_PRESETS = [
  { label: "0.0002 (Too Low)", value: 0.0002 },
  { label: "0.001 (Steady)", value: 0.001 },
  { label: "0.002 (Just Right)", value: 0.002 },
  { label: "0.005 (Diverges)", value: 0.005 },
];

const SPEEDS = [1, 25, 50, 100];
const MIN_LOG_LR = -4;
const MAX_LOG_LR = -2;

const lrToSlider = (lr: number) =>
  ((Math.log10(Math.min(Math.max(lr, 10 ** MIN_LOG_LR), 10 ** MAX_LOG_LR)) -
    MIN_LOG_LR) /
    (MAX_LOG_LR - MIN_LOG_LR)) *
  100;

const sliderToLr = (val: number) =>
  Number(
    (10 ** (MIN_LOG_LR + (val / 100) * (MAX_LOG_LR - MIN_LOG_LR))).toPrecision(2)
  );

export interface RegressionPlaygroundControlsProps {
  isPlaying: boolean;
  learningRate: number;
  stepsPerTick: number;
  onTogglePlay: () => void;
  onStep: (count: number) => void;
  onReset: () => void;
  onChangeLr: (lr: number) => void;
  onChangeSpeed: (steps: number) => void;
}

export default function RegressionPlaygroundControls({
  isPlaying,
  learningRate,
  stepsPerTick,
  onTogglePlay,
  onStep,
  onReset,
  onChangeLr,
  onChangeSpeed,
}: RegressionPlaygroundControlsProps) {
  return (
    <Card>
      <CardContent className="grid gap-5 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={onTogglePlay}>
            {isPlaying ? <Pause /> : <Play />}
            {isPlaying ? "Pause" : "Play"}
          </Button>
          <Button variant="outline" onClick={() => onStep(1)}>
            <StepForward /> Step (+1)
          </Button>
          <Button variant="outline" onClick={() => onStep(100)}>
            <FastForward /> Step (+100)
          </Button>
          <Button variant="ghost" onClick={onReset}>
            <RotateCcw /> Reset
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              Learning Rate:{" "}
              <strong className="font-mono">{learningRate}</strong>
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Speed:</span>
              {SPEEDS.map((spd) => (
                <Button
                  key={spd}
                  size="xs"
                  variant={stepsPerTick === spd ? "default" : "secondary"}
                  onClick={() => onChangeSpeed(spd)}
                >
                  {spd}x
                </Button>
              ))}
            </div>
          </div>

          <Slider
            min={0}
            max={100}
            step={1}
            value={[lrToSlider(learningRate)]}
            onValueChange={(val) => {
              const v = Array.isArray(val) ? val[0] : val;
              onChangeLr(sliderToLr(v));
            }}
          />

          <div className="flex flex-wrap gap-1.5">
            {LR_PRESETS.map((preset) => (
              <Button
                key={preset.value}
                size="xs"
                variant={learningRate === preset.value ? "default" : "outline"}
                onClick={() => onChangeLr(preset.value)}
              >
                {preset.label}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
