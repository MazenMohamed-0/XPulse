import { useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { TextInput } from '../../components/ui/TextInput'
import { getSupabase } from '../../lib/supabase'
import styles from './LoginScreen.module.css'

// The screen does not know how to navigate. The parent passes in what should
// happen next, so the screen works with any router (or none yet).
type LoginScreenProps = {
  onLoggedIn: () => void
  onForgotPassword: () => void
  onRegister: () => void
}

export function LoginScreen({ onLoggedIn, onForgotPassword, onRegister }: LoginScreenProps) {
  // State = values React remembers between renders. Changing one re-draws the screen.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Without this the browser would reload the page, the old way of sending forms.
    event.preventDefault()
    setFormError('')

    if (!email.trim() || !password) {
      setFormError('Enter your email and password.')
      return
    }

    setSubmitting(true)
    try {
      // Supabase does not throw on a wrong password. It returns { data, error }.
      const { error } = await getSupabase().auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) {
        setFormError(
          error.code === 'invalid_credentials'
            ? 'Wrong email or password.'
            : 'Could not log in. Try again.',
        )
        return
      }
      onLoggedIn()
    } catch {
      // For example a missing .env, which makes getSupabase() throw.
      setFormError('Could not log in. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className={styles.screen}>
      <h1>XPULSE</h1>
      <Card>
        {/* noValidate: we show our own messages instead of the browser's bubbles. */}
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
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
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          {formError && (
            <p role="alert" className={styles.error}>
              {formError}
            </p>
          )}
          <Button type="submit" disabled={submitting}>
            {submitting ? 'LOGGING IN...' : 'LOG IN'}
          </Button>
        </form>
      </Card>
      <div className={styles.links}>
        <Button variant="text" onClick={onForgotPassword}>
          Forgot your password?
        </Button>
        <Button variant="text" onClick={onRegister}>
          Register
        </Button>
      </div>
    </main>
  )
}
