import type { ButtonHTMLAttributes } from 'react';

import eyeIcon from '../../../assets/Icons/eye.svg';
import eyeOffIcon from '../../../assets/Icons/eye-off.svg';
import styles from './PasswordToggle.module.css';

interface PasswordToggleProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  visible: boolean;
}

export const PasswordToggle = ({
  visible,
  className = '',
  ...props
}: PasswordToggleProps) => {
  return (
    <button
      type="button"
      className={`${styles.button} ${className}`}
      aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
      {...props}
    >
      <img
        src={visible ? eyeIcon : eyeOffIcon}
        alt=""
        className={styles.icon}
      />
    </button>
  );
};
