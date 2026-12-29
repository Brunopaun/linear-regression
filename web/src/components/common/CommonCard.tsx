import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card";
import CommonTooltip from "./CommonTooltip";

export interface CommonCardInterface {
  title: string;
  value: string | number;
  danger?: boolean;
  tooltip?: string;
}

export default function CommonCard({
  title,
  value,
  danger = false,
  tooltip,
}: CommonCardInterface) {
  return (
    <Card size="sm">
      <CardHeader>
        <div className="flex items-center justify-between gap-1.5">
          <CardDescription>{title}</CardDescription>
          {tooltip && <CommonTooltip content={tooltip} label={`About ${title}`} />}
        </div>
        <CardTitle
          className={`font-mono text-lg ${danger ? "text-destructive" : ""}`}
        >
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}
