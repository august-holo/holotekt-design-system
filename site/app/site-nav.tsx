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

// The brand and all four links need 711px of bar, which the page container only gives above about 807px
// wide. A system component is never restyled from outside, so the site shows fewer links at smaller
// widths instead: all four above lg, the two main sections from md to lg, and none below md,
// where even the brand and one link do not fit. All three are in the HTML; CSS shows one, so only one
// banner landmark is ever exposed. Below lg, navigation is the home page and each page's back link.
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
      <div className={styles.medium}>{bar(NAV.slice(0, 2))}</div>
      <div className={styles.phone}>{bar([])}</div>
    </>
  );
}
