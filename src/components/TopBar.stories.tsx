import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { TopBar } from "./TopBar";
import { RouterLink } from "./stories/router-link";

// A sample mark: the system ships none. Anything the size of the slot works.
const mark = <span style={{ display: "block", inlineSize: "100%", blockSize: "100%", background: "var(--ht-color-accent-default)" }} />;
const one = [{ href: "#contact", label: "Contact" }];
const three = [{ href: "#work", label: "Work", current: true }, { href: "#writing", label: "Writing" }, { href: "#contact", label: "Contact" }];

const meta = {
  title: "Molecules/Top bar", // level/title from levels.json; the component build checks it
  component: TopBar,
  parameters: { layout: "padded", docs: { description: { component: "The bar at the top of every page: brand at the start, links at the end, between two strong dividers. No surface, no box; it does not stick. The page's header landmark. Usage guidance: https://designsystem.holotekt.com/components/top-bar" } } },
  args: { brand: "Augustine von Trapp", brandHref: "#", mark, links: one },
} satisfies Meta<typeof TopBar>;
export default meta;
type Story = StoryObj<typeof meta>;

/** The default: mark, name, one link. */
export const Default: Story = {};
/** Three links, one current. */
export const ThreeLinksOneCurrent: Story = { args: { links: three } };
/** No mark. */
export const NoMark: Story = { args: { mark: undefined } };
/** At phone width it stays one row. */
export const Phone: Story = { args: { links: [{ href: "#work", label: "Work" }, { href: "#contact", label: "Contact" }] }, globals: { viewport: { value: "phone", isRotated: false } } };
/** With a control in the end slot, gap/lg after the last link. One control only. */
export const WithAControl: Story = { args: { links: three, end: <button type="button" style={{ font: "inherit", color: "var(--ht-color-text-link)", background: "none", border: 0, padding: "var(--ht-space-50) 0", cursor: "pointer" }}>Theme</button> } };
/** Through a router's link, brand included, with a click handler. */
export const WithRouterLink: Story = { args: { linkComponent: RouterLink, links: [{ href: "#work", label: "Work", onClick: fn() }, { href: "#contact", label: "Contact" }] } };
