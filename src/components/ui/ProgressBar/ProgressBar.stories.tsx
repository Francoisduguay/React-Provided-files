import type { Meta, StoryObj } from '@storybook/react-vite'
import { ProgressBar } from './ProgressBar'

const meta = {
  title: 'UI/ProgressBar',
  component: ProgressBar,
  args: { label: 'Réalisé : 6 h', value: 6, max: 24 },
  decorators: [(Story) => <div style={{ maxWidth: 480 }}><Story /></div>],
} satisfies Meta<typeof ProgressBar>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}

export const Accent: Story = { args: { label: 'Planifié :', value: 18, max: 24, tone: 'accent' } }

export const Empty: Story = { args: { label: 'Réalisé : 0 h', value: 0 } }

export const Full: Story = { args: { label: 'Réalisé : 24 h', value: 24 } }
