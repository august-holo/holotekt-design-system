"use client";
// The patterns shown on whole pages (client, because the content-arriving sequence keeps a little state): Top bar, the pattern, the next section or placeholder content, and the
// Footer bar, at normal spacing. A pattern that looks right alone can sit badly on a page, so each pattern
// page shows one of these. For the docs site and the stories; products write their own pages.
import type { ReactNode } from "react";
import { Card, Container, FooterBar, Grid, Stack, ThumbnailList, ThumbnailRow, TopBar } from "../components";
import { SAMPLE_ROWS } from "../components/stories/samples";
import { CellFieldSequence } from "../components/stories/sequence";
import { PageOpener } from "./PageOpener";
import { PageHeader } from "./PageHeader";

type HeadingAs = "h1" | "h2" | "p";
const mark = <span style={{ display: "block", inlineSize: "100%", blockSize: "100%", background: "var(--ht-color-accent-default)" }} />;
// Two links, as the Figma phone sample has: this name and three links do not fit on one row at 390 wide.
const links = (current?: string) => ["Work", "Contact"].map((l) => ({ href: `#${l.toLowerCase()}`, label: l, current: l === current }));

/** The page's chrome around a pattern: Top bar above, Footer bar below, a section gap between. */
function Page({ current, children }: { current?: string; children: ReactNode }) {
  return (
    <Container>
      <Stack gap="section">
        <TopBar brand="Augustine von Trapp" brandHref="#" mark={mark} links={links(current)} />
        {children}
        <FooterBar name="augustinevontrapp.com">Writing at creatingwithsystems.com</FooterBar>
      </Stack>
    </Container>
  );
}

/** A heading for the next section, in heading/1; a p on the docs page so the page keeps its own headings. */
const SectionHeading = ({ as: Tag, children }: { as: HeadingAs; children: ReactNode }) => <Tag className="ht-heading-1" style={{ margin: 0, color: "var(--ht-color-text-primary)" }}>{children}</Tag>;

/** A block standing in for the page's own content. */
const Placeholder = ({ height, label = "Page content" }: { height: string; label?: string }) => (
  <div style={{ minBlockSize: height, background: "var(--ht-color-surface-sunken)", padding: "var(--ht-inset-lg)" }}>
    <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{label}</span>
  </div>
);

/** The landing page: Top bar, Page opener, the work list, Footer bar. */
export function LandingPage({ headingAs = "h1" }: { headingAs?: HeadingAs }) {
  const next: HeadingAs = headingAs === "p" ? "p" : "h2";
  return (
    <Page>
      <PageOpener headingAs={headingAs} />
      <Stack gap="lg">
        <SectionHeading as={next}>See my work</SectionHeading>
        <ThumbnailList aria-label="Selected work">{SAMPLE_ROWS.map((r) => <ThumbnailRow key={r.href} {...r} />)}</ThumbnailList>
      </Stack>
    </Page>
  );
}

/** An inner page: Top bar, Page header, placeholder content, Footer bar. */
export function InnerPage({ headingAs = "h1" }: { headingAs?: HeadingAs }) {
  return (
    <Page current="Work">
      <Stack gap="lg">
        <PageHeader headingAs={headingAs} />
        <Placeholder height="calc(var(--ht-space-900) * 1.5)" label="Page content: whatever the page needs first (an intro, facts, a summary)" />
        <Placeholder height="calc(var(--ht-space-900) * 3.5)" />
        <Placeholder height="calc(var(--ht-space-900) * 3.5)" />
      </Stack>
    </Page>
  );
}

/** A page with an area still arriving: Top bar, Page header, the Content arriving area, Footer bar. */
export function ContentArrivingPage({ headingAs = "h1" }: { headingAs?: HeadingAs }) {
  return (
    <Page current="Work">
      <Stack gap="lg">
        <PageHeader headingAs={headingAs} />
        <CellFieldSequence>
          <span className="ht-reading-body" style={{ color: "var(--ht-color-text-primary)" }}>The content has arrived: the field switched to the quiet tone and stopped as this faded in.</span>
        </CellFieldSequence>
        <Placeholder height="calc(var(--ht-space-900) * 3.5)" />
      </Stack>
    </Page>
  );
}

/** A page holding grouped facts: Top bar, Page header, a card holding a layout, Footer bar. */
export function CardLayoutPage({ headingAs = "h1" }: { headingAs?: HeadingAs }) {
  const facts = [
    { title: "Problem", text: "Users abandoned the product mid-session at one point." },
    { title: "Approach", text: "A novel interaction at that point, tested in two rounds." },
    { title: "Result", text: "Shipped; abandonment at that step fell by a third." },
  ];
  return (
    <Page current="Work">
      <Stack gap="lg">
        <PageHeader headingAs={headingAs} />
        <Card offset={false}>
          <Grid>
            {facts.map((c) => (
              <Grid.Item key={c.title} span={4}>
                <Stack gap="sm">
                  <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{c.title}</span>
                  <span className="ht-ui-body">{c.text}</span>
                </Stack>
              </Grid.Item>
            ))}
          </Grid>
        </Card>
        <Placeholder height="calc(var(--ht-space-900) * 3.5)" />
      </Stack>
    </Page>
  );
}
