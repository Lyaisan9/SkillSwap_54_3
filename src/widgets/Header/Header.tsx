import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useSearchQuery } from '@/shared/hooks/useSearchQuery'
import { LOCAL_STORAGE_KEYS, ROUTES } from '@/shared/lib/constants'
import { useAppSelector } from '@/store/hooks'
import { selectCurrentUser } from '@/entities/auth/authSlice'
import { selectPendingIncomingCount } from '@/entities/request'

import { CategoriesMenu } from '@/widgets/CategoriesMenu'
import { Logo } from '../../shared/ui/Logo'
import { Notifications } from './Notifications'
import { ProfileMenu } from '@/features/auth/ui/ProfileMenu/ProfileMenu'

import styles from './Header.module.css'

function SearchIcon() {
  return (
    <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
    >
        <path
            d="M9.53491 19.0698C4.27908 19.0698 0 14.7907 0 9.53491C0 4.27908 4.27908 0 9.53491 0C14.7907 0 19.0698 4.27908 19.0698 9.53491C19.0698 14.7907 14.7907 19.0698 9.53491 19.0698ZM9.53491 1.39535C5.04187 1.39535 1.39535 5.05118 1.39535 9.53491C1.39535 14.0186 5.04187 17.6745 9.53491 17.6745C14.0279 17.6745 17.6745 14.0186 17.6745 9.53491C17.6745 5.05118 14.0279 1.39535 9.53491 1.39535Z"
            fill="currentColor"
        />
        <path
            d="M19.3024 20C19.1257 20 18.9489 19.9349 18.8094 19.7954L16.9489 17.9349C16.6791 17.6651 16.6791 17.2186 16.9489 16.9488C17.2187 16.6791 17.6652 16.6791 17.935 16.9488L19.7954 18.8093C20.0652 19.0791 20.0652 19.5256 19.7954 19.7954C19.6559 19.9349 19.4791 20 19.3024 20Z"
            fill="currentColor"
        />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
    >
        <path
            d="M10.4255 20C10.2674 20 10.1092 20 9.95112 19.9907C4.74232 19.7582 0.389249 15.5632 0.0264936 10.4474C-0.289755 6.05715 2.24954 1.95522 6.34216 0.234459C7.50484 -0.249215 8.11874 0.122842 8.37918 0.392583C8.63962 0.653023 9.00237 1.25762 8.5187 2.36449C8.09083 3.35044 7.8769 4.4015 7.8862 5.48047C7.90481 9.601 11.3277 13.0983 15.5041 13.2658C16.1087 13.2937 16.704 13.2472 17.2806 13.1448C18.5084 12.9216 19.02 13.4146 19.2153 13.7308C19.4107 14.0471 19.6339 14.7261 18.8898 15.7306C16.9179 18.4281 13.7833 20 10.4255 20ZM1.41241 10.3451C1.72866 14.7726 5.50504 18.4002 10.0069 18.5955C13.0671 18.7443 15.9691 17.3491 17.755 14.9121C17.8945 14.7168 17.9597 14.5773 17.9876 14.5029C17.9038 14.4936 17.755 14.4843 17.5225 14.5308C16.8435 14.6517 16.1366 14.6982 15.439 14.6703C10.5278 14.475 6.50959 10.3544 6.48169 5.49907C6.48169 4.21547 6.73283 2.97838 7.2444 1.8157C7.33742 1.61107 7.35602 1.47155 7.36532 1.39714C7.28161 1.39714 7.13279 1.41574 6.89095 1.51806C3.3471 3.00629 1.15197 6.55943 1.41241 10.3451Z"
            fill="currentColor"
        />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg
        width="19"
        height="20"
        viewBox="0 0 19 20"
        fill="none"
        aria-hidden="true"
    >
        <path
            d="M0.777981 12.243C0.586281 13.4976 1.44218 14.3679 2.48978 14.8017C6.50648 16.4667 12.0955 16.4667 16.1122 14.8017C17.1598 14.3679 18.0157 13.4967 17.824 12.243C17.707 11.4717 17.1247 10.83 16.6936 10.2027C16.1293 9.3711 16.0735 8.4648 16.0726 7.5C16.0735 3.7722 13.0423 0.75 9.30098 0.75C5.55968 0.75 2.52848 3.7722 2.52848 7.5C2.52848 8.4648 2.47268 9.372 1.90748 10.2027C1.47728 10.83 0.895881 11.4717 0.777981 12.243Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M5.70117 16.05C6.11337 17.6025 7.56957 18.75 9.30117 18.75C11.0337 18.75 12.4881 17.6025 12.9012 16.05"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg
        width="20"
        height="18"
        viewBox="0 0 20 18"
        fill="none"
        aria-hidden="true"
    >
        <path
            d="M10 17.9535C9.71163 17.9535 9.43256 17.9163 9.2 17.8326C5.64651 16.614 0 12.2884 0 5.89767C0 2.64186 2.63256 0 5.86977 0C7.44186 0 8.91163 0.613954 10 1.71163C11.0884 0.613954 12.5581 0 14.1302 0C17.3674 0 20 2.65116 20 5.89767C20 12.2977 14.3535 16.614 10.8 17.8326C10.5674 17.9163 10.2884 17.9535 10 17.9535ZM5.86977 1.39535C3.40465 1.39535 1.39535 3.41395 1.39535 5.89767C1.39535 12.2512 7.50698 15.786 9.65581 16.5209C9.82326 16.5767 10.186 16.5767 10.3535 16.5209C12.493 15.786 18.614 12.2605 18.614 5.89767C18.614 3.41395 16.6047 1.39535 14.1395 1.39535C12.7256 1.39535 11.414 2.05581 10.5674 3.2C10.307 3.55349 9.71163 3.55349 9.45116 3.2C8.58605 2.04651 7.28372 1.39535 5.86977 1.39535Z"
            fill="currentColor"
        />
    </svg>

  )
}

