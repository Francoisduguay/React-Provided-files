import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { COURSES, WEEK } from '../fixtures'
import { WeekGrid } from './WeekGrid'

const meta = {
  title: 'Timetable/WeekGrid',
  component: WeekGrid,
  args: { week: WEEK, courses: COURSES, label: (c) => `${c.teacherName} · ${c.roomName}`, onSelect: fn() },
} satisfies Meta<typeof WeekGrid>

export default meta
type Story = StoryObj<typeof meta>

/** Cours passés grisés, durées de 30 min à 4 h, de 8 h à 20 h. */
export const WithCourses: Story = {}

export const EmptyWeek: Story = { args: { courses: [] } }

/** Point de vue enseignant : le texte secondaire montre le groupe et la salle. */
export const TeacherView: Story = { args: { label: (c) => `${c.groupName} · ${c.roomName}` } }
