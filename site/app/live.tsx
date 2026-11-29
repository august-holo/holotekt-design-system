// The live examples on the component pages: the real components from src/components, rendered on
// the page's dotted grid with sample content. Ids are listed in lib/pages.ts so the Markdown twin
// can describe each example without rendering it.
import type { ReactNode } from "react";
import type { LiveId } from "@/lib/pages";
import { AccentBar, BackPanel, Button, Card, CellField, Cluster, Container, Divider, FooterBar, Grid, Icon, Loader, NavLink, Pager, Section, Stack, Thumbnail, ThumbnailList, ThumbnailRow, TopBar } from "../../src/components";
import { BackPanelReveal, CellFieldSequence, PageOpener } from "./cell-field-sequence";
import { CardLayoutPage, ContentArrivingPage, InnerPage, LandingPage } from "../../src/patterns/InAPage";
import { PageHeader } from "../../src/patterns/PageHeader";
import { Box } from "../../src/components/stories/box";
import { SAMPLE_IMAGES, SAMPLE_ROWS } from "../../src/components/stories/samples";

const cardWidth = { maxWidth: "calc(var(--ht-layout-width-reading) / 2)" };
const CardBody = () => (
  <>
    <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>
      Label
    </span>
    <span className="ht-voice-human">A note in a person’s own words sits here.</span>
  </>
);
const rows = (state?: "hover" | "focus", at = 1) => SAMPLE_ROWS.map((r, i) => <ThumbnailRow key={r.href} {...r} state={i === at ? state : undefined} />);

const STATES = [undefined, "hover", "pressed", "focus"] as const;
const buttonRow = (kind: "primary" | "secondary") => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ht-gap-lg)", alignItems: "center" }}>
    {STATES.map((state) => (
      <Button key={state ?? "default"} kind={kind} state={state}>
        {state ? state[0].toUpperCase() + state.slice(1) : "Default"}
      </Button>
    ))}
    <Button kind={kind} disabled>
      Disabled
    </Button>
  </div>
);

const pagerPrevious = { href: "#evidence", title: "Building an evidence-based design foundation" };
const pagerNext = { href: "#flows", title: "Designing end-to-end user flows" };
const columns = [
  { title: "Problem", text: "Users abandoned the product mid-session at one point." },
  { title: "Approach", text: "A novel interaction at that point, tested in two rounds." },
  { title: "Result", text: "Shipped; abandonment at that step fell by a third." },
];

