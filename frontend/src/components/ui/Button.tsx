import type { ButtonHTMLAttributes } from 'react'
import styles from './Button.module.css'

type Variant = 'primary' | 'secondary' | 'text'

// All normal button props (onClick, disabled, ...) plus our own "variant".
// className is left out on purpose, so the look cannot be changed from outside.
type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> & {
  variant?: Variant
}

export function Button({ variant = 'primary', type = 'button', ...props }: ButtonProps) {
  // type="button" by default: a button inside a form must not submit it by accident.
  // A submit button asks for it with type="submit".
  return <button type={type} className={`${styles.button} ${styles[variant]}`} {...props} />
}
