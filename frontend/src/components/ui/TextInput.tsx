import { useId } from 'react'
import type { InputHTMLAttributes } from 'react'
import styles from './TextInput.module.css'

// Every normal <input> prop (type, value, onChange, ...) plus a required label
// and an optional error message. className and id are ours to control.
type TextInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'id'> & {
  label: string
  error?: string
}

export function TextInput({ label, error, ...props }: TextInputProps) {
  // A unique id for this field, so the label and the input can point at each other.
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        {...props}
        id={id}
        className={styles.input}
        // These tell screen readers that the field is wrong, and why.
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} role="alert" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
