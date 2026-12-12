import type { Meta, StoryObj } from '@storybook/react-vite'
import { HOURS } from '../fixtures'
import { HoursCard } from './HoursCard'

const meta = {
  title: 'Timetable/HoursCard',
  component: HoursCard,
  args: { hours: HOURS },
  decorators: [(Story) => <div style={{ maxWidth: 720 }}><Story /></div>],
} satisfies Meta<typeof HoursCard>

export default meta
type Story = StoryObj<typeof meta>

/** Des heures restent à placer : le reste est indiqué. */
export const InProgress: Story = {}

export const FullyScheduled: Story = { args: { hours: { ...HOURS, scheduledHours: 24, doneHours: 12 } } }

export const NotStarted: Story = { args: { hours: { ...HOURS, scheduledHours: 0, doneHours: 0 } } }
