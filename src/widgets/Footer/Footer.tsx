import { Link } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'

import styles from './Footer.module.css'

export const Footer = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <Logo />

        <nav className={styles.navigation} aria-label="Навигация в подвале">
          <ul className={styles.column}>
            <li>
              <button type="button" className={styles.link}>
                О проекте
              </button>
            </li>
            <li>
              <Link to={ROUTES.HOME} className={styles.link}>
                Все навыки
              </Link>
            </li>
          </ul>

          <ul className={styles.column}>
            <li>
              <button type="button" className={styles.link}>
                Контакты
              </button>
            </li>
            <li>
              <button type="button" className={styles.link}>
                Блог
              </button>
            </li>
          </ul>

          <ul className={styles.column}>
            <li>
              <button type="button" className={styles.link}>
                Политика конфиденциальности
              </button>
            </li>
            <li>
              <button type="button" className={styles.link}>
                Пользовательское соглашение
              </button>
            </li>
          </ul>
        </nav>
      </div>

      <p className={styles.copyright}>SkillSwap — 2025</p>
    </footer>
  )
}
