import { Link } from 'react-router-dom'
import { useClickOutside } from '@/shared/hooks/useClickOutside'
import { ROUTES } from '@/shared/lib/constants'
import styles from './Notifications.module.css'

type NotificationItem = {
  id: string
  title: string
  description: string
  date: string
}

type NotificationsProps = {
  onClose: () => void
}

const newNotifications: NotificationItem[] = [
  {
    id: 'new-1',
    title: 'Николай принял ваш обмен',
    description: 'Перейдите в профиль, чтобы обсудить детали',
    date: 'сегодня',
  },
  {
    id: 'new-2',
    title: 'Татьяна предлагает вам обмен',
    description: 'Примите обмен, чтобы обсудить детали',
    date: 'сегодня',
  },
]

const viewedNotifications: NotificationItem[] = [
  {
    id: 'viewed-1',
    title: 'Олег предлагает вам обмен',
    description: 'Примите обмен, чтобы обсудить детали',
    date: 'вчера',
  },
  {
    id: 'viewed-2',
    title: 'Игорь принял ваш обмен',
    description: 'Перейдите в профиль, чтобы обсудить детали',
    date: '23 мая',
  },
]

function IdeaIcon() {
  return (
    <svg
      className={styles.icon}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M10.8 22.2h10.4M12.5 26h7M16 3.5a9 9 0 0 0-5.7 16c1.3 1 2.2 2.1 2.4 3.2h6.6c.2-1.1 1.1-2.2 2.4-3.2a9 9 0 0 0-5.7-16Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <path
        d="M16 0v1.5M5.4 5.4l1.1 1.1M0 16h1.5M30.5 16H32M25.5 6.5l1.1-1.1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

type NotificationListProps = {
  notifications: NotificationItem[]
  showButton?: boolean
  onNavigate?: () => void
}

function NotificationList({
  notifications,
  showButton = false,
  onNavigate,
}: NotificationListProps) {
  return (
    <ul className={styles.list}>
      {notifications.map((notification) => (
        <li className={styles.item} key={notification.id}>
          <IdeaIcon />

          <div className={styles.content}>
            <p className={styles.notificationTitle}>
              {notification.title}
            </p>

            <p className={styles.description}>
              {notification.description}
            </p>

            {showButton && (
              <Link
                className={styles.goButton}
                to={ROUTES.PROFILE}
                onClick={onNavigate}
              >
                Перейти
              </Link>
            )}
          </div>

          <span className={styles.date}>
            {notification.date}
          </span>
        </li>
      ))}
    </ul>
  )
}

export function Notifications({
  onClose,
}: NotificationsProps) {
  const notificationsRef =
    useClickOutside<HTMLDivElement>(onClose)

  return (
    <div
      className={styles.dropdown}
      ref={notificationsRef}
      role="dialog"
      aria-label="Уведомления"
    >
      <section
        className={styles.section}
        aria-labelledby="new-notifications-title"
      >
        <div className={styles.sectionHeader}>
          <h2
            className={styles.title}
            id="new-notifications-title"
          >
            Новые уведомления
          </h2>

          <button
            className={styles.sectionAction}
            type="button"
          >
            Прочитать все
          </button>
        </div>

        <NotificationList
          notifications={newNotifications}
          showButton
          onNavigate={onClose}
        />
      </section>

      <section
        className={styles.section}
        aria-labelledby="viewed-notifications-title"
      >
        <div className={styles.sectionHeader}>
          <h2
            className={styles.title}
            id="viewed-notifications-title"
          >
            Просмотренные
          </h2>

          <button
            className={styles.sectionAction}
            type="button"
          >
            Очистить
          </button>
        </div>

        <NotificationList
          notifications={viewedNotifications}
        />
      </section>
    </div>
  )
}
