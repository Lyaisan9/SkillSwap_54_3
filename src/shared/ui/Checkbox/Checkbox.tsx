import { useRef, useEffect } from 'react'
import styles from './Checkbox.module.css'

interface CheckboxProps {
  checked?: boolean
  indeterminate?: boolean
  label?: React.ReactNode
  onChange?: (value: boolean) => void
  disabled?: boolean
  value?: string
}

export const Checkbox = ({
  checked = false,
  indeterminate = false,
  label,
  onChange,
  disabled = false,
  value,
}: CheckboxProps) => {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate
    }
  }, [indeterminate])
  const handleChange = () => {
    if (disabled || !onChange) return
    onChange(!checked)
  }

  let iconContent = null
  if (indeterminate) {
    iconContent = <span className={styles.iconMinus} aria-hidden="true" />
  } else if (checked) {
    iconContent = <span className={styles.iconCheck} aria-hidden="true" />
  }

  return (
    <label className={`${styles.root} ${disabled ? styles.disabled : ''}`}>
      <input
        ref={inputRef}
        type="checkbox"
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        className={styles.input}
        value={value}
      />
      <span className={`${styles.box} ${checked || indeterminate ? styles.active : ''}`}>
        {iconContent}
      </span>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
