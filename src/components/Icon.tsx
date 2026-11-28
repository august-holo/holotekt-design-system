import type { SVGAttributes } from "react";

/** The arrows the system draws today. New icons are drawn to the same rules: a 16 by 16 grid, the thick border weight, square ends. */
export type IconName = "arrow-right" | "arrow-left";

type IconBase = {
  /** Which icon: "arrow-right" or "arrow-left". */
  name: IconName;
  /** Extra class names, added after the component's own. */
  className?: string;
};
/** Beside a label the icon is decoration: say so, and it is hidden from assistive technology. On its own it needs a label: the type requires one or the other. */
export type IconProps = IconBase & ({ decorative: true; label?: never } | { decorative?: false; label: string });

// Paths from the Figma components, on the 16 by 16 grid.
const PATHS: Record<IconName, string> = {
  "arrow-right": "M2 8h11M13 8L8.5 3.5M13 8L8.5 12.5",
  "arrow-left": "M14 8H3M3 8l4.5-4.5M3 8l4.5 4.5",
};

/**
 * A small drawn symbol on a 16 by 16 grid: stroke at border/width/thick, square ends, no fill, in the
 * colour of the text around it. One size, space/400. Beside a label it is decoration and hidden from
 * assistive technology; on its own it carries a text name. The set starts with the two arrows.
 */
export function Icon(props: IconProps) {
  const { name, className } = props;
  const a11y: SVGAttributes<SVGSVGElement> = props.decorative ? { "aria-hidden": true, focusable: false } : { role: "img", "aria-label": props.label };
  return (
    <svg className={["ht-icon", className ?? ""].filter(Boolean).join(" ")} viewBox="0 0 16 16" {...a11y}>
      <path d={PATHS[name]} />
    </svg>
  );
}
