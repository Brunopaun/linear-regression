import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card";

export interface CommonCardInterface {
  title: string;
  value: string | number;
  danger?: boolean;
}

export default function CommonCard({
  title,
  value,
  danger = false,
}: CommonCardInterface) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{title}</CardDescription>
        <CardTitle className={`font-mono text-lg ${danger ? "text-destructive" : ""}`}>
          {value}
        </CardTitle>
      </CardHeader>
    </Card>
  );
}
