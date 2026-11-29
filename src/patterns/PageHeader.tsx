// The Page header pattern, as the docs site and the stories build it from the package's own components.
// A pattern is guidance: products copy the snippet on the pattern page rather than importing this.
// No client code: the field never moves, which is part of what makes it quieter than the Page opener.
import type { ElementType } from "react";
import { CellField, Divider, NavLink, Stack } from "../components";

export type PageHeaderLayout = "rule" | "title";

export const PAGE_HEADER_COPY = { back: "Home", heading: "Designing end-to-end user flows" };

/**
 * The step from the title to the field is space/600 measured from the title's baseline, not its line box.
 * In heading/1 (Arvo, 38px, line height 1.15) 0.23em of the line box sits below the baseline: measured in
 * the browser with the real font, the line box is 43.7px and the baseline 35px from its top, so 8.7px.
 */
export const HEADING_1_BELOW_BASELINE = "0.23em";

export function PageHeader({ layout = "rule", headingAs: Heading = "h1", back = PAGE_HEADER_COPY.back, backHref = "#", heading = PAGE_HEADER_COPY.heading, linkComponent }: { layout?: PageHeaderLayout; headingAs?: "h1" | "h2" | "p"; back?: string; backHref?: string; heading?: string; linkComponent?: ElementType }) {
  return (
    <div>
      <Stack gap="md">
        <div>
          <NavLink href={backHref} arrow="before" linkComponent={linkComponent}>{back}</NavLink>
        </div>
        <Heading className="ht-heading-1" style={{ margin: 0, maxInlineSize: "var(--ht-layout-width-reading)", color: "var(--ht-color-text-primary)", marginBlockEnd: layout === "rule" ? `calc(var(--ht-space-600) - ${HEADING_1_BELOW_BASELINE})` : undefined }}>{heading}</Heading>
      </Stack>
      {layout === "rule" && (
        <>
          <CellField anchored style={{ blockSize: "calc(var(--ht-space-200) * 4)", marginBlockEnd: "var(--ht-space-600)" }} />
          <Divider />
        </>
      )}
    </div>
  );
}
