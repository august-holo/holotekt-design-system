import Link from "next/link";
import { AccentBar, BackPanel, Button, Card, CellField, Cluster, Container, Divider, FooterBar, Grid, Loader, NavLink, Pager, Section, Stack, TopBar } from "holotekt-design-system/components";
import { Rows } from "./rows";

export default function Page() {
  return (
    <Container>
    <TopBar brand="Consumer fixture" mark={<span style={{ display: "block", inlineSize: "100%", blockSize: "100%", background: "var(--ht-color-accent-default)" }} />} links={[{ href: "/", label: "Home", current: true }, { href: "/work", label: "Work" }]} linkComponent={Link} className="fixture-top-bar" />
    <Container as="main" className="fixture-main">
      <Stack gap="section">
        <Stack gap="lg" className="fixture-stack">
          <AccentBar />
          <h2>Work</h2>
          <Card as="aside" id="card-on">
            <span>Installed from the design system by git ref.</span>
          </Card>
          <Divider weight="strong" />
          <Card offset={false} id="card-off">
            <span>The same card without the offset.</span>
          </Card>
          <Divider weight="strong" />
          <BackPanel padding="card" className="fixture-panel">
            <span>A back panel on the grid: the page’s dots run over it.</span>
          </BackPanel>
          <BackPanel padding="card" tone="tint" className="fixture-panel-tint" style={{ marginInlineStart: "13px" }}>
            <span>A tinted back panel, 13px off the grid.</span>
          </BackPanel>
          <BackPanel padding="card" className="fixture-panel-outer">
            <span>A step panel…</span>
            <BackPanel tone="note" padding="card" className="fixture-panel-note" style={{ marginBlockStart: "16px" }}>
              <span>…with a note panel nested inside it.</span>
            </BackPanel>
          </BackPanel>
          <div style={{ transform: "translateX(0)" }}>
            <BackPanel padding="card" className="fixture-panel-transformed">
              <span>Inside a transformed ancestor: plain, by design.</span>
            </BackPanel>
          </div>
          <Divider weight="strong" />
          <Cluster gap="lg" className="fixture-nav">
            <NavLink href="/work" arrow="before" linkComponent={Link}>
              All work
            </NavLink>
            <NavLink href="/" current>
              Home
            </NavLink>
          </Cluster>
          <Pager
            previous={{ href: "/one", title: "One piece of work", linkComponent: Link }}
            next={{ href: "/two", title: "Another piece of work", linkComponent: Link }}
            className="fixture-pager"
          />
          <Cluster gap="md">
            <Button>Do the thing</Button>
            <Button kind="secondary" href="/two" linkComponent={Link}>
              Go to two →
            </Button>
          </Cluster>
          <Rows />
        </Stack>
        <CellField active className="fixture-field-active" style={{ inlineSize: "256px", blockSize: "128px" }} />
        <CellField tone="quiet" className="fixture-field-still" style={{ inlineSize: "256px", blockSize: "128px", padding: "16px" }}>
          <span className="fixture-field-text">Text on a quiet field that is still</span>
        </CellField>
        <CellField active tone="quiet" className="fixture-field-quiet-active" style={{ inlineSize: "256px", blockSize: "64px" }} />
        <CellField className="fixture-field-short" style={{ inlineSize: "min(100%, 512px)", blockSize: "32px" }} />
        <CellField anchored className="fixture-field-rule" style={{ inlineSize: "301px", blockSize: "32px" }} />
        <CellField variant="frame" active className="fixture-field-frame" style={{ inlineSize: "256px", blockSize: "128px" }} />
        <CellField active className="fixture-field-odd" style={{ inlineSize: "300px", blockSize: "100px" }} />
        <CellField variant="frame" className="fixture-field-odd-frame" style={{ inlineSize: "300px", blockSize: "140px" }}>
          <span className="fixture-frame-text">Inside the band</span>
        </CellField>
        <CellField className="fixture-field-colour" color="var(--ht-color-status-working-subtle)" style={{ inlineSize: "256px", blockSize: "64px" }} />
        <CellField className="fixture-field-range" color={["var(--ht-color-status-working-subtle)", "var(--ht-color-status-done-subtle)"]} style={{ inlineSize: "256px", blockSize: "128px" }} />
        <Loader className="fixture-loader-colour" color="var(--ht-color-status-working-fill)" />
        <CellField variant="edge" className="fixture-field-edge" style={{ inlineSize: "300px", blockSize: "200px" }}>
          <span className="fixture-edge-text">In the clear part</span>
        </CellField>
        <Loader className="fixture-loader" />
        <Grid className="fixture-grid">
          <Grid.Item span={8}>
            <div>Eight columns</div>
          </Grid.Item>
          <Grid.Item span={4}>
            <div>Four columns</div>
          </Grid.Item>
        </Grid>
        <Grid collapse="lg" className="fixture-grid-lg">
          <Grid.Item span={9}>
            <div>Nine, collapsing at lg</div>
          </Grid.Item>
          <Grid.Item span={3}>
            <div>Three, collapsing at lg</div>
          </Grid.Item>
        </Grid>
        <Container width="reading" className="fixture-reading">
          <p>A reading Container nested in the page Container.</p>
        </Container>
        <Stack gap="section" className="fixture-sections">
          <Section heading="A section" level={3} id="fixture-section">
            <p>Content in the section.</p>
          </Section>
          <Section heading="Another section" level={3}>
            <p>Content in the next section.</p>
          </Section>
        </Stack>
      </Stack>
    </Container>
    <FooterBar name="fixture.test" className="fixture-footer-bar">Writing at <Link href="/writing">the blog</Link></FooterBar>
    </Container>
  );
}
