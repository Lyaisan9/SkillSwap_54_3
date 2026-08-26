import { generatePath } from 'react-router-dom'

import { UserCard } from '@/entities/user'
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from '@/entities/user/lib/mapSkillsToCard'

import { calculateAge } from '@/shared/lib/helpers'
import { ROUTES } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'

import type { Category } from '@/api/categories'

import type {
  HomeUser,
  HomeSkill,
} from '../lib/types'

import styles from './NewSection.module.css'

function ArrowRight() {
  return (
    <svg
      width="8"
      height="16"
      viewBox="0 0 8 16"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M1 1L7 8L1 15"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

interface NewSectionProps {
  title?: string
  users: HomeUser[]
  skills: HomeSkill[]
  categories: Category[]
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
}

export function NewSection({
  title = 'Новое',
  users,
  skills,
  categories,
  favoriteIds,
  onToggleFavorite,
}: NewSectionProps) {
  const skillsById = Object.fromEntries(
    skills.map((skill) => [skill.id, skill]),
  )

  const newUsers = [...users]
    .reverse()
    .slice(0, 3)

  if (newUsers.length === 0) {
    return null
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>

        <Button
          variant="tertiary"
          iconRight={<ArrowRight />}
          className={styles.viewAllButton}
        >
          Смотреть все
        </Button>
      </div>

      <div className={styles.grid}>
        {newUsers.map((user) => (
          <UserCard
            key={user.id}
            id={user.id}
            name={user.name}
            city={user.city}
            age={calculateAge(user.dateOfBirth)}
            avatarUrl={user.photo}
            isFavorite={favoriteIds.includes(user.id)}
            onToggleFavorite={onToggleFavorite}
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
    </section>
  )
}
