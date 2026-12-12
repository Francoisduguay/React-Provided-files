import type { Meta, StoryObj } from '@storybook/react-vite'
import { MemoryRouter } from 'react-router'
import { fn } from 'storybook/test'
import { AppLayout } from './AppLayout'

const nav = [
  { to: '/', label: 'Ma semaine', end: true },
  { to: '/view', label: 'Consulter' },
  { to: '/hours', label: 'Volumes horaires' },
]

const meta = {
  title: 'Layout/AppLayout',
  component: AppLayout,
  parameters: { layout: 'fullscreen' },
  // NavLink a besoin d'un routeur : la route initiale décide du lien actif.
  decorators: [(Story) => <MemoryRouter initialEntries={['/']}><Story /></MemoryRouter>],
  args: { brand: 'Emploi du temps', nav, userName: 'Léa Étudiante', onLogout: fn(), children: <h1>Ma semaine</h1> },
} satisfies Meta<typeof AppLayout>

export default meta
type Story = StoryObj<typeof meta>

export const User: Story = {}

export const Admin: Story = {
  args: {
    userName: 'Admin Démo',
    isAdmin: true,
    nav: [...nav, { to: '/build', label: 'Construction' }, { to: '/admin', label: 'Référentiel' }, { to: '/users', label: 'Utilisateurs' }],
  },
}
