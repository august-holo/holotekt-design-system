// The Page header pattern, as the docs site and the stories build it from the package's own components.
// A pattern is guidance: products copy the snippet on the pattern page rather than importing this.
// No client code: the field never moves, which is part of what makes it quieter than the Page opener.
import type { ReactNode } from "react";
import { Card, CellField, Cluster, Stack } from "../components";

export type PageHeaderLayout = "summary" | "field" | "title";
export type PageHeaderFact = { label: string; value: string };

export const PAGE_HEADER_COPY = {
  heading: "Keeping a ferry fleet on time",
  label: "Case study",
  note: "Three months beside the operations team, then a year of watching the model earn their trust.",
  facts: [
    { label: "Role", value: "Product and systems design" },
    { label: "Team", value: "Four, with two engineers" },
    { label: "When", value: "2025" },
    { label: "Outcome", value: "Late sailings down by a third" },
  ] satisfies PageHeaderFact[],
};

const reading = { maxInlineSize: "var(--ht-layout-width-reading)" };
const muted = { color: "var(--ht-color-text-muted)" };

export function PageHeader({ layout = "summary", headingAs: Heading = "h1", heading = PAGE_HEADER_COPY.heading, label = PAGE_HEADER_COPY.label, note = PAGE_HEADER_COPY.note, facts = PAGE_HEADER_COPY.facts }: { layout?: PageHeaderLayout; headingAs?: "h1" | "h2" | "p"; heading?: string; label?: string; note?: ReactNode; facts?: PageHeaderFact[] }) {
  return (
    <Stack gap="lg">
      <Heading className="ht-heading-1" style={{ ...reading, margin: 0, color: "var(--ht-color-text-primary)" }}>{heading}</Heading>
      {layout !== "title" && <CellField style={{ ...reading, blockSize: "calc(var(--ht-space-200) * 16)" }} />}
      {layout === "summary" && (
        <Card style={reading}>
          <Stack gap="md">
            <span className="ht-ui-label" style={muted}>{label}</span>
            <p className="ht-voice-human" style={{ margin: 0, color: "var(--ht-color-text-primary)" }}>{note}</p>
            {facts.length > 0 && (
              <Cluster gap="lg">
                {facts.slice(0, 4).map((f) => (
                  <Stack key={f.label} gap="sm">
                    <span className="ht-ui-label" style={muted}>{f.label}</span>
                    <span className="ht-ui-body" style={{ color: "var(--ht-color-text-secondary)" }}>{f.value}</span>
                  </Stack>
                ))}
              </Cluster>
            )}
          </Stack>
        </Card>
      )}
    </Stack>
  );
}
