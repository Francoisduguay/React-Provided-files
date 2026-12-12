import type { Meta, StoryObj } from '@storybook/react-vite'
import { Alert } from '../../ui/Alert/Alert'
import { Button } from '../../ui/Button/Button'
import { Field } from '../../ui/Field/Field'
import { Stack } from '../../ui/Stack/Stack'
import { AuthLayout } from './AuthLayout'

const form = (
  <form onSubmit={(e) => e.preventDefault()}>
    <Stack>
      <Field label="Email"><input type="email" /></Field>
      <Field label="Mot de passe"><input type="password" /></Field>
      <Button variant="primary" type="submit">Se connecter</Button>
    </Stack>
  </form>
)

const meta = {
  title: 'Layout/AuthLayout',
  component: AuthLayout,
  parameters: { layout: 'fullscreen' },
  args: { title: 'Emploi du temps', subtitle: "Le planning d'une promotion", children: form },
} satisfies Meta<typeof AuthLayout>

export default meta
type Story = StoryObj<typeof meta>

export const Login: Story = {}

export const WithError: Story = {
  args: { children: [<Alert key="a" tone="error">Email ou mot de passe incorrect</Alert>, form] },
}
