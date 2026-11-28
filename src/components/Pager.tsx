import type { ElementType, MouseEventHandler } from "react";
import { NavLink } from "./NavLink";

/** One side of a Pager: where it goes and what it is called. */
export type PagerSide = {
  /** Where this side goes. */
  href: string;
  /** The title of where it goes, shown as the link. */
  title: string;
  /** The element used for the link. Default "a". Pass your router's link for client-side navigation. */
  linkComponent?: ElementType;
  /** Called when the link is clicked, for tracking. */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type PagerProps = {
  /** The previous item in the series. Leave it out at the first item; next keeps its side. */
  previous?: PagerSide;
  /** The next item in the series. Leave it out at the last item; previous keeps its side. */
  next?: PagerSide;
  /** The name of this navigation for assistive technology. Default "Previous and next". */
  "aria-label"?: string;
  /** Extra class names, added after the component's own. */
  className?: string;
};

/**
 * Previous and next, for moving through a series. Previous sits at the start, next at the end, each a
 * small "Previous" or "Next" over a Nav link showing the title of where it goes. On phones they stack,
 * next first. Navigation, not a call to action: no card, no button, no offset. Made of Nav link.
 */
export function Pager({ previous, next, "aria-label": label = "Previous and next", className }: PagerProps) {
  return (
    <nav className={["ht-pager", className ?? ""].filter(Boolean).join(" ")} aria-label={label}>
      {previous && (
        <div className="ht-pager__side ht-pager__side--previous">
          <span className="ht-pager__eyebrow">Previous</span>
          <NavLink href={previous.href} arrow="before" linkComponent={previous.linkComponent} onClick={previous.onClick} rel="prev">
            {previous.title}
          </NavLink>
        </div>
      )}
      {next && (
        <div className="ht-pager__side ht-pager__side--next">
          <span className="ht-pager__eyebrow">Next</span>
          <NavLink href={next.href} arrow="after" linkComponent={next.linkComponent} onClick={next.onClick} rel="next">
            {next.title}
          </NavLink>
        </div>
      )}
    </nav>
  );
}
