import type { Meta, StoryObj } from "@storybook/react-vite";
import { BackPanel } from "./BackPanel";
import { Card } from "./Card";
import { BackPanelReveal } from "./stories/reveal";

// Storybook renders without the base, so these stories put the page's dotted layer on the canvas with the
// .ht-page-grid utility, the way a site without the base would.
const meta = {
  title: "Atoms/Back panel",
  component: BackPanel,
  parameters: { docs: { description: { component: "A region of the page's own plane in a different colour: the page's dots run over it, so it reads as part of the sheet, not an object on it. Usage guidance: https://designsystem.holotekt.com/components/back-panel" } } },
  decorators: [(Story) => <div className="ht-page-grid" style={{ padding: "var(--ht-space-700)", margin: "calc(-1 * var(--ht-space-400))" }}><Story /></div>],
  args: {
    padding: "card",
    children: (
      <>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)", display: "block", marginBlockEnd: "var(--ht-space-200)" }}>Back panel</span>
        <span className="ht-ui-body">Part of the sheet. No offset, no border, no shadow. The dots run over it.</span>
      </>
    ),
    style: { maxWidth: "calc(var(--ht-layout-width-reading) / 2)" },
  },
} satisfies Meta<typeof BackPanel>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The default tone, surface/panel, with the Card's padding. */
export const Default: Story = {};
/** The tint tone, surface/panel-tint: a band that stands apart from the white panels. */
export const Tint: Story = { args: { tone: "tint" } };
/** The note tone, surface/panel-note: a soft yellow for a note in a person's own words. */
export const Note: Story = { args: { tone: "note", children: <span className="ht-voice-human">A note in a person’s own words sits here.</span> } };
/** A note panel nested in a default panel: both fills stay below the dots. */
export const Nested: Story = {
  render: () => (
    <BackPanel padding="card" style={{ maxWidth: "var(--ht-layout-width-reading)" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-gap-md)" }}>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Step 2 · Model</span>
        <span className="ht-ui-body">The work of the step sits on the default panel.</span>
        <BackPanel tone="note" padding="card"><span className="ht-voice-human">And the person’s note sits on a note panel inside it.</span></BackPanel>
      </div>
    </BackPanel>
  ),
};
/** The decision note as the docs site builds it: a label over the note at the reading width. The site renders this only where a note exists in the content. */
export const DecisionNote: Story = {
  args: { tone: "note", padding: "card", style: { maxWidth: "none" } },
  render: (args) => (
    <BackPanel {...args}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--ht-space-200)" }}>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Decision note</span>
        <p className="ht-voice-human" style={{ margin: 0, maxInlineSize: "var(--ht-layout-width-reading)" }}>Placeholder: why this was chosen, what was tried and rejected, and what would change the decision.</p>
      </div>
    </BackPanel>
  ),
};
/** No padding: the panel is exactly its content's box. */
export const NoPadding: Story = { args: { padding: "none" } };
/** Beside a Card: the panel is part of the sheet, the card an object on it. */
export const BesideACard: Story = {
  render: (args) => (
    <div style={{ display: "flex", gap: "var(--ht-gap-lg)", alignItems: "flex-start", flexWrap: "wrap" }}>
      <BackPanel {...args} style={{ flex: "1 1 240px" }} />
      <Card style={{ flex: "1 1 240px" }}>
        <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>Card</span>
        <span className="ht-ui-body">An object on the sheet. It covers the dots.</span>
      </Card>
    </div>
  ),
};
/** Inside an ancestor with a transform: the fill paints above the page's layer and the panel is plain. Nothing misaligns. */
export const InsideAStackingContext: Story = { render: (args) => <div style={{ transform: "translateX(0)" }}><BackPanel {...args}>Inside transform: translateX(0). Plain, by design.</BackPanel></div> };
/** The working reveal: the content inside the panel animates; the panel never moves, so the dots never leave it. */
export const Reveal: Story = { render: () => <BackPanelReveal /> };