export function Header() {
  const authUser = useAppSelector(selectCurrentUser)
  const pendingRequestsCount = useAppSelector(selectPendingIncomingCount)

  const [isNotificationsOpen, setIsNotificationsOpen] =
    useState(false)

  const [isProfileMenuOpen, setIsProfileMenuOpen] =
    useState(false)

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem(
      LOCAL_STORAGE_KEYS.THEME,
    )

    return savedTheme === 'dark' ? 'dark' : 'light'
  })

  const { searchQuery, setSearchQuery } = useSearchQuery()

  const closeNotifications = () => {
    setIsNotificationsOpen(false)
  }

  const closeProfileMenu = () => {
    setIsProfileMenuOpen(false)
  }

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(LOCAL_STORAGE_KEYS.THEME, theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme((currentTheme) =>
      currentTheme === 'light' ? 'dark' : 'light',
    )
  }

  const handleSearchChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setSearchQuery(e.target.value)
  }

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <div className={styles.left}>
          <Logo />

          <nav
            className={styles.navigation}
            aria-label="Основная навигация"
          >
            <Link to={ROUTES.HOME} className={styles.navLink}>
              О проекте
            </Link>

            <CategoriesMenu />
          </nav>
        </div>

        <div className={styles.search}>
          <SearchIcon />

          <input
            type="search"
            placeholder="Искать навык"
            aria-label="Поиск навыка"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>

        <div className={styles.right}>
          {authUser ? (
            <>
              <div className={styles.icons}>
                <button
                  type="button"
                  className={styles.iconButton}
                  onClick={toggleTheme}
                  aria-label="Переключить тему"
                  title="Переключить тему"
                >
                  <MoonIcon />
                </button>

                <div className={styles.notifications}>
                  <button
                    type="button"
                    className={styles.iconButton}
                    aria-label="Уведомления"
                    aria-haspopup="dialog"
                    aria-expanded={isNotificationsOpen}
                    title="Уведомления"
                    onMouseDown={(event) =>
                      event.stopPropagation()
                    }
                    onClick={() =>
                      setIsNotificationsOpen(
                        (isOpen) => !isOpen,
                      )
                    }
                  >
                    <BellIcon />

                    {pendingRequestsCount > 0 && (
                      <span
                        className={styles.notificationDot}
                        aria-hidden="true"
                      />
                    )}
                  </button>

                  {isNotificationsOpen && (
                    <Notifications
                      onClose={closeNotifications}
                    />
                  )}
                </div>

                <Link
                  to={ROUTES.FAVORITES}
                  className={styles.iconButton}
                  aria-label="Избранное"
                  title="Избранное"
                >
                  <HeartIcon />
                </Link>
              </div>

              <div className={styles.profileWrapper}>
                <button
                  type="button"
                  className={styles.profile}
                  onClick={() =>
                    setIsProfileMenuOpen(
                      (isOpen) => !isOpen,
                    )
                  }
                  aria-label="Открыть меню пользователя"
                  aria-expanded={isProfileMenuOpen}
                >
                  <span className={styles.userName}>
                    {authUser.name}
                  </span>

                  {authUser.avatarUrl ? (
                    <img
                      className={styles.avatar}
                      src={authUser.avatarUrl}
                      alt={authUser.name}
                    />
                  ) : (
                    <span
                      className={styles.avatarPlaceholder}
                    >
                      {authUser.name
                        .charAt(0)
                        .toUpperCase()}
                    </span>
                  )}
                </button>

                {isProfileMenuOpen && (
                  <ProfileMenu
                    onClose={closeProfileMenu}
                  />
                )}
              </div>
            </>
          ) : (
            <div className={styles.guestActions}>
              <button
                type="button"
                className={styles.iconButton}
                onClick={toggleTheme}
                aria-label="Переключить тему"
                title="Переключить тему"
              >
                <MoonIcon />
              </button>

              <Link
                to={ROUTES.LOGIN}
                className={styles.loginButton}
              >
                Войти
              </Link>

              <Link
                to={ROUTES.REGISTER_STEP_1}
                className={styles.registerButton}
              >
                Зарегистрироваться
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}