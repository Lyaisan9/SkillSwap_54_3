import { useEffect, useMemo, useRef, useState } from 'react'
import { generatePath } from 'react-router-dom'

import { UserCard } from '@/entities/user'
import {
  mapTeachSkillsToCard,
  mapWantsToLearnToCard,
} from '@/entities/user/lib/mapSkillsToCard'

import { calculateAge } from '@/shared/lib/helpers'
import { ROUTES } from '@/shared/lib/constants'
import { Spinner } from '@/shared/ui/Spinner'

import type { Category } from '@/api/categories'

import type {
  HomeUser,
  HomeSkill,
} from '../lib/types'

import styles from './RecommendedSection.module.css'

const INITIAL_COUNT = 9
const LOAD_COUNT = 6
const LOAD_DELAY = 5000

interface RecommendedSectionProps {
  users: HomeUser[]
  skills: HomeSkill[]
  categories: Category[]
  favoriteIds: string[]
  onToggleFavorite: (id: string) => void
}

export function RecommendedSection({
  users,
  skills,
  categories,
  favoriteIds,
  onToggleFavorite,
}: RecommendedSectionProps) {
  const [visibleCount, setVisibleCount] =
    useState(INITIAL_COUNT)

  const [isLoadingMore, setIsLoadingMore] =
    useState(false)

  const loadMoreRef =
    useRef<HTMLDivElement | null>(null)

  const skillsById = useMemo(
    () =>
      Object.fromEntries(
        skills.map((skill) => [skill.id, skill]),
      ),
    [skills],
  )

  useEffect(() => {
    setVisibleCount(INITIAL_COUNT)
    setIsLoadingMore(false)
  }, [users])

  useEffect(() => {
    const element = loadMoreRef.current

    if (!element || isLoadingMore) {
      return
    }

    const hasMoreUsers =
      visibleCount < users.length

    if (!hasMoreUsers) {
      return
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsLoadingMore(true)
        }
      },
      {
        threshold: 0.1,
      },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
    }
  }, [
    isLoadingMore,
    users.length,
    visibleCount,
  ])

  useEffect(() => {
    if (!isLoadingMore) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      setVisibleCount((currentCount) =>
        Math.min(
          currentCount + LOAD_COUNT,
          users.length,
        ),
      )

      setIsLoadingMore(false)
    }, LOAD_DELAY)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [
    isLoadingMore,
    users.length,
  ])

  const recommendedUsers = users.slice(
    0,
    visibleCount,
  )

  if (recommendedUsers.length === 0) {
    return null
  }

  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          Рекомендуемое
        </h2>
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

      {visibleCount < users.length && (
        <div
          ref={loadMoreRef}
          className={styles.loadMore}
        >
          {isLoadingMore && <Spinner />}
        </div>
      )}
    </section>
  )
}
