"use client";
// The home page's opener: the Page opener pattern, built from the same code the pattern page shows, with
// the site's own label, heading and links. The intro slot stays empty until there is an intro to put in it.
import Link from "next/link";
import { Cluster, NavLink } from "../../src/components";
import { PageOpener } from "../../src/patterns/PageOpener";

export function HomeOpener({ label, heading, links }: { label: string; heading: string; links: { text: string; href: string }[] }) {
  return (
    <PageOpener label={label} heading={heading} intro={null}>
      <Cluster gap="lg">
        {links.map((l) => (
          <NavLink key={l.href} href={l.href} arrow="after" linkComponent={Link}>
            {l.text}
          </NavLink>
        ))}
      </Cluster>
    </PageOpener>
  );
}
