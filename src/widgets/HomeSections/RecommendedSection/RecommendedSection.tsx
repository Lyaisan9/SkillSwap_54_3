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
import styles from './RecommendedSection.module.css'

const USERS_LIMIT = 9

export function RecommendedSection() {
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
        console.error('Не удалось загрузить секцию «Рекомендуемое»:', error)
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

  const recommendedUsers = useMemo(() => {
    /*
     * В текущих моках нет авторизованного пользователя
     * и отдельного поля для рекомендаций.
     *
     * Поэтому секция пока использует первые записи как
     * демонстрационный набор рекомендаций.
     */
    return users.slice(0, USERS_LIMIT)
  }, [users])

  if (isLoading) {
    return (
      <section className={styles.section}>
        <div className={styles.header}>
          <h2 className={styles.title}>Рекомендуемое</h2>
        </div>

        <div className={styles.loading}>
          <Spinner />
        </div>
      </section>
    )
  }

  if (recommendedUsers.length === 0) {
    return null
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>Рекомендуемое</h2>
      </div>

      <div className={styles.grid}>
        {recommendedUsers.map((user) => (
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