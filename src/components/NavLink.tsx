import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { Icon } from "./Icon";

type NavLinkOwnProps = {
  /** Where the link goes. */
  href: string;
  /** The label: where it goes, not "Back". */
  children: ReactNode;
  /** An arrow showing direction: "before" the label for back, "after" it for forward. Never both; omit it for a plain link in a header or footer. */
  arrow?: "before" | "after";
  /** This is the current page: underlined, and marked aria-current for assistive technology. */
  current?: boolean;
  /** The element used for the link. Default "a". Pass your router's link (Next.js Link works as is) for client-side navigation. */
  linkComponent?: ElementType;
  /** Force a state, for docs and stories. The real states come from hover and keyboard focus. */
  state?: "hover" | "focus";
  /** Extra class names, added after the component's own. */
  className?: string;
};
export type NavLinkProps = NavLinkOwnProps & Omit<ComponentPropsWithoutRef<"a">, keyof NavLinkOwnProps>;

/**
 * A link that takes you somewhere else: back, forward, or to another page. The link colour with no
 * underline at rest; hover darkens and underlines; the current page is underlined and marked current;
 * focus shows the ring. Not a button: a button does something, a nav link goes somewhere. Made of Icon.
 */
export function NavLink({ href, children, arrow, current = false, linkComponent: LinkComponent = "a", state, className, ...rest }: NavLinkProps) {
  return (
    <LinkComponent className={["ht-nav-link", className ?? ""].filter(Boolean).join(" ")} href={href} aria-current={current ? "page" : undefined} data-ht-state={state} {...rest}>
      {arrow === "before" && <Icon name="arrow-left" decorative />}
      <span className="ht-nav-link__label">{children}</span>
      {arrow === "after" && <Icon name="arrow-right" decorative />}
    </LinkComponent>
  );
}
