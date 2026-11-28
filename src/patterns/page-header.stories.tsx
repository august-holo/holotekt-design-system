import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "./PageHeader";

// Guidance on the docs site, built from the package's own components; the stories give the examples the
// accessibility checks in both themes like every component.
const meta = {
  title: "Patterns/Page header",
  component: PageHeader,
  parameters: { layout: "fullscreen", docs: { description: { component: "The quieter introduction at the top of an inner page. Guidance, not a package export: https://designsystem.holotekt.com/patterns/page-header" } } },
  decorators: [(Story) => <div style={{ padding: "var(--ht-space-900) var(--ht-layout-page-margin)" }}><Story /></div>],
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** With the field and the summary card: the page has facts worth stating up front. */
export const WithSummary: Story = { args: { layout: "summary" } };
/** With the field only: an inner page with nothing to state before reading. */
export const FieldOnly: Story = { args: { layout: "field" } };
/** Title only: a utility page, where the field is left off. */
export const TitleOnly: Story = { args: { layout: "title" } };
