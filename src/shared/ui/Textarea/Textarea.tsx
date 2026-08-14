import { useId } from 'react';
import type { ReactNode, TextareaHTMLAttributes } from 'react';

import styles from './Textarea.module.css';

interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  iconRight?: ReactNode;
}

export const Textarea = ({
  label,
  iconRight,
  className = '',
  id,
  ...props
}: TextareaProps) => {
  const generatedId = useId();
  const textareaId = id ?? generatedId;

  return (
    <div className={styles.wrapper}>
      {label && (
        <label className={styles.label} htmlFor={textareaId}>
          {label}
        </label>
      )}

      <div className={styles.textareaWrapper}>
        <textarea
          id={textareaId}
          className={`${styles.textarea} ${className}`}
          {...props}
        />

        {iconRight && <span className={styles.icon}>{iconRight}</span>}
      </div>
    </div>
  );
};
