"use client";
// The site's Top bar: the system's own component, with the current section marked from the route and the
// theme toggle in its end slot. The mark is the site's own 16px accent square; the system ships no mark.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TopBar } from "../../src/components";
import { ThemeToggle } from "./theme-toggle";
import styles from "./shell.module.css";

const NAV = [
  { href: "/foundations", label: "Foundations" },
  { href: "/components", label: "Components" },
  { href: "/patterns", label: "Patterns" },
  { href: "/changelog", label: "Changelog" },
];

// The brand and these four links need about twice the room a 390 screen gives the bar, and a system
// component is never restyled from outside, so the site shows a different bar at phone width: the brand
// and the theme control, with no links. Both are in the HTML; CSS shows one. Navigation on a phone is
// then the home page's "What's inside" and each page's back link, until there is a navigation pattern.
export function SiteNav({ brand }: { brand: string }) {
  const path = usePathname() ?? "/";
  const bar = (links: typeof NAV) => (
    <TopBar
      brand={brand}
      brandHref="/"
      mark={<span className={styles.mark} />}
      links={links.map((n) => ({ ...n, current: path === n.href || path.startsWith(`${n.href}/`) }))}
      linkComponent={Link}
      end={<ThemeToggle className={styles.toggle} />}
    />
  );
  return (
    <>
      <div className={styles.wide}>{bar(NAV)}</div>
      <div className={styles.phone}>{bar([])}</div>
    </>
  );
}
