"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import init, { WebTrainer } from "@/wasm/linear_regression";
import type { ScatterPoint } from "@/components/ScatterChart";
import type { LossPoint } from "@/components/LossChart";

export interface StepSnapshot {
  loss: number;
  rmse: number;
  bias: number;
  weights: number[];
  iteration: number;
}

const DEFAULT_LR = 0.002;
const DEFAULT_TEMP = 20;

const INITIAL_SNAPSHOT: StepSnapshot = {
  iteration: 0,
  loss: 0,
  rmse: 0,
  bias: 0,
  weights: [0],
};

export function useRegressionTrainer() {
  const trainerRef = useRef<WebTrainer | null>(null);

  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [points, setPoints] = useState<ScatterPoint[]>([]);
  const [datasetLen, setDatasetLen] = useState(0);
  const [correlation, setCorrelation] = useState<number | null>(null);

  const [learningRate, setLearningRate] = useState(DEFAULT_LR);
  const [stepsPerTick, setStepsPerTick] = useState(50);
  const [isPlaying, setIsPlaying] = useState(false);

  const [snapshot, setSnapshot] = useState<StepSnapshot>(INITIAL_SNAPSHOT);
  const [lossHistory, setLossHistory] = useState<LossPoint[]>([]);
  const [divergeMessage, setDivergeMessage] = useState<string | null>(null);

  const [testTemp, setTestTemp] = useState(DEFAULT_TEMP);
  const [predictedOutput, setPredictedOutput] = useState<number | null>(0);

  useEffect(() => {
    let cancelled = false;

    async function setup() {
      try {
        await init({ module_or_path: "/linear_regression_bg.wasm" });
        const res = await fetch("/data/power_plant.csv");
        if (!res.ok) throw new Error(`Failed to fetch dataset (${res.status})`);
        const csvText = await res.text();
        if (cancelled) return;

        const trainer = new WebTrainer(csvText, DEFAULT_LR);
        trainerRef.current = trainer;

        setPoints(trainer.scatter_points(240) as ScatterPoint[]);
        setDatasetLen(trainer.dataset_len());
        setCorrelation(trainer.correlation());
        setPredictedOutput(trainer.predict_one(DEFAULT_TEMP));
        setStatus("ready");
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : String(err));
          setStatus("error");
        }
      }
    }

    setup();
    return () => {
      cancelled = true;
      trainerRef.current?.free();
      trainerRef.current = null;
    };
  }, []);

  const runSteps = useCallback(
    (count: number) => {
      const trainer = trainerRef.current;
      if (!trainer) return;

      let latest: StepSnapshot | null = null;

      try {
        for (let i = 0; i < count; i++) {
          const snap = trainer.step() as StepSnapshot;
          latest = snap;
          if (snap.loss > 1e12) {
            throw new Error(
              "Loss exploded past 1e12 — learning rate is too high and overshooting the minimum!"
            );
          }
        }
      } catch (err) {
        setIsPlaying(false);
        setDivergeMessage(err instanceof Error ? err.message : String(err));
      }

      if (latest) {
        const point: LossPoint = { iteration: latest.iteration, loss: latest.loss };
        setSnapshot(latest);
        setLossHistory((prev) => [...prev.slice(-299), point]);
        try {
          setPredictedOutput(trainer.predict_one(testTemp));
        } catch {
          setPredictedOutput(null);
        }
      }
    },
    [testTemp]
  );

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => runSteps(stepsPerTick), 50);
    return () => window.clearInterval(id);
  }, [isPlaying, stepsPerTick, runSteps]);

  const togglePlay = () => {
    setDivergeMessage(null);
    setIsPlaying((prev) => !prev);
  };

  const stepBy = (count: number) => {
    setIsPlaying(false);
    runSteps(count);
  };

  const updateLr = (newLr: number) => {
    setLearningRate(newLr);
    setDivergeMessage(null);
    try {
      trainerRef.current?.set_learning_rate(newLr);
    } catch (err) {
      setDivergeMessage(err instanceof Error ? err.message : String(err));
    }
  };

  const reset = (overrideLr?: number) => {
    setIsPlaying(false);
    setDivergeMessage(null);
    const trainer = trainerRef.current;
    if (!trainer) return;

    trainer.reset();
    if (overrideLr !== undefined) {
      trainer.set_learning_rate(overrideLr);
      setLearningRate(overrideLr);
    }

    setSnapshot(INITIAL_SNAPSHOT);
    setLossHistory([]);
    setPredictedOutput(trainer.predict_one(testTemp));
  };

  const updateTestTemp = (temp: number) => {
    setTestTemp(temp);
    try {
      setPredictedOutput(trainerRef.current?.predict_one(temp) ?? null);
    } catch {
      setPredictedOutput(null);
    }
  };

  const weight = snapshot.weights[0] ?? 0;
  const isDiverging =
    divergeMessage !== null ||
    (lossHistory.length >= 2 &&
      lossHistory[lossHistory.length - 1].loss >
        lossHistory[lossHistory.length - 2].loss * 1.15);

  return {
    status,
    loadError,
    points,
    datasetLen,
    correlation,
    learningRate,
    stepsPerTick,
    isPlaying,
    snapshot,
    weight,
    lossHistory,
    divergeMessage,
    isDiverging,
    testTemp,
    predictedOutput,
    togglePlay,
    stepBy,
    reset,
    updateLr,
    setStepsPerTick,
    updateTestTemp,
  };
}
