import type { ComponentPropsWithoutRef, CSSProperties, ElementType, ReactNode } from "react";

/** One of the system's colour variables, or a range of two to four spread from the top left to the bottom right. */
export type CellColor = string | [string, string] | [string, string, string] | [string, string, string, string];

/** A colour or a range as a CSS value: one colour as is, a list as a gradient from the top left to the bottom right. */
export const cellColorValue = (c: CellColor): string => (Array.isArray(c) ? `linear-gradient(to bottom right, ${c.join(", ")})` : c);

type CellFieldOwnProps = {
  /** Moving or still. Off (default): the field stops on the frame it is on. Turning it off is the "content has arrived" moment; the frame does not jump. The colour does not change with it unless activeColor is set. */
  active?: boolean;
  /** Anchored ends: a fixed 2 by 2 block of cells (the simplest still life) flush with each end of the field, centred on its height, so a band visibly spans its full width and lines up with whatever sits above it. They never move and take the field's colour. For bands (the fill variant); frame and edge ignore it. */
  anchored?: boolean;
  /** The colour role: "default" (surface/cell, decoration, nothing sits on it) or "quiet" (surface/cell-quiet, the only cell colour text may sit on, and only when the field is still). Changing it eases the colour. */
  tone?: "default" | "quiet";
  /** "fill" (default) covers the whole box. "frame" keeps the centre clear: the outer two cells follow the rule, the next three show only cells that die young, and nothing lives further in. "edge" is alive at one edge: full there, thinning out over a third of the box, then clear; see edge. */
  variant?: "fill" | "frame" | "edge";
  /** For variant="edge": which edge is alive, in logical directions ("end" default, "start", "top", "bottom"). Below layout/breakpoint/md, start and end behave as top with a reach of twelve cells. */
  edge?: "end" | "start" | "top" | "bottom";
  /** "field" (default): the tiled soup at space/200 cells. "glider": one glider on a five by five tile at space/100 cells, for the Loader. */
  pattern?: "field" | "glider";
  /** Overrides the tone's colour: one of the system's colour variables (var(--ht-color-…)), or a list of two to four as a range from the top left to the bottom right. The contrast pairs cover the quiet tone only; with another colour, text on a still field must reach 4.5:1 against the darkest colour in the range, which is the site's job to check. */
  color?: CellColor;
  /** An optional colour for the moving state, the same way. Otherwise the moving colour is the still colour. */
  activeColor?: CellColor;
  /** The element to render. Default "div". */
  as?: ElementType;
  /** Extra class names, added after the component's own. */
  className?: string;
  /** Content drawn above the field. Text may sit only on a quiet field that is still; on the default tone use the frame or edge variant so the content is clear of the cells. */
  children?: ReactNode;
};
export type CellFieldProps = CellFieldOwnProps & Omit<ComponentPropsWithoutRef<"div">, keyof CellFieldOwnProps>;

/**
 * A surface of square cells run by Conway's Game of Life. The frames are computed by the rule when the
 * system is built and played forward, then back; nothing is simulated in the page. Only live cells are
 * drawn, so it works on any surface. It replaces the skeleton and the shimmer, and doubles as a quiet
 * texture. Decoration: the field layer is hidden from assistive technology; a loading state also needs
 * words. A field under 8 cells tall shows a slice of the tile that reads as a band (about 17% filled), and
 * `anchored` pins a 2 by 2 block flush with each end. The default tone is a tint of the accent, not a status colour and not elevation; text may sit only
 * on a quiet field that is still. The frame and edge variants pad their children so they sit off the cells,
 * and show whole cells on every side.
 */
export function CellField({ active = false, tone = "default", anchored = false, variant = "fill", edge = "end", pattern = "field", color, activeColor, as: Tag = "div", className, style, children, ...rest }: CellFieldProps) {
  const vars: Record<string, string> = {};
  if (color) vars["--ht-cell-field-color"] = cellColorValue(color);
  if (activeColor) vars["--ht-cell-field-color-active"] = cellColorValue(activeColor);
  // The structure is the same in every variant: the field layer (with its inner span for the third band),
  // then the content wrapper, which carries the padding that keeps children off the cells.
  return (
    <Tag className={["ht-cell-field", variant !== "fill" ? `ht-cell-field--${variant}` : "", className ?? ""].filter(Boolean).join(" ")} data-active={active || undefined} data-tone={tone === "quiet" ? "quiet" : undefined} data-anchored={anchored && variant === "fill" ? "" : undefined} data-edge={variant === "edge" ? edge : undefined} style={{ ...vars, ...style } as CSSProperties} {...rest}>
      <span className="ht-cell-field__layer" data-pattern={pattern} aria-hidden="true">
        <span className="ht-cell-field__young" />
      </span>
      <div className="ht-cell-field__content">{children}</div>
    </Tag>
  );
}
