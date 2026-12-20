import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { TextInput } from '../../components/ui/TextInput'
import { getSupabase } from '../../lib/supabase'
import styles from './RegisterScreen.module.css'

type RegisterScreenProps = {
  onRegistered: () => void
  onLogin: () => void
}

export function RegisterScreen({ onRegistered, onLogin }: RegisterScreenProps) {
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    if (!displayName.trim() || !email.trim() || !password) {
      setFormError('Enter your display name, email, and password.')
      return
    }

    if (password.length < 8) {
      setFormError('Password must be at least 8 characters.')
      return
    }

    setSubmitting(true)
    try {
      const { error } = await getSupabase().auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            display_name: displayName.trim(),
          },
        },
      })

      if (error) {
        setFormError(
          error.code === 'user_already_exists'
            ? 'An account with this email already exists.'
            : 'Could not create your account. Try again.',
        )
        return
      }

      onRegistered()
    } catch {
      setFormError('Could not create your account. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className={styles.screen}>
      <h1>XPULSE</h1>
      <Card>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <TextInput
            label="DISPLAY NAME"
            type="text"
            autoComplete="nickname"
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
          />
          <TextInput
            label="EMAIL"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <TextInput
            label="PASSWORD"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {formError && (
            <p role="alert" className={styles.error}>
              {formError}
            </p>
          )}

          <Button type="submit" disabled={submitting}>
            {submitting ? 'REGISTERING...' : 'CREATE ACCOUNT'}
          </Button>
        </form>
      </Card>

      <div className={styles.links}>
        <Button variant="text" onClick={onLogin}>
          Already have an account? Log in
        </Button>
      </div>
    </main>
  )
}
