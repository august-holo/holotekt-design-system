import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { NavLink } from "./NavLink";
import { RouterLink } from "./stories/router-link";

const meta = {
  title: "Atoms/Nav link", // level/title from levels.json; the component build checks it
  component: NavLink,
  parameters: { docs: { description: { component: "A link that takes you somewhere else: back, forward, or to another page. The link colour with no underline at rest; hover darkens and underlines; the current page is underlined and marked current. Not a button. Usage guidance: https://designsystem.holotekt.com/components/nav-link" } } },
  args: { href: "#work", children: "All work" },
} satisfies Meta<typeof NavLink>;
export default meta;
type Story = StoryObj<typeof meta>;

/** At rest: text/link, no underline. */
export const Default: Story = {};
/** Hovered: text/link-hover and underlined. */
export const Hover: Story = { parameters: { pseudo: { hover: true } } };
/** Keyboard focus: the focus ring outside the link. */
export const Focus: Story = { args: { state: "focus" } };
/** The current page: underlined and aria-current. */
export const Current: Story = { args: { current: true, children: "Work" } };
/** Going back: the arrow before the label. */
export const ArrowBefore: Story = { args: { arrow: "before" } };
/** Going on: the arrow after the label. */
export const ArrowAfter: Story = { args: { arrow: "after", children: "Designing end-to-end user flows" } };
/** Arrow before, hovered: the arrow takes the hover colour with the label. */
export const ArrowBeforeHover: Story = { args: { arrow: "before" }, parameters: { pseudo: { hover: true } } };
/** Through a router's link with a click handler. */
export const WithRouterLink: Story = { args: { arrow: "after", linkComponent: RouterLink, onClick: fn() } };
