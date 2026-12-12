import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { fn } from 'storybook/test'
import { WEEK } from '../fixtures'
import { WeekNav, type WeekNavProps } from './WeekNav'

function Controlled(args: WeekNavProps) {
  const [week, setWeek] = useState(args.week)
  return <WeekNav week={week} onChange={(w) => { setWeek(w); args.onChange(w) }} />
}

const meta = {
  title: 'Timetable/WeekNav',
  component: WeekNav,
  render: Controlled,
  args: { week: WEEK, onChange: fn() },
} satisfies Meta<typeof WeekNav>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Passage d'une année à l'autre (semaine 53 → semaine 1). */
export const YearBoundary: Story = { args: { week: '2026-W53' } }
