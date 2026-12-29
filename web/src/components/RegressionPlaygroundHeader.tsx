import { Badge } from "@/components/ui/badge";
import { formatNum } from "@/lib/format";

export interface RegressionPlaygroundHeaderProps {
  datasetLen: number;
  correlation: number | null;
  weight: number;
  bias: number;
}

export default function RegressionPlaygroundHeader({
  datasetLen,
  correlation,
  weight,
  bias,
}: RegressionPlaygroundHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-1">
        <Badge variant="secondary">Rust + WebAssembly</Badge>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
          Interactive Gradient Descent Playground
        </h1>
        <p className="text-sm text-muted-foreground">
          Training live in your browser on{" "}
          <span className="font-medium text-foreground">
            {datasetLen.toLocaleString()}
          </span>{" "}
          Combined Cycle Power Plant sensor readings
          {correlation !== null && (
            <>
              {" "}
              (Pearson{" "}
              <span className="font-mono">r = {correlation.toFixed(4)}</span>)
            </>
          )}
          .
        </p>
      </div>

      <Badge variant="outline" className="h-auto px-3 py-1.5 font-mono text-sm">
        Power = {formatNum(weight, 3)} × Temp + {formatNum(bias, 2)} MW
      </Badge>
    </div>
  );
}
