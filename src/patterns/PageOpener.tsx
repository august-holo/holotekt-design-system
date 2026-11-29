"use client";
// The Page opener pattern, as the docs site and the stories build it from the package's own components.
// A pattern is guidance: products copy the snippet on the pattern page rather than importing this.
import { useEffect, useState, type ReactNode } from "react";
import { BackPanel, CellField, Stack } from "../components";
import { PAGE_OPENER_CSS } from "./page-opener-css";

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

/**
 * One layout: a Back panel off the page's start edge, two bands of cells at the container width crossing
 * its end edge, and between them the label, the heading and the intro. `phone` applies the phone values at
 * any width, for the docs page's phone example; real pages get them from the media query in the CSS.
 */
export function PageOpener({ headingAs: Heading = "h1", phone = false, label = PAGE_OPENER_COPY.label, heading = PAGE_OPENER_COPY.heading, intro = PAGE_OPENER_COPY.intro, children }: { headingAs?: "h1" | "h2" | "p"; phone?: boolean; label?: string; heading?: string; intro?: ReactNode; children?: ReactNode }) {
  const settled = useSettled();
  return (
    <div className={["page-opener", phone ? "page-opener--phone" : ""].filter(Boolean).join(" ")}>
      <style>{PAGE_OPENER_CSS}</style>
      <BackPanel className="page-opener__panel" />
      <div className="page-opener__flow">
        <CellField className="page-opener__band" active={!settled} />
        <div className="page-opener__text">
          <Stack gap="lg">
            <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{label}</span>
            <Heading className="ht-heading-display" style={{ margin: 0, color: "var(--ht-color-text-primary)" }}>{heading}</Heading>
            {intro != null && <p className="ht-reading-body" style={{ margin: 0, color: "var(--ht-color-text-primary)" }}>{intro}</p>}
            {children}
          </Stack>
        </div>
        <CellField className="page-opener__band" active={!settled} />
      </div>
    </div>
  );
}
