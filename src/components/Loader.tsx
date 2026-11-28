import { CellField } from "./CellField";

export type LoaderProps = {
  /** The words beneath the glider. Default "Loading"; say what is loading when you can ("Loading figures"). */
  label?: string;
  /** Extra class names, added after the component's own. */
  className?: string;
};

/**
 * A small wait with no area to fill: one glider on a five by five Cell field in accent/default, with the
 * label beneath. Announced as a status; the cells are hidden. No box and no track. With reduced motion
 * the glider is still and the words carry it. Made of Cell field.
 */
export function Loader({ label = "Loading", className }: LoaderProps) {
  return (
    <div className={["ht-loader", className ?? ""].filter(Boolean).join(" ")} role="status">
      <CellField pattern="glider" active className="ht-loader__field" />
      <span className="ht-loader__label">{label}</span>
    </div>
  );
}
