import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageOpener } from "./PageOpener";
import { CellFieldSequence } from "../components/stories/sequence";
import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import { Stack } from "../components/Stack";

// The patterns are guidance on the docs site, built from the package's own components; these stories exist
// so the examples pass the accessibility checks in both themes like every component.
const meta = {
  title: "Patterns/Page opener",
  component: PageOpener,
  parameters: { layout: "fullscreen", docs: { description: { component: "The strong introduction at the top of a landing page. Guidance, not a package export: https://designsystem.holotekt.com/patterns/page-opener" } } },
  decorators: [(Story) => <div style={{ padding: "var(--ht-space-900) var(--ht-layout-page-margin)" }}><Story /></div>],
} satisfies Meta<typeof PageOpener>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Band: a strip of field across the top, text beneath. */
export const Band: Story = { args: { layout: "band" } };
/** Frame: the content inside a frame of cells. */
export const Frame: Story = { args: { layout: "frame" } };
/** Edge: the field grows in from one side; on phones it becomes the band by itself. */
export const Edge: Story = { args: { layout: "edge" } };
/** Content arriving: an active field going still as the text fades in. */
export const ContentArriving: Story = { render: () => <CellFieldSequence><span className="ht-ui-body">The content has arrived; the field went still as it faded in.</span></CellFieldSequence> };
/** A card holding a layout: a Grid of three Stacks in a Card. */
export const CardHoldingALayout: Story = {
  render: () => (
    <Card offset={false}>
      <Grid>
        {["Problem", "Approach", "Result"].map((t) => (
          <Grid.Item key={t} span={4}>
            <Stack gap="sm">
              <span className="ht-ui-label" style={{ color: "var(--ht-color-text-muted)" }}>{t}</span>
              <span className="ht-ui-body">One line of the fact.</span>
            </Stack>
          </Grid.Item>
        ))}
      </Grid>
    </Card>
  ),
};
