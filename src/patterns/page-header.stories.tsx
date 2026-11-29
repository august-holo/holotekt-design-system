import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageHeader } from "./PageHeader";
import { InnerPage } from "./InAPage";

// Guidance on the docs site, built from the package's own components; the stories give the examples the
// accessibility checks in both themes like every component.
const meta = {
  title: "Patterns/Page header",
  component: PageHeader,
  parameters: { layout: "fullscreen", docs: { description: { component: "The quieter introduction at the top of an inner page: a back link, the title, and the field as a rule. Guidance, not a package export: https://designsystem.holotekt.com/patterns/page-header" } } },
  decorators: [(Story) => <div className="ht-page-grid" style={{ padding: "var(--ht-space-900) var(--ht-layout-page-margin)", minBlockSize: "100vh" }}><Story /></div>],
} satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The pattern: back link, title, and the field as a rule across the full width, with the hairline beneath. */
export const Rule: Story = { args: { layout: "rule" } };
/** Title only: a utility page, where the field is left off. */
export const TitleOnly: Story = { args: { layout: "title" } };
/** In a page: Top bar, the header, placeholder content, Footer bar. */
export const InAPage: Story = { render: () => <InnerPage />, decorators: [(Story) => <div className="ht-page-grid" style={{ padding: "var(--ht-layout-page-margin) 0", minBlockSize: "100vh" }}><Story /></div>] };
