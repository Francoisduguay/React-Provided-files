import type { Meta, StoryObj } from '@storybook/react-vite'
import { Card } from '../Card/Card'
import { Grid } from './Grid'

const meta = {
  title: 'UI/Layout/Grid',
  component: Grid,
  args: {
    children: ['Salles', 'Groupes', 'Matières'].map((t) => (
      <Card key={t} as="section">
        <h2>{t}</h2>
      </Card>
    )),
  },
} satisfies Meta<typeof Grid>

export default meta
type Story = StoryObj<typeof meta>

export const ThreeCards: Story = {}

/** Sur un écran étroit, les cartes passent les unes sous les autres. */
export const Narrow: Story = { decorators: [(Story) => <div style={{ maxWidth: 360 }}><Story /></div>] }
