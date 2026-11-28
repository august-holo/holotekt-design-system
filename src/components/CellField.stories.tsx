import type { Meta, StoryObj } from "@storybook/react-vite";
import { CellField } from "./CellField";
import { CellFieldSequence } from "./stories/sequence";

const box = { minBlockSize: "calc(var(--ht-space-900) * 1.5)", padding: "var(--ht-inset-lg)" };

const meta = {
  title: "Atoms/Cell field", // level/title from levels.json; the component build checks it
  component: CellField,
  parameters: { docs: { description: { component: "A surface of small cells run by Conway's Game of Life: the frames are computed by the rule when the system is built and played forward, then back. Active it moves in surface/cell-active; still it stops on its frame in surface/cell. Decoration, hidden from assistive technology. Usage guidance: https://designsystem.holotekt.com/components/cell-field" } } },
  args: { style: box },
} satisfies Meta<typeof CellField>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Still: stopped on its frame, in surface/cell. Text may sit on it. */
export const Still: Story = { args: { children: <span className="ht-ui-body">Text may sit on a still field.</span> } };
/** Active: moving, in surface/cell-active. No text sits on it. */
export const Active: Story = { args: { active: true } };
/** Frame, still: the outer band shows the rule, the inner band only cells that die young, the centre is clear. */
export const FrameStill: Story = { args: { variant: "frame", children: <span className="ht-ui-body">The centre is always clear.</span> } };
/** Frame, active: a living border around a loading label. */
export const FrameActive: Story = { args: { variant: "frame", active: true, children: <span className="ht-ui-small" style={{ color: "var(--ht-color-text-muted)" }}>Loading figures</span> } };
/** The sequence: active for about a second, then still as the text fades in. */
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
/** A box that is not a multiple of the cell: partial cells show at the right and bottom edges. */
export const OddSize: Story = { args: { active: true, style: { inlineSize: "300px", blockSize: "100px" } } };
