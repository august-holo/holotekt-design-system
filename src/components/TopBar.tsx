import type { ElementType, MouseEventHandler, ReactNode } from "react";
import { Divider } from "./Divider";
import { NavLink } from "./NavLink";

/** One of the site's few main pages, as a link in the Top bar. */
export type TopBarLink = {
  /** Where it goes. */
  href: string;
  /** The page's name. */
  label: string;
  /** This is the current page: underlined, and marked aria-current. */
  current?: boolean;
  /** Called when the link is clicked, for tracking. */
  onClick?: MouseEventHandler<HTMLAnchorElement>;
};

export type TopBarProps = {
  /** The site's name, set in ui/label. It links to the home page. */
  brand: string;
  /** Where the brand links. Default "/". */
  brandHref?: string;
  /** An optional mark before the name: a slot the size of space/400, filled by what is passed. The system ships no mark. */
  mark?: ReactNode;
  /** The site's few main pages, at the end of the bar. More than about five is too many: that needs a navigation pattern the system does not have. With none, the bar is the brand and the control, and no navigation landmark is rendered. */
  links: TopBarLink[];
  /** One control after the links, gap/lg from the last one: the site's theme toggle, a search button. One only, and nothing that belongs in the links. */
  end?: ReactNode;
  /** The name of the navigation landmark for assistive technology. Default "Site". */
  "aria-label"?: string;
  /** The element used for every link, the brand included. Default "a". Pass your router's link (Next.js Link works as is) for client-side navigation. */
  linkComponent?: ElementType;
  /** Extra class names, added after the component's own. */
  className?: string;
};

/**
 * The bar at the top of every page: who this is, and where else to go. Brand at the start, links at the
 * end, between two strong dividers, gap/md from each; the brand and the links are indented space/400 from
 * the ends of the lines. One control may follow the links in the end slot. It spans its container and sits on the page background: no surface, no box, no
 * shadow, and it does not stick. On phones it stays one row. It is the page's header landmark and the
 * links are a navigation landmark, so place it directly in the page, outside main. Made of Nav link and
 * Divider.
 */
export function TopBar({ brand, brandHref = "/", mark, links, end, "aria-label": label = "Site", linkComponent: LinkComponent = "a", className }: TopBarProps) {
  return (
    <header className={["ht-top-bar", className ?? ""].filter(Boolean).join(" ")}>
      <Divider weight="strong" decorative />
      <div className="ht-top-bar__bar">
        <LinkComponent href={brandHref} className="ht-top-bar__brand">
          {mark && <span className="ht-top-bar__mark" aria-hidden="true">{mark}</span>}
          <span className="ht-top-bar__name">{brand}</span>
        </LinkComponent>
        <div className="ht-top-bar__end">
          {links.length > 0 && (
            <nav aria-label={label}>
              <ul className="ht-top-bar__links">
                {links.map((l) => (
                  <li key={l.href + l.label}>
                    <NavLink href={l.href} current={l.current} linkComponent={LinkComponent} onClick={l.onClick}>
                      {l.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {end}
        </div>
      </div>
      <Divider weight="strong" decorative />
    </header>
  );
}
