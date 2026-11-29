import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageOpener } from "./PageOpener";
import { CardLayoutPage, ContentArrivingPage, LandingPage } from "./InAPage";
import { CellFieldSequence } from "../components/stories/sequence";
import { Card } from "../components/Card";
import { Grid } from "../components/Grid";
import { Stack } from "../components/Stack";

// The patterns are guidance on the docs site, built from the package's own components; these stories exist
// so the examples pass the accessibility checks in both themes like every component. The page-wide ones
// render without the padding decorator, as a page would.
const meta = {
  title: "Patterns/Page opener",
  component: PageOpener,
  parameters: { layout: "fullscreen", docs: { description: { component: "The strong introduction at the top of a landing page: a Back panel off the page's start edge, two bands of cells crossing its end edge, and the label, heading and intro between them. Guidance, not a package export: https://designsystem.holotekt.com/patterns/page-opener" } } },
} satisfies Meta<typeof PageOpener>;
export default meta;
type Story = StoryObj<typeof meta>;

const padded = (Story: () => React.ReactNode) => <div className="ht-page-grid" style={{ padding: "var(--ht-space-900) var(--ht-layout-page-margin)", minBlockSize: "100vh" }}><Story /></div>;
const page = (Story: () => React.ReactNode) => <div className="ht-page-grid" style={{ padding: "var(--ht-layout-page-margin) 0", minBlockSize: "100vh" }}><Story /></div>;

/** The pattern alone, at the container width. */
export const ThePattern: Story = { decorators: [padded] };
/** On a landing page: Top bar, the opener, the work list, Footer bar. */
export const InAPage: Story = { render: () => <LandingPage />, decorators: [page] };
/** At phone width: the shape is kept, smaller. */
export const Phone: Story = { render: () => <LandingPage />, decorators: [page], globals: { viewport: { value: "phone", isRotated: false } } };
/** Content arriving: the default tone moving, then quiet and still as the text fades in. */
export const ContentArriving: Story = { render: () => <CellFieldSequence><span className="ht-ui-body">The content has arrived; the field went still as it faded in.</span></CellFieldSequence>, decorators: [padded] };
/** Content arriving, in a page. */
export const ContentArrivingInAPage: Story = { render: () => <ContentArrivingPage />, decorators: [page] };
/** A card holding a layout: a Grid of three Stacks in a Card. */
export const CardHoldingALayout: Story = {
  decorators: [padded],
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
/** A card holding a layout, in a page. */
export const CardHoldingALayoutInAPage: Story = { render: () => <CardLayoutPage />, decorators: [page] };
