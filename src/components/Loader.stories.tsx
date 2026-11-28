import type { Meta, StoryObj } from "@storybook/react-vite";
import { Loader } from "./Loader";

const meta = {
  title: "Molecules/Loader", // level/title from levels.json; the component build checks it
  component: Loader,
  parameters: { docs: { description: { component: "A small wait with no area to fill: one glider on a five by five Cell field in accent/default, the label beneath. A status for assistive technology; the cells are hidden. With reduced motion the glider is still and the words carry it. Usage guidance: https://designsystem.holotekt.com/components/loader" } } },
} satisfies Meta<typeof Loader>;
export default meta;
type Story = StoryObj<typeof meta>;

/** "Loading", the default. */
export const Default: Story = {};
/** Say what is loading when you can. */
export const Named: Story = { args: { label: "Loading figures" } };
/** In another colour: the glider takes a colour variable or a range. */
export const Colour: Story = { args: { color: "var(--ht-color-status-working-fill)", label: "Loading figures" } };
