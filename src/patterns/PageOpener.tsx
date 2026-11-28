"use client";
// The Page opener pattern, as the docs site and the stories build it from the package's own components.
// A pattern is guidance: products copy the snippet on the pattern page rather than importing this.
import { useEffect, useState, type ReactNode } from "react";
import { Card, CellField, Stack } from "../components";

export type PageOpenerLayout = "band" | "frame" | "edge";

export const PAGE_OPENER_COPY = {
  label: "Product design // Systemic design",
  heading: "Products built to take hold, and keep growing.",
  intro: "In our world of interwoven systems, what you see is just the beginning. I go deep into the dynamics, solve with structure, and design for complexity instead of around it. I support the journey end to end: building the systems that gather evidence, modelling how control works, drawing the screens, and staying with engineering until it ships.",
};

/** Active for about a second after mount, then still; still from the start with reduced motion. */
export function useSettled(delay = 1000) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    // With reduced motion the field never moves anyway; settle on the next tick so it is still from the start.
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setSettled(true), reduced ? 0 : delay);
    return () => clearTimeout(t);
  }, [delay]);
  return settled;
}

export function PageOpener({ layout = "edge", headingAs: Heading = "h1", label = PAGE_OPENER_COPY.label, heading = PAGE_OPENER_COPY.heading, intro = PAGE_OPENER_COPY.intro }: { layout?: PageOpenerLayout; headingAs?: "h1" | "h2" | "p"; label?: string; heading?: string; intro?: ReactNode }) {
  const settled = useSettled();
  const text = (
    <Stack gap="md">
      <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{label}</span>
      <Heading className="ht-heading-display" style={{ margin: 0, color: "var(--ht-color-text-primary)" }}>{heading}</Heading>
      <p className="ht-reading-lede" style={{ margin: 0, maxInlineSize: "var(--ht-layout-width-reading)", color: "var(--ht-color-text-secondary)" }}>{intro}</p>
    </Stack>
  );
  return (
    <Card offset={false} style={{ inlineSize: "100%" }}>
      {layout === "band" && (
        <div style={{ inlineSize: "100%" }}>
          <Stack gap="lg">
            <CellField active={!settled} style={{ blockSize: "calc(var(--ht-space-200) * 16)" }} />
            {text}
          </Stack>
        </div>
      )}
      {layout === "frame" && (
        <CellField variant="frame" active={!settled} style={{ inlineSize: "100%" }}>
          {text}
        </CellField>
      )}
      {layout === "edge" && (
        <CellField variant="edge" active={!settled} style={{ inlineSize: "100%" }}>
          <div style={{ padding: "var(--ht-inset-lg)" }}>{text}</div>
        </CellField>
      )}
    </Card>
  );
}
