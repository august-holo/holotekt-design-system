import type { Meta, StoryObj } from "@storybook/react-vite";
import { FooterBar } from "./FooterBar";

const meta = {
  title: "Molecules/Footer bar", // level/title from levels.json; the component build checks it
  component: FooterBar,
  parameters: { layout: "padded", docs: { description: { component: "The bar at the bottom of every page: a strong divider, the site's name at the start, one line at the end. Small, muted text; the line may hold one link. The page's footer landmark. Usage guidance: https://designsystem.holotekt.com/components/footer-bar" } } },
  args: { name: "augustinevontrapp.com", children: "Writing at creatingwithsystems.com" },
} satisfies Meta<typeof FooterBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The default: name at the start, one line at the end. */
export const Default: Story = {};
/** The line at the end holding one link. */
export const WithALink: Story = { args: { children: <>Writing at <a href="#writing">creatingwithsystems.com</a></> } };
/** Two links in the line, the most it takes. */
export const WithTwoLinks: Story = { args: { children: <><a href="#writing">creatingwithsystems.com</a> · <a href="#source">Source on GitHub</a></> } };
/** Name only. */
export const NameOnly: Story = { args: { children: undefined } };
/** At phone width the texts stack, name first. */
export const Phone: Story = { globals: { viewport: { value: "phone", isRotated: false } } };