const fieldBox = { minBlockSize: "calc(var(--ht-space-900) * 1.5)", padding: "var(--ht-inset-lg)", flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" };
const frameBox = { minBlockSize: "calc(var(--ht-space-900) * 1.5)", flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }; // the frame pads itself

const panelCopy = (
  <Stack gap="sm">
    <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Back panel</span>
    <span className="ht-ui-body">Part of the sheet. No offset, no border, no shadow. The dots run over it.</span>
  </Stack>
);
const lede = "In our world of interwoven systems, what you see is just the beginning. I go deep into the dynamics, solve with structure, and design for complexity instead of around it. I support the journey end to end: building the systems that gather evidence, modelling how control works, drawing the screens, and staying with engineering until it ships.";
const diagram = (
  <svg viewBox="0 0 480 220" width="100%" role="img" aria-label="Diagram: four nodes in a loop, sense, model, decide, act" style={{ display: "block" }}>
    <rect width="480" height="220" fill="var(--ht-color-surface-panel)" />
    <defs><marker id="ht-live-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="currentColor" /></marker></defs>
    <g fill="none" stroke="currentColor" strokeWidth="1.5" markerEnd="url(#ht-live-arrow)" style={{ color: "var(--ht-color-text-primary)" }}><path d="M120 60 L300 60" /><path d="M360 90 L360 150" /><path d="M300 180 L120 180" /><path d="M80 150 L80 90" /></g>
    <g stroke="currentColor" strokeWidth="1.5" fill="none" style={{ color: "var(--ht-color-text-primary)" }}><circle cx="80" cy="60" r="28" /><circle cx="360" cy="60" r="28" /><circle cx="360" cy="180" r="28" /><circle cx="80" cy="180" r="28" /></g>
    <g fontFamily="var(--ht-ui-small-font-family)" fontSize="13" fill="var(--ht-color-text-primary)" textAnchor="middle"><text x="80" y="64">Sense</text><text x="360" y="64">Model</text><text x="360" y="184">Decide</text><text x="80" y="184">Act</text><text x="210" y="50">evidence</text><text x="210" y="200">intervention</text></g>
  </svg>
);
const photo = (
  <svg viewBox="0 0 480 220" width="100%" role="img" aria-label="A stand-in photograph: hills under an evening sky" style={{ display: "block" }}>
    <defs><linearGradient id="ht-live-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b7f99" /><stop offset="1" stopColor="#d8c7a8" /></linearGradient></defs>
    <rect width="480" height="220" fill="url(#ht-live-sky)" /><circle cx="380" cy="60" r="26" fill="#f3e3b0" /><path d="M0 170 Q120 110 240 160 T480 150 L480 220 L0 220 Z" fill="#2f3b2f" /><path d="M0 190 Q160 150 320 185 T480 180 L480 220 L0 220 Z" fill="#1e261e" />
  </svg>
);

// A sample mark for the Top bar: the system ships none.
const mark = <span style={{ display: "block", inlineSize: "100%", blockSize: "100%", background: "var(--ht-color-accent-default)" }} />;

export const LIVE: Record<LiveId, () => ReactNode> = {
  "cell-field-band": () => (
    <Stack gap="lg">
      <CellField style={{ inlineSize: "min(100%, 601px)", blockSize: "calc(var(--ht-space-200) * 4)" }} />
      <CellField anchored style={{ inlineSize: "min(100%, 601px)", blockSize: "calc(var(--ht-space-200) * 4)" }} />
    </Stack>
  ),
  "top-bar-default": () => <TopBar brand="Augustine von Trapp" brandHref="#" mark={mark} links={[{ href: "#contact", label: "Contact" }]} />,
  "top-bar-three-links": () => (
    <div style={{ overflowX: "clip" }}>
      <TopBar brand="Augustine von Trapp" brandHref="#" mark={mark} links={[{ href: "#work", label: "Work", current: true }, { href: "#writing", label: "Writing" }, { href: "#contact", label: "Contact" }]} />
    </div>
  ),
  "top-bar-no-mark": () => <TopBar brand="Augustine von Trapp" brandHref="#" links={[{ href: "#contact", label: "Contact" }]} />,
  "top-bar-control": () => (
    <div style={{ overflowX: "clip" }}>
      <TopBar brand="Augustine von Trapp" brandHref="#" mark={mark} links={[{ href: "#work", label: "Work" }, { href: "#contact", label: "Contact" }]} end={<button type="button" style={{ font: "inherit", color: "var(--ht-color-text-link)", background: "none", border: 0, padding: "var(--ht-space-50) 0", cursor: "pointer" }}>Theme</button>} />
    </div>
  ),
  "footer-bar-default": () => <FooterBar name="augustinevontrapp.com">Writing at creatingwithsystems.com</FooterBar>,
  "footer-bar-link": () => (
    <FooterBar name="augustinevontrapp.com">
      <a href="#writing">creatingwithsystems.com</a> · <a href="#source">Source on GitHub</a>
    </FooterBar>
  ),
  "back-panel-beside-card": () => (
    <Cluster gap="lg">
      <BackPanel padding="card" style={{ flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>{panelCopy}</BackPanel>
      <Card style={{ flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Card</span>
        <span className="ht-ui-body">An object on the sheet. It covers the dots.</span>
      </Card>
    </Cluster>
  ),
  "back-panel-nested": () => (
    <BackPanel padding="card" style={{ maxInlineSize: "var(--ht-layout-width-reading)" }}>
      <Stack gap="md">
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Step 2 · Model</span>
        <span className="ht-ui-body">The work of the step sits on the default panel: what was built, and what it showed.</span>
        <BackPanel tone="note" padding="card">
          <span className="ht-voice-human">And the person’s note sits on a note panel inside it, in their own words.</span>
        </BackPanel>
      </Stack>
    </BackPanel>
  ),
  "back-panel-tint": () => (
    <BackPanel tone="tint" padding="card" style={{ marginInlineStart: "calc(50% - 50vw)", paddingInlineStart: "calc(50vw - 50% + var(--ht-inset-lg))", paddingBlock: "var(--ht-space-600)" }}>
      <div style={{ maxInlineSize: "var(--ht-layout-width-reading)" }}>
        <Stack gap="sm">
          <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Summary</span>
          <span className="ht-voice-human">A band that stands apart from the white panels, running off the page’s start edge. The text stays aligned to the container.</span>
        </Stack>
      </div>
    </BackPanel>
  ),
  "back-panel-reveal": () => <BackPanelReveal />,
  "back-panel-figures": () => (
    <BackPanel tone="tint" padding="card">
      <Cluster gap="lg">
        <figure style={{ margin: 0, flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>{diagram}<figcaption className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)", marginBlockStart: "var(--ht-space-200)" }}>A diagram on its own surface/panel fill.</figcaption></figure>
        <figure style={{ margin: 0, flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>{photo}<figcaption className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)", marginBlockStart: "var(--ht-space-200)" }}>A photograph needs nothing.</figcaption></figure>
      </Cluster>
    </BackPanel>
  ),
  "back-panel-text": () => (
    <Cluster gap="lg">
      <BackPanel padding="card" style={{ flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>
        <Stack gap="sm"><span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>reading/body</span><p className="ht-reading-body" style={{ margin: 0 }}>{lede}</p></Stack>
      </BackPanel>
      <BackPanel padding="card" style={{ flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>
        <Stack gap="sm"><span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>ui/body</span><p className="ht-ui-body" style={{ margin: 0 }}>{lede}</p></Stack>
      </BackPanel>
    </Cluster>
  ),
  "back-panel-contexts": () => (
    <Cluster gap="lg">
      <BackPanel padding="card" style={{ flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}><span className="ht-ui-body">Directly on the page: the dots run over it.</span></BackPanel>
      <div style={{ transform: "translateX(0)", flex: "1 1 calc(var(--ht-layout-width-reading) / 2.5)" }}>
        <BackPanel padding="card"><span className="ht-ui-body">Inside transform: translateX(0): plain, by design.</span></BackPanel>
      </div>
    </Cluster>
  ),
  "page-opener-pattern": () => <PageOpener headingAs="p" />,
  "page-opener-in-page": () => <LandingPage headingAs="p" />,
  "page-opener-phone": () => (
    <div style={{ boxSizing: "border-box", inlineSize: "390px", maxInlineSize: "100%", ["--ht-layout-page-margin" as string]: "var(--ht-space-400)", paddingInline: "var(--ht-layout-page-margin)", paddingBlock: "var(--ht-space-600)", outline: "var(--ht-border-width-thin) dashed var(--ht-color-border-divider)" }}>
      <PageOpener headingAs="p" phone />
    </div>
  ),
  "page-header-in-page": () => <InnerPage headingAs="p" />,
  "content-arriving-in-page": () => <ContentArrivingPage headingAs="p" />,
  "card-layout-in-page": () => <CardLayoutPage headingAs="p" />,
  "page-header-rule": () => <PageHeader layout="rule" headingAs="p" />,
  "page-header-title": () => <PageHeader layout="title" headingAs="p" />,
  "cell-field-states": () => (
    <Cluster gap="lg">
      <CellField style={fieldBox} />
      <CellField active style={fieldBox} />
    </Cluster>
  ),
  "cell-field-edges": () => (
    <Stack gap="lg">
      <CellField variant="edge" active style={{ minBlockSize: "calc(var(--ht-space-900) * 2)" }}>
        <span className="ht-ui-body" style={{ display: "block", padding: "var(--ht-inset-lg)" }}>End, active: the field grows in from the end, full there and thinning out before it stops. The text sits in the clear two thirds.</span>
      </CellField>
      <CellField variant="edge" edge="start" style={{ minBlockSize: "calc(var(--ht-space-900) * 2)" }}>
        <span className="ht-ui-body" style={{ display: "block", padding: "var(--ht-inset-lg)" }}>Start, still: the text sits in the clear part.</span>
      </CellField>
    </Stack>
  ),
  "cell-field-colours": () => (
    <Cluster gap="lg">
      <CellField style={fieldBox} />
      <CellField tone="quiet" style={fieldBox}><span className="ht-ui-body">Quiet, with text</span></CellField>
      <CellField color="var(--ht-color-status-working-subtle)" style={fieldBox} />
      <CellField active color={["var(--ht-color-status-working-subtle)", "var(--ht-color-status-done-subtle)"]} style={fieldBox} />
    </Cluster>
  ),
  "cell-field-frame-padding": () => (
    <CellField variant="frame" style={{ inlineSize: "300px", blockSize: "140px" }}>
      <span className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)" }}>Inside the band</span>
    </CellField>
  ),
  "cell-field-frame": () => (
    <Cluster gap="lg">
      <CellField variant="frame" tone="quiet" style={frameBox}><span className="ht-ui-body">The centre is always clear; this one is the quiet tone.</span></CellField>
      <CellField variant="frame" active style={frameBox}><span className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)" }}>Loading figures</span></CellField>
    </Cluster>
  ),
  "cell-field-sequence": () => (
    <CellFieldSequence>
      <span className="ht-ui-body">The content has arrived; the field went still as it faded in.</span>
    </CellFieldSequence>
  ),
  "cell-field-texture": () => (
    <Card offset={false} style={cardWidth}>
      <CellField as="div" tone="quiet" style={{ margin: "calc(-1 * var(--ht-inset-lg))", padding: "var(--ht-inset-lg)", alignSelf: "stretch" }}>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Label</span>
        <p className="ht-voice-human" style={{ margin: "var(--ht-space-200) 0 0" }}>A note on a quiet texture.</p>
      </CellField>
    </Card>
  ),
  "loader": () => (
    <Cluster gap="lg">
      <Loader />
      <Loader label="Loading figures" />
      <Loader color="var(--ht-color-status-working-fill)" />
    </Cluster>
  ),
  "icon-arrows": () => (
    <Cluster gap="lg">
      <span style={{ color: "var(--ht-color-text-primary)" }}><Icon name="arrow-right" label="Next" /></span>
      <span style={{ color: "var(--ht-color-text-primary)" }}><Icon name="arrow-left" label="Previous" /></span>
      <span style={{ color: "var(--ht-color-text-secondary)" }}><Icon name="arrow-right" label="Next, in the secondary text colour" /></span>
    </Cluster>
  ),
  "icon-beside-label": () => (
    <span className="ht-ui-body" style={{ display: "inline-flex", alignItems: "center", gap: "var(--ht-gap-sm)", color: "var(--ht-color-text-secondary)" }}>
      Next piece <Icon name="arrow-right" decorative />
    </span>
  ),
  "nav-link-states": () => (
    <Cluster gap="lg">
      <NavLink href="#work">All work</NavLink>
      <NavLink href="#work" state="hover">All work (hovered)</NavLink>
      <NavLink href="#work" state="focus">All work (focused)</NavLink>
      <NavLink href="#work" current>Work (current)</NavLink>
    </Cluster>
  ),
  "nav-link-arrows": () => (
    <Cluster gap="lg">
      <NavLink href="#work" arrow="before">All work</NavLink>
      <NavLink href="#flows" arrow="after">Designing end-to-end user flows</NavLink>
    </Cluster>
  ),
  "pager-both": () => <Pager previous={pagerPrevious} next={pagerNext} />,
  "pager-sides": () => (
    <Stack gap="lg">
      <Pager previous={pagerPrevious} aria-label="Previous only" />
      <Pager next={pagerNext} aria-label="Next only" />
    </Stack>
  ),
  "card-layouts": () => (
    <Card offset={false}>
      <Grid>
        {columns.map((c) => (
          <Grid.Item key={c.title} span={4}>
            <Stack gap="sm">
              <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{c.title}</span>
              <span className="ht-ui-body">{c.text}</span>
            </Stack>
          </Grid.Item>
        ))}
      </Grid>
    </Card>
  ),
  "layout-container": () => (
    <Container>
      <Stack gap="md">
        <Box>Page width, with the page margin at the sides</Box>
        <Container width="reading"><Box>A reading Container nested inside: the measure, no margin of its own</Box></Container>
      </Stack>
    </Container>
  ),
  "layout-stack": () => (
    <Grid>
      {(["sm", "md", "lg", "section"] as const).map((gap) => (
        <Grid.Item key={gap} span={3}>
          <Stack gap={gap}><Box>{gap}</Box><Box>{gap}</Box><Box>{gap}</Box></Stack>
        </Grid.Item>
      ))}
    </Grid>
  ),
  "layout-cluster": () => (
    <Stack gap="lg">
      <Cluster><Button>Open the map</Button><Button kind="secondary">Save a copy</Button><Button kind="secondary">Share</Button></Cluster>
      <Cluster gap="lg" align="between"><span className="ht-ui-label">holotekt</span><Cluster as="ul" gap="lg"><li><a href="#work">Work</a></li><li><a href="#notes">Notes</a></li><li><a href="#about">About</a></li></Cluster></Cluster>
    </Stack>
  ),
  "layout-grid": () => (
    <Stack gap="lg">
      <Grid><Grid.Item span={9}><Box>span 9</Box></Grid.Item><Grid.Item span={3}><Box>span 3</Box></Grid.Item></Grid>
      <Grid collapse="lg"><Grid.Item span={4}><Box>span 4, collapse lg</Box></Grid.Item><Grid.Item span={4}><Box>span 4, collapse lg</Box></Grid.Item><Grid.Item span={4}><Box>span 4, collapse lg</Box></Grid.Item></Grid>
    </Stack>
  ),
  "layout-section": () => (
    <Stack gap="section">
      <Section heading="See my work" as="div" level={3}>
        <ThumbnailList aria-label="Selected work, in a section">{rows().slice(0, 2)}</ThumbnailList>
      </Section>
      <Section heading="Read the notes" as="div" level={3}>
        <Box>Content</Box>
      </Section>
    </Stack>
  ),
  "accent-bar": () => <AccentBar />,
  "accent-bar-heading": () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-gap-md)", alignItems: "flex-start" }}>
      <AccentBar />
      <h2 className="ht-heading-2">See my work</h2>
    </div>
  ),
  "button-states": () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-gap-lg)" }}>
      {buttonRow("primary")}
      {buttonRow("secondary")}
    </div>
  ),
  "button-link": () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ht-gap-lg)", alignItems: "center" }}>
      <Button href="#map">Open the map →</Button>
      <Button href="#map" kind="secondary" disabled>
        Open the map →
      </Button>
    </div>
  ),
  "card-offset-on": () => (
    <Card style={cardWidth}>
      <CardBody />
    </Card>
  ),
  "card-offset-off": () => (
    <Card offset={false} style={cardWidth}>
      <CardBody />
    </Card>
  ),
  "thumbnail-list": () => <ThumbnailList aria-label="Selected work">{rows()}</ThumbnailList>,
  "thumbnail-list-hover": () => <ThumbnailList aria-label="Selected work, one row hovered">{rows("hover")}</ThumbnailList>,
  "alignment-guide": () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-space-600)", position: "relative" }}>
      <span aria-hidden="true" style={{ position: "absolute", inset: "0 auto 0 0", borderLeft: "var(--ht-border-width-thin) dashed var(--ht-color-border-focus)" }} />
      <h2 style={{ margin: 0 }}>Selected work</h2>
      <Card style={cardWidth}>
        <CardBody />
      </Card>
      <ThumbnailList aria-label="Selected work, aligned">{rows()}</ThumbnailList>
    </div>
  ),
  "thumbnail-row": () => <ThumbnailRow {...SAMPLE_ROWS[0]} />,
  "thumbnail-row-hover": () => <ThumbnailRow {...SAMPLE_ROWS[0]} state="hover" />,
  "thumbnail-row-focus": () => <ThumbnailRow {...SAMPLE_ROWS[0]} state="focus" />,
  "thumbnail-states": () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--ht-gap-lg)" }}>
      <Thumbnail src={SAMPLE_IMAGES[0]} alt="At rest" />
      <Thumbnail src={SAMPLE_IMAGES[0]} alt="Hovered" state="hover" />
      <Thumbnail src={SAMPLE_IMAGES[0]} alt="Focused, as a link" href="#piece" state="focus" />
      <Thumbnail alt="Empty, before the image loads" />
    </div>
  ),
  "divider-hairline": () => <Divider />,
  "divider-strong": () => <Divider weight="strong" />,
};

export function Live({ id }: { id: LiveId }) {
  return <>{LIVE[id]()}</>;
}
