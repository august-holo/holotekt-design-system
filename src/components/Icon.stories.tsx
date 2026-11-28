import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon } from "./Icon";

const meta = {
  title: "Atoms/Icon", // level/title from levels.json; the component build checks it
  component: Icon,
  parameters: { docs: { description: { component: "A small drawn symbol on a 16 by 16 grid: the thick border weight, square ends, no fill, in the colour of the text around it. Beside a label it is decoration and hidden; on its own it needs a label, which the type requires. Usage guidance: https://designsystem.holotekt.com/components/icon" } } },
} satisfies Meta<typeof Icon>;
export default meta;
type Story = StoryObj<typeof meta>;

/** Arrow right, on its own, with its text name. */
export const ArrowRight: Story = { args: { name: "arrow-right", label: "Next" } };
/** Arrow left, on its own, with its text name. */
export const ArrowLeft: Story = { args: { name: "arrow-left", label: "Previous" } };
/** Beside a label: decorative, hidden from assistive technology, and in the text's colour. */
export const BesideALabel: Story = {
  args: { name: "arrow-right", decorative: true },
  render: (args) => (
    <span className="ht-ui-body" style={{ display: "inline-flex", alignItems: "center", gap: "var(--ht-gap-sm)", color: "var(--ht-color-text-secondary)" }}>
      Next piece <Icon {...args} />
    </span>
  ),
};
