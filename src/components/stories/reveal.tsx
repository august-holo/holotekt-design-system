"use client";
// The working reveal on a Back panel: the content inside animates in; the panel itself never moves. For the
// stories and the docs site. The keyframes are the demo's own, not part of the package.
import { useState } from "react";
import { BackPanel } from "../BackPanel";
import { Button } from "../Button";

export function BackPanelReveal({ children }: { children?: React.ReactNode }) {
  const [run, setRun] = useState(0);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-gap-md)", alignItems: "flex-start" }}>
      <style>{`@keyframes ht-demo-rise { from { opacity: 0; translate: 0 var(--ht-space-400); } to { opacity: 1; translate: none; } }`}</style>
      <Button kind="secondary" onClick={() => setRun((n) => n + 1)}>Replay the reveal</Button>
      <BackPanel padding="card" style={{ maxWidth: "calc(var(--ht-layout-width-reading) / 2)" }}>
        <div key={run} style={{ animation: "ht-demo-rise 1200ms ease-out both" }}>
          {children ?? <span className="ht-ui-body">The content rises in. The panel never moves, so the dots never leave it.</span>}
        </div>
      </BackPanel>
    </div>
  );
}
