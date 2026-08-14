import styles from './Radio.module.css'

interface RadioProps {
  checked?: boolean
  label?: React.ReactNode
  onChange?: (value: boolean) => void
  disabled?: boolean
  name?: string
}

export const Radio = ({ checked = false, label, onChange, disabled = false, name }: RadioProps) => {
  const handleChange = () => {
    if (disabled || !onChange) return
    onChange(true)
  }

  return (
    <label className={`${styles.root} ${disabled ? styles.disabled : ''}`}>
      <input
        type="radio"
        checked={checked}
        onChange={handleChange}
        disabled={disabled}
        name={name}
        className={styles.input}
      />
      <span className={`${styles.circle} ${checked ? styles.checked : ''}`}>
        {checked && <span className={styles.innerCircle} />}
      </span>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
