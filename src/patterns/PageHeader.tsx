// The Page header pattern, as the docs site and the stories build it from the package's own components.
// A pattern is guidance: products copy the snippet on the pattern page rather than importing this.
// No client code: the field runs on its own, from the stylesheet.
import type { ElementType } from "react";
import { CellField, NavLink } from "../components";

export type PageHeaderLayout = "rule" | "title";

export const PAGE_HEADER_COPY = { back: "Home", heading: "Designing end-to-end user flows" };

/**
 * A back link, the cell rule, then the title: the cells lead into the page rather than underlining it.
 * The rule sits gap/md below the back link and the title space/600 below the rule; the page's own content
 * starts space/600 below the title, which the page does, not this. On a utility page the field is left
 * out and the title follows the back link. The title wraps where it wraps.
 */
export function PageHeader({ layout = "rule", headingAs: Heading = "h1", back = PAGE_HEADER_COPY.back, backHref = "#", heading = PAGE_HEADER_COPY.heading, linkComponent }: { layout?: PageHeaderLayout; headingAs?: "h1" | "h2" | "p"; back?: string; backHref?: string; heading?: string; linkComponent?: ElementType }) {
  return (
    <div>
      <div style={{ marginBlockEnd: "var(--ht-gap-md)" }}>
        <NavLink href={backHref} arrow="before" linkComponent={linkComponent}>{back}</NavLink>
      </div>
      {layout === "rule" && <CellField anchored active style={{ blockSize: "calc(var(--ht-space-200) * 4)", marginBlockEnd: "var(--ht-space-600)" }} />}
      <Heading className="ht-heading-1" style={{ margin: 0, maxInlineSize: "var(--ht-layout-width-reading)", color: "var(--ht-color-text-primary)" }}>{heading}</Heading>
    </div>
  );
}
