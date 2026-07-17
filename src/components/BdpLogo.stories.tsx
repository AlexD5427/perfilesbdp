import type { Meta, StoryObj } from '@storybook/react';
import { BdpLogo } from '@/components/BdpLogo';

const meta: Meta<typeof BdpLogo> = {
  title: 'Marca/BdpLogo',
  component: BdpLogo,
};
export default meta;

type Story = StoryObj<typeof BdpLogo>;

export const Default: Story = {
  render: () => (
    <span className="grid place-items-center rounded-2xl bg-white/95 px-4 py-2 shadow-md">
      <BdpLogo className="h-10 w-auto" />
    </span>
  ),
};
