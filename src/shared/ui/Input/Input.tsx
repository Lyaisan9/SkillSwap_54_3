import { forwardRef, useId } from 'react'
import type {
  InputHTMLAttributes,
  ReactNode,
} from 'react'

import styles from './Input.module.css'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  tip?: string
  error?: string
  iconRight?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      tip,
      error,
      iconRight,
      className = '',
      id,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId()
    const inputId = id ?? generatedId
    const message = error || tip

    return (
      <div className={styles.wrapper}>
        {label && (
          <label className={styles.label} htmlFor={inputId}>
            {label}
          </label>
        )}

        <div
          className={`${styles.inputWrapper} ${error ? styles.error : ''}`}
        >
          <input
            ref={ref}
            id={inputId}
            className={`${styles.input} ${className}`}
            aria-invalid={Boolean(error)}
            {...props}
          />

          {iconRight && (
            <span className={styles.icon}>{iconRight}</span>
          )}
        </div>

        {message && (
          <span
            className={`${styles.tip} ${
              error ? styles.errorText : ''
            }`}
          >
            {message}
          </span>
        )}
      </div>
    )
  },
)

Input.displayName = 'Input'