import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { AuthLayout } from '../components/layout'
import { Button, ErrorAlert, Field, Stack } from '../components/ui'
import { useAction } from '../hooks/useAction'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const action = useAction()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (await action.run(() => login(email, password))) navigate('/', { replace: true })
  }

  return (
    <AuthLayout title="Emploi du temps" subtitle="Le planning d'une promotion">
      <ErrorAlert error={action.error} />

      <form onSubmit={onSubmit}>
        <Stack>
          <Field label="Email">
            <input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </Field>
          <Field label="Mot de passe">
            <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Field>
          <Button variant="primary" type="submit" disabled={action.pending}>
            {action.pending ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>
    </AuthLayout>
  )
}
