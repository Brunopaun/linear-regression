import { Card, CardContent } from "../ui/card";

export interface CommonLoadingInterface {
  description: string
}

export default function CommonLoading({ description }: CommonLoadingInterface) {
  return (
    <Card className="min-h-96 items-center justify-center">
      <CardContent className="flex flex-col items-center gap-3 py-10">
        <div className="size-7 animate-spin rounded-full border-2 border-muted border-t-primary" />
        <p className="text-sm text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}