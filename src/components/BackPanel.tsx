import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type BackPanelOwnProps = {
  /** The fill, one of three: "default" is surface/panel, for the work; "tint" is surface/panel-tint, a pale blue-grey for a band that should stand apart, such as a summary; "note" is surface/panel-note, a soft yellow for a note in a person's own words. Decoration, not status. The set stops at three. */
  tone?: "default" | "tint" | "note";
  /** Space between the panel's edge and its content: "none" (default), or "card" for the Card's inset (inset/lg). */
  padding?: "none" | "card";
  /** The element to render. Default "div"; "section" or "aside" when the panel is one. */
  as?: ElementType;
  /** Extra class names, added after the component's own. */
  className?: string;
  /** The panel's content. It is untouched: the dots run over the panel's fill, not over the content. */
  children?: ReactNode;
};
export type BackPanelProps = BackPanelOwnProps & Omit<ComponentPropsWithoutRef<"div">, keyof BackPanelOwnProps>;

/**
 * A region of the page's own plane in a different colour. The page's background (the dots) runs over
 * it, so it reads as part of the sheet, not an object placed on it: no offset, no border, no shadow, and
 * it may run off the page's edge. It holds content and sizes to it, in normal flow. It paints only its
 * fill, one step below the page's background layer (base.css or .ht-page-grid); inside any ancestor that
 * forms a stacking context the fill rises above that layer and the panel is plain, which is why a panel
 * sits directly on the page. A Back panel may sit inside another (a note inside a step): both fills stay
 * below the dots. A Card is the other thing: an object on the sheet.
 */
export function BackPanel({ tone = "default", padding = "none", as: Tag = "div", className, children, ...rest }: BackPanelProps) {
  return (
    <Tag className={["ht-back-panel", className ?? ""].filter(Boolean).join(" ")} data-tone={tone === "default" ? undefined : tone} data-padding={padding === "card" ? "card" : undefined} {...rest}>
      {children}
    </Tag>
  );
}
