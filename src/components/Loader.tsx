import type { CSSProperties } from "react";
import { CellField, cellColorValue, type CellColor } from "./CellField";

export type LoaderProps = {
  /** The words beneath the glider. Default "Loading"; say what is loading when you can ("Loading figures"). */
  label?: string;
  /** The glider's colour: one of the system's colour variables, or a range of two to four. Default accent/default. */
  color?: CellColor;
  /** Extra class names, added after the component's own. */
  className?: string;
};

/**
 * A small wait with no area to fill: one glider on a five by five Cell field in accent/default, with the
 * label beneath. Announced as a status; the cells are hidden. No box and no track. With reduced motion
 * the glider is still and the words carry it. Made of Cell field.
 */
export function Loader({ label = "Loading", color, className }: LoaderProps) {
  // The colour overrides the Loader's own defaults for both of the field's custom properties (the glider is always active).
  const style = color ? ({ "--ht-cell-field-color": cellColorValue(color), "--ht-cell-field-color-active": cellColorValue(color) } as CSSProperties) : undefined;
  return (
    <div className={["ht-loader", className ?? ""].filter(Boolean).join(" ")} role="status" style={style}>
      <CellField pattern="glider" active className="ht-loader__field" />
      <span className="ht-loader__label">{label}</span>
    </div>
  );
}
