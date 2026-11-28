import { useEffect, useState, type ReactNode } from "react";
import { CellField } from "../CellField";

/** The loading sequence: the default tone, moving, for about a second; then quiet and still as the content fades in. For the stories and the docs site. */
export function CellFieldSequence({ variant = "fill", delay = 1200, children }: { variant?: "fill" | "frame"; delay?: number; children: ReactNode }) {
  const [arrived, setArrived] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setArrived(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <CellField active={!arrived} tone={arrived ? "quiet" : "default"} variant={variant} style={{ padding: "var(--ht-inset-lg)", minBlockSize: "calc(var(--ht-space-900) * 1.5)", borderRadius: "var(--ht-radius-sm)" }}>
      <div style={{ opacity: arrived ? 1 : 0, transition: "opacity 400ms ease-out", color: "var(--ht-color-text-primary)" }} aria-hidden={!arrived}>
        {children}
      </div>
    </CellField>
  );
}
