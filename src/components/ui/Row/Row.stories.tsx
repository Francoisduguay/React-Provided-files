import type { Meta, StoryObj } from '@storybook/react-vite'
import { Button } from '../Button/Button'
import { Row } from './Row'

const meta = {
  title: 'UI/Layout/Row',
  component: Row,
  args: {
    children: [<strong key="1">React</strong>, <span key="2">6 h planifiées / 24 h prévues</span>],
  },
} satisfies Meta<typeof Row>

export default meta
type Story = StoryObj<typeof meta>

export const Start: Story = {}

export const Between: Story = { args: { justify: 'between' } }

export const Toolbar: Story = {
  args: {
    children: [
      <Button key="1" size="small" aria-label="Semaine précédente">←</Button>,
      <strong key="2">2026-W50</strong>,
      <Button key="3" size="small" aria-label="Semaine suivante">→</Button>,
    ],
  },
}
