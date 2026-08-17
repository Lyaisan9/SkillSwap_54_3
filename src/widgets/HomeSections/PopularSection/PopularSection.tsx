import { useEffect, useMemo, useState } from 'react'
import { generatePath } from 'react-router-dom'
import { fetchUsers } from '@/api/users'
import { fetchSkills } from '@/api/skills'
import { fetchCategories, type Category } from '@/api/categories'
import { UserCard } from '@/entities/user'
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from '@/entities/user/lib/mapSkillsToCard'
import { calculateAge } from '@/shared/lib/helpers'
import { ROUTES } from '@/shared/lib/constants'
import { Spinner } from '@/shared/ui/Spinner'
import type { CatalogSkill, CatalogUser } from '@/pages/CatalogPage/lib/filterUsers'
import styles from './PopularSection.module.css'

const USERS_LIMIT = 3

export function PopularSection() {
  const [users, setUsers] = useState<CatalogUser[]>([])
  const [skillsById, setSkillsById] = useState<Record<string, CatalogSkill>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        const [rawUsers, rawSkills, rawCategories] = await Promise.all([
          fetchUsers(),
          fetchSkills(),
          fetchCategories(),
        ])

        if (cancelled) return

        const catalogUsers = rawUsers as unknown as CatalogUser[]
        const skills = rawSkills as unknown as CatalogSkill[]

        setUsers(catalogUsers)
        setSkillsById(
          Object.fromEntries(skills.map((skill) => [skill.id, skill])),
        )
        setCategories(rawCategories)
      } catch (error) {
        console.error('Не удалось загрузить секцию «Популярное»:', error)
      } finally {
        if (!cancelled) {
          setIsLoading(false)
        }
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  const popularUsers = useMemo(() => {
    /*
     * В users.json нет отдельного поля popularity.
     * Поэтому пока используем первые записи моковых данных
     * как демонстрацию популярных пользователей.
     */
    return users.slice(0, USERS_LIMIT)
  }, [users])

  if (isLoading) {
    return (
      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.title}>Популярное</h2>
        </div>

        <div className={styles.loading}>
          <Spinner />
        </div>
      </section>
    )
  }

  if (popularUsers.length === 0) {
    return null
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Популярное</h2>

        <a href={ROUTES.HOME} className={styles.showAll}>
          Смотреть все
        </a>
      </div>

      <div className={styles.grid}>
        {popularUsers.map((user) => (
          <UserCard
            key={user.id}
            id={user.id}
            name={user.name}
            city={user.city}
            age={calculateAge(user.dateOfBirth)}
            avatarUrl={user.photo}
            canTeach={mapTeachSkillsToCard(user.skills, skillsById)}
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
    </section>
  )
}