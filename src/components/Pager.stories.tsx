import type { Meta, StoryObj } from "@storybook/react-vite";
import { fn } from "storybook/test";
import { Pager } from "./Pager";
import { RouterLink } from "./stories/router-link";

const previous = { href: "#evidence", title: "Building an evidence-based design foundation" };
const next = { href: "#flows", title: "Designing end-to-end user flows" };

const meta = {
  title: "Molecules/Pager", // level/title from levels.json; the component build checks it
  component: Pager,
  parameters: { docs: { description: { component: "Previous and next, for moving through a series: each a small label over a Nav link with the title of where it goes. Either side may be absent; on phones they stack, next first. Navigation, not a call to action. Usage guidance: https://designsystem.holotekt.com/components/pager" } } },
  args: { previous, next },
} satisfies Meta<typeof Pager>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Both sides. */
export const Both: Story = {};
/** At the last item: previous only, on its side. */
export const PreviousOnly: Story = { args: { next: undefined } };
/** At the first item: next only, on its side. */
export const NextOnly: Story = { args: { previous: undefined } };
/** At phone width the sides stack, next first. */
export const Phone: Story = { globals: { viewport: { value: "phone", isRotated: false } } };
/** Through a router's link with click handlers. */
export const WithRouterLink: Story = { args: { previous: { ...previous, linkComponent: RouterLink, onClick: fn() }, next: { ...next, linkComponent: RouterLink, onClick: fn() } } };
