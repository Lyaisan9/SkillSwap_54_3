import { useEffect, useState } from 'react'
import {
  generatePath,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { fetchUsers } from '@/api/users'
import { fetchSkills } from '@/api/skills'
import {
  fetchCategories,
  type Category,
} from '@/api/categories'

import { UserCard } from '@/entities/user'
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from '@/entities/user/lib/mapSkillsToCard'

import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { calculateAge } from '@/shared/lib/helpers'
import { ROUTES, LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'

import type {
  HomeSkill,
  HomeUser,
} from '@/widgets/HomeSections/lib/types'

import { Header } from '@/widgets/Header'
import { Footer } from '@/widgets/Footer/Footer'

import styles from './FavoritesPage.module.css'

type MenuItem = {
  label: string
  icon: 'requests' | 'exchange' | 'favorites' | 'skills' | 'profile'
}

const MENU_ITEMS: MenuItem[] = [
  {
    label: 'Заявки',
    icon: 'requests',
  },
  {
    label: 'Мои обмены',
    icon: 'exchange',
  },
  {
    label: 'Избранное',
    icon: 'favorites',
  },
  {
    label: 'Мои навыки',
    icon: 'skills',
  },
  {
    label: 'Личные данные',
    icon: 'profile',
  },
]

function MenuIcon({ type }: { type: MenuItem['icon'] }) {
  if (type === 'requests') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="5"
          width="16"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 9.5L12 13L16.5 9.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (type === 'exchange') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3.5"
          y="4.5"
          width="17"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 9H16.5M7.5 12H13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M8 18.5L10 21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (type === 'favorites') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20.84 8.61C20.84 5.95 18.68 4 16.03 4C14.48 4 13.12 4.73 12.25 5.84C11.38 4.73 10.02 4 8.47 4C5.82 4 3.66 5.95 3.66 8.61C3.66 13.05 8.29 16.1 12.25 19C16.21 16.1 20.84 13.05 20.84 8.61Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (type === 'skills') {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M6.09 14.998C5.70066 14.118 5.49969 13.1663 5.5 12.204C5.5 8.49905 8.41 5.49805 12 5.49805C15.59 5.49805 18.5 8.50005 18.5 12.204C18.5003 13.1663 18.2993 14.118 17.91 14.998M12 1.99805V2.99805M22 11.998H21M3 11.998H2M19.07 4.92705L18.363 5.63405M5.637 5.63505L4.93 4.92805M14.517 19.305C15.527 18.978 15.933 18.053 16.047 17.123C16.081 16.845 15.852 16.614 15.572 16.614H8.477C8.40862 16.613 8.3408 16.6264 8.278 16.6535C8.21521 16.6806 8.15888 16.7207 8.11275 16.7712C8.06662 16.8216 8.03173 16.8813 8.0104 16.9463C7.98906 17.0113 7.98177 17.08 7.989 17.148C8.101 18.076 8.383 18.754 9.453 19.304M14.517 19.305L9.453 19.304M14.517 19.305C14.396 21.25 13.834 22.02 12.007 21.998C10.053 22.034 9.603 21.081 9.453 19.304"
        stroke="var(--color-text)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="8"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M5 20C5.7 16.45 8.1 14.5 12 14.5C15.9 14.5 18.3 16.45 19 20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function FavoritesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>(
    LOCAL_STORAGE_KEYS.FAVORITES,
    [],
  )

  const [users, setUsers] = useState<HomeUser[]>([])
  const [skills, setSkills] = useState<HomeSkill[]>([])
  const [categories, setCategories] = useState<Category[]>([])

  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((favoriteId) => favoriteId !== id)
        : [...currentIds, id],
    )
  }

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        const [
          rawUsers,
          rawSkills,
          rawCategories,
        ] = await Promise.all([
          fetchUsers(),
          fetchSkills(),
          fetchCategories(),
        ])

        if (cancelled) {
          return
        }

        setUsers(rawUsers as unknown as HomeUser[])
        setSkills(rawSkills as unknown as HomeSkill[])
        setCategories(rawCategories)
      } catch (error) {
        console.error(
          'Не удалось загрузить данные избранного:',
          error,
        )
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  const favoriteUsers = users.filter((user) =>
    favoriteIds.includes(user.id),
  )

  const skillsById = Object.fromEntries(
    skills.map((skill) => [skill.id, skill]),
  )

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <aside className={styles.sidebar}>
            <nav className={styles.menu}>
              {MENU_ITEMS.map((item) => {
                const isActive =
                  item.icon === 'favorites' &&
                  location.pathname === ROUTES.FAVORITES

                return (
                  <button
                    key={item.label}
                    type="button"
                    className={`${styles.menuItem} ${
                      isActive ? styles.active : ''
                    }`}
                    onClick={() => {
                      if (item.icon === 'favorites') {
                        navigate(ROUTES.FAVORITES)
                      }

                      if (item.icon === 'profile') {
                        navigate(ROUTES.PROFILE)
                      }
                    }}
                  >
                    <MenuIcon type={item.icon} />
                    <span>{item.label}</span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <section className={styles.content}>
            <h1 className={styles.title}>Избранное</h1>

            {favoriteUsers.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>
                  В избранном пока ничего нет
                </p>
                <p className={styles.emptyText}>
                  Здесь появятся навыки, которые вы добавите в избранное.
                </p>
                <Button
                  className={styles.catalogButton}
                  onClick={() => navigate(ROUTES.HOME)}
                >
                    Вернуться в каталог
                </Button>
              </div>
            ) : (
              <div className={styles.grid}>
                {favoriteUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    id={user.id}
                    name={user.name}
                    city={user.city}
                    age={calculateAge(user.dateOfBirth)}
                    avatarUrl={user.photo}
                    isFavorite
                    onToggleFavorite={handleToggleFavorite}
                    canTeach={mapTeachSkillsToCard(
                      user.skills,
                      skillsById,
                  )}
                    wantsToLearn={mapWantsToLearnToCard(
                      user.wantsToLearn,
                      categories,
                  )}
                  detailsHref={
                    user.skills[0]
                      ? generatePath(ROUTES.SKILL, {
                        id: user.skills[0],
                        })
                      : undefined
                  }
                />
              ))}
            </div>
          )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}
