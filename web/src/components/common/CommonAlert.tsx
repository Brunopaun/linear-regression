import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { Alert, AlertAction, AlertDescription, AlertTitle } from "../ui/alert";

export interface CommonAlertInterface {
  title?: string;
  description?: number | string | null;
  action?: ReactNode;
}

export default function CommonAlert({
  title = "Failed to initialize WASM trainer",
  description,
  action,
}: CommonAlertInterface) {
  return (
    <Alert variant="destructive">
      <AlertTriangle />
      <AlertTitle>{title}</AlertTitle>
      {description != null && (
        <AlertDescription className="font-mono">{description}</AlertDescription>
      )}
      {action && <AlertAction>{action}</AlertAction>}
    </Alert>
  );
}
