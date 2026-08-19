import { NavLink } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import styles from './ProfileSidebar.module.css'

const items = [
  {
    label: 'Заявки',
    icon: 'request',
    to: '#',
  },
  {
    label: 'Мои обмены',
    icon: 'message',
    to: '#',
  },
  {
    label: 'Избранное',
    icon: 'like',
    to: ROUTES.FAVORITES,
  },
  {
    label: 'Мои навыки',
    icon: 'idea',
    to: '#',
  },
  {
    label: 'Личные данные',
    icon: 'user',
    to: ROUTES.PROFILE,
  },
]

export const ProfileSidebar = () => {
  return (
    <aside className={styles.sidebar}>
      <nav className={styles.navigation} aria-label="Разделы личного кабинета">
        {items.map((item) => {
          if (item.to === '#') {
            return (
              <button
                key={item.label}
                type="button"
                className={styles.item}
                disabled
              >
                <span className={`${styles.icon} ${styles[item.icon]}`} />
                <span>{item.label}</span>
              </button>
            )
          }

          return (
            <NavLink
              key={item.label}
              to={item.to}
              className={({ isActive }) =>
                `${styles.item} ${isActive ? styles.active : ''}`
              }
            >
              <span className={`${styles.icon} ${styles[item.icon]}`} />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}