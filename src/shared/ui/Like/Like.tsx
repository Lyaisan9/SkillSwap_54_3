import type { ButtonHTMLAttributes } from 'react';
import styles from './Like.module.css';

interface LikeProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const Like = ({
  active = false,
  className = '',
  ...props
}: LikeProps) => {
  return (
    <button
      className={`${styles.like} ${className}`}
      type="button"
      aria-label={active ? 'Убрать из избранного' : 'Добавить в избранное'}
      aria-pressed={active}
      {...props}
    >
      <svg
        className={styles.icon}
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
        />
      </svg>
    </button>
  );
};
