import type { Meta, StoryObj } from "@storybook/react-vite";
import { CellField } from "./CellField";
import { CellFieldSequence } from "./stories/sequence";

const box = { minBlockSize: "calc(var(--ht-space-900) * 1.5)", padding: "var(--ht-inset-lg)" };

const meta = {
  title: "Atoms/Cell field", // level/title from levels.json; the component build checks it
  component: CellField,
  parameters: { docs: { description: { component: "A surface of small cells run by Conway's Game of Life: the frames are computed by the rule when the system is built and played forward, then back. Active it moves; still it stops on its frame. Two tones: default (surface/cell, nothing sits on it) and quiet (surface/cell-quiet, text may sit on it when still). Decoration, hidden from assistive technology. Usage guidance: https://designsystem.holotekt.com/components/cell-field" } } },
  args: { style: box },
} satisfies Meta<typeof CellField>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Still, default tone: stopped on its frame in surface/cell. Nothing sits on it. */
export const Still: Story = {};
/** Active, default tone: moving in surface/cell. */
export const Active: Story = { args: { active: true } };
/** Still, quiet tone: surface/cell-quiet, the only cell colour text may sit on. */
export const StillQuiet: Story = { args: { tone: "quiet", children: <span className="ht-ui-body">Text may sit on a quiet field that is still.</span> } };
/** Active, quiet tone: moving in surface/cell-quiet; no text while it moves. */
export const ActiveQuiet: Story = { args: { tone: "quiet", active: true } };
/** Frame, still: the outer band shows the rule, the inner band only cells that die young, the centre is clear. */
export const FrameStill: Story = { args: { variant: "frame", style: { minBlockSize: box.minBlockSize }, children: <span className="ht-ui-body">The centre is always clear.</span> } };
const band = { inlineSize: "100%", blockSize: "calc(var(--ht-space-200) * 4)" };
/** A band 4 cells tall, still: a slice of the tile that reads as a band, not the sparse top rows. */
export const Band: Story = { args: { style: band } };
/** The band, active: the same rows run through the loop. */
export const BandActive: Story = { args: { active: true, style: band } };
/** The band with anchored ends: a fixed 2 by 2 block flush with each end, at a width that is not a multiple of 8. */
export const BandAnchored: Story = { args: { anchored: true, style: { ...band, inlineSize: "301px" } } };
/** Anchored and active: the blocks stay while the cells between them run. */
export const BandAnchoredActive: Story = { args: { anchored: true, active: true, style: { ...band, inlineSize: "301px" } } };
/** Frame, quiet and still: the quiet tone in the bands, text in the clear centre. */
export const FrameQuiet: Story = { args: { variant: "frame", tone: "quiet", style: { minBlockSize: box.minBlockSize }, children: <span className="ht-ui-body">The quiet tone, still.</span> } };
/** Frame, active: a living border around a loading label. */
export const FrameActive: Story = { args: { variant: "frame", active: true, style: { minBlockSize: box.minBlockSize }, children: <span className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)" }}>Loading figures</span> } };
/** The sequence: the default tone moving for about a second, then quiet and still as the text fades in. */
export const ContentArrives: Story = {
  render: () => (
    <CellFieldSequence>
      <span className="ht-ui-body">The content has arrived; the field went still as it faded in.</span>
    </CellFieldSequence>
  ),
};
/** The sequence with the frame variant. */
export const ContentArrivesInAFrame: Story = {
  render: () => (
    <CellFieldSequence variant="frame">
      <span className="ht-ui-body">Loading never sat behind this text.</span>
    </CellFieldSequence>
  ),
};
/** The glider pattern, which the Loader uses: a five by five tile at space/100 cells, in the parent's colour. */
export const Glider: Story = { args: { pattern: "glider", active: true, style: { inlineSize: "calc(var(--ht-space-100) * 5)", blockSize: "calc(var(--ht-space-100) * 5)", "--ht-cell-field-color": "var(--ht-color-accent-default)" } as React.CSSProperties } };
/** One colour: a status role's subtle colour, for a field that belongs to something with that status. The colour overrides the tone. */
export const OneColour: Story = { args: { color: "var(--ht-color-status-working-subtle)", children: <span className="ht-ui-body">A field in status/working/subtle.</span> } };
/** A range: spread from the top left to the bottom right, each cell taking the colour at its position. */
export const Range: Story = { args: { active: true, activeColor: ["var(--ht-color-status-working-subtle)", "var(--ht-color-status-done-subtle)"] } };
/** A fill box that is not a multiple of the cell: partial cells show at the right and bottom edges (fill keeps the full box). */
export const OddSizeFill: Story = { args: { active: true, style: { inlineSize: "300px", blockSize: "100px" } } };
/** A frame box that is not a multiple of the cell: the layer is a whole number of cells and centred, so every side shows whole cells, and the padding holds the text. */
export const OddSizeFrame: Story = { args: { variant: "frame", active: true, style: { inlineSize: "300px", blockSize: "140px", padding: undefined, minBlockSize: undefined }, children: <span className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)" }}>Inside the band</span> } };
const edgeBox = { inlineSize: "min(100%, 600px)", minBlockSize: "calc(var(--ht-space-900) * 2)" };
const edgeText = <span className="ht-ui-body" style={{ display: "block", padding: "var(--ht-inset-lg)" }}>The text sits in the clear two thirds; the field grows in from one edge, full there and thinning out before it stops.</span>;
/** Edge, end (the default): alive at the end edge, three bands of falling density over a third of the box. */
export const EdgeEnd: Story = { args: { variant: "edge", active: true, style: edgeBox, children: edgeText } };
/** Edge, start. */
export const EdgeStart: Story = { args: { variant: "edge", edge: "start", active: true, style: edgeBox, children: edgeText } };
/** Edge, top: a reach of twelve cells above the content. */
export const EdgeTop: Story = { args: { variant: "edge", edge: "top", active: true, style: edgeBox, children: edgeText } };
/** Edge, bottom. */
export const EdgeBottom: Story = { args: { variant: "edge", edge: "bottom", active: true, style: edgeBox, children: edgeText } };
/** Edge, still: text sits in the clear part. */
export const EdgeStill: Story = { args: { variant: "edge", style: edgeBox, children: edgeText } };
/** Edge, quiet tone, active. */
export const EdgeQuiet: Story = { args: { variant: "edge", tone: "quiet", active: true, style: edgeBox, children: edgeText } };
/** At phone width, start and end behave as top with a reach of twelve cells. */
export const EdgePhone: Story = { ...EdgeEnd, globals: { viewport: { value: "phone", isRotated: false } } };
