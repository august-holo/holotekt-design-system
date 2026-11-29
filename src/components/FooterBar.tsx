import type { ReactNode } from "react";
import { Divider } from "./Divider";

export type FooterBarProps = {
  /** The site's name, at the start. */
  name: string;
  /** The one line at the end. It may contain up to two links. */
  children?: ReactNode;
  /** Extra class names, added after the component's own. */
  className?: string;
};

/**
 * The bar at the bottom of every page: a strong divider above, the site's name at the start, one line at
 * the end, gap/md apart. Both texts are small (ui/meta) and muted; the line may hold one link. It spans
 * its container and sits on the page background. On phones the two texts stack, name first. It is the
 * page's footer landmark, so place it directly in the page, outside main. Made of Divider.
 */
export function FooterBar({ name, children, className }: FooterBarProps) {
  return (
    <footer className={["ht-footer-bar", className ?? ""].filter(Boolean).join(" ")}>
      <Divider weight="strong" decorative />
      <div className="ht-footer-bar__bar">
        <span className="ht-footer-bar__name">{name}</span>
        {children !== undefined && children !== null && <span className="ht-footer-bar__line">{children}</span>}
      </div>
    </footer>
  );
}
