import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type CellFieldOwnProps = {
  /** Moving: the cells run in surface/cell-active. Off (default): the field stops on the frame it is on and eases to surface/cell. Turning it off is the "content has arrived" moment; the frame does not jump. */
  active?: boolean;
  /** "fill" (default) covers the whole box. "frame" keeps the centre clear: the outer two cells follow the rule, the next three show only cells that die young, and nothing lives further in. */
  variant?: "fill" | "frame";
  /** "field" (default): the tiled soup at space/200 cells. "glider": one glider on a five by five tile at space/100 cells, for the Loader. */
  pattern?: "field" | "glider";
  /** The element to render. Default "div". */
  as?: ElementType;
  /** Extra class names, added after the component's own. */
  className?: string;
  /** Content drawn above the field. Text may sit on a still field, never on an active one. */
  children?: ReactNode;
};
export type CellFieldProps = CellFieldOwnProps & Omit<ComponentPropsWithoutRef<"div">, keyof CellFieldOwnProps>;

/**
 * A surface of square cells run by Conway's Game of Life. The frames are computed by the rule when the
 * system is built and played forward, then back; nothing is simulated in the page. Only live cells are
 * drawn, so it works on any surface. It replaces the skeleton and the shimmer, and doubles as a quiet
 * texture. Decoration: the field layer is hidden from assistive technology; a loading state also needs
 * words. The colour is a tint of the accent, not a status colour and not elevation. Set
 * --ht-cell-field-color to override the colour, as the Loader does.
 */
export function CellField({ active = false, variant = "fill", pattern = "field", as: Tag = "div", className, children, ...rest }: CellFieldProps) {
  return (
    <Tag className={["ht-cell-field", variant === "frame" ? "ht-cell-field--frame" : "", className ?? ""].filter(Boolean).join(" ")} data-active={active || undefined} {...rest}>
      <span className="ht-cell-field__layer" data-pattern={pattern} aria-hidden="true" />
      {children}
    </Tag>
  );
}
