import type { Meta, StoryObj } from '@storybook/react-vite'
import { ConflictList } from './ConflictList'

const meta = {
  title: 'Timetable/ConflictList',
  component: ConflictList,
  args: { conflicts: [{ code: 'ROOM_CONFLICT', message: 'La salle Salle 201 est occupée par React (09:00–12:00)' }] },
  decorators: [(Story) => <div style={{ maxWidth: 300 }}><Story /></div>],
} satisfies Meta<typeof ConflictList>

export default meta
type Story = StoryObj<typeof meta>

export const OneConflict: Story = {}

export const SeveralConflicts: Story = {
  args: {
    conflicts: [
      { code: 'COURSE_IN_PAST', message: 'Le créneau est déjà passé' },
      { code: 'TEACHER_CONFLICT', message: 'Prof. Martin enseigne déjà : React (09:00–12:00)' },
      { code: 'ROOM_TOO_SMALL', message: 'La salle Box 3 (8 places) est trop petite pour 28 étudiants' },
      { code: 'HOURS_EXCEEDED', message: 'Volume dépassé pour React : 24 h déjà planifiées sur 24 h' },
    ],
  },
}
