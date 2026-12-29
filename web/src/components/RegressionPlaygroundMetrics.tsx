import CommonCard from "./common/CommonCard";

export interface MetricItem {
  label: string;
  value: string | number;
  danger?: boolean;
  tooltip?: string;
}

export interface RegressionPlaygroundMetricsInterface {
  data: MetricItem[];
}

export default function RegressionPlaygroundMetrics({
  data,
}: RegressionPlaygroundMetricsInterface) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {data.map((m) => (
        <CommonCard
          key={m.label}
          title={m.label}
          value={m.value}
          danger={m.danger}
          tooltip={m.tooltip}
        />
      ))}
    </div>
  );
}
