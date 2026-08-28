import { useEffect, useMemo, useState } from 'react'
import { useSearchQuery } from '@/shared/hooks/useSearchQuery'
import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

import { fetchSkills } from '@/api/skills'
import {
  fetchCategories,
  type Category,
} from '@/api/categories'
import { fetchUsers } from '@/api/users'

import { getAuthUser } from '@/features/auth/model/authUtils'

import {
  Filters,
  type FiltersValue,
} from '@/widgets/Filters/Filters'

import { Header } from '@/widgets/Header'

import { PopularSection } from '@/widgets/HomeSections/PopularSection/PopularSection'
import { NewSection } from '@/widgets/HomeSections/NewSection/NewSection'
import { RecommendedSection } from '@/widgets/HomeSections/RecommendedSection/RecommendedSection'

import { Footer } from '@/widgets/Footer/Footer'

import type {
  HomeSkill,
  HomeUser,
} from '@/widgets/HomeSections/lib/types'

import { filterUsers } from './lib/filterUsers'
import { filterSkills } from './lib/filterSkills'

import styles from './CatalogPage.module.css'

const DEFAULT_FILTERS: FiltersValue = {
  learningType: 'all',
  gender: 'all',
  categories: [],
  subcategories: [],
  cities: [],
}

export default function CatalogPage() {
  const [filters, setFilters] =
    useState<FiltersValue>(DEFAULT_FILTERS)

  const [users, setUsers] = useState<HomeUser[]>([])
  const [skills, setSkills] = useState<HomeSkill[]>([])
  const [categories, setCategories] =
    useState<Category[]>([])

  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const [favoriteIds, setFavoriteIds] = useLocalStorage<string[]>(
    LOCAL_STORAGE_KEYS.FAVORITES,
    [],
  )
  const handleToggleFavorite = (id: string) => {
    setFavoriteIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((favoriteId) => favoriteId !== id)
        : [...currentIds, id],
    )
  }

  const {searchQuery} = useSearchQuery()

  const authUser = getAuthUser()
  const isAuthorized = Boolean(authUser)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        setIsLoading(true)
        setError(false)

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
      } catch (loadError) {
        console.error(
          'Не удалось загрузить данные каталога:',
          loadError,
        )

        if (!cancelled) {
          setError(true)
        }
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

  const filteredUsers = useMemo(() => {
    if (isLoading || error) {
      return []
    }

    let result = filterUsers(
      users,
      skills,
      filters,
      categories,
    ) as HomeUser[]

    result = filterSkills(
      result,
      skills,
      searchQuery,
    )

    return result
  }, [
    users,
    skills,
    filters,
    categories,
    searchQuery,
    isLoading,
    error,
  ])

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <Filters
            value={filters}
            onChange={setFilters}
          />

          <div className={styles.content}>
            {isLoading && (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>
                  Загрузка пользователей...
                </p>
              </div>
            )}

            {!isLoading && error && (
              <div className={styles.emptyState}>
                <p className={styles.emptyTitle}>
                  Не удалось загрузить каталог
                </p>

                <p className={styles.emptyText}>
                  Попробуйте обновить страницу.
                </p>
              </div>
            )}

            {!isLoading &&
              !error &&
              filteredUsers.length === 0 && (
                <div className={styles.emptyState}>
                  <p className={styles.emptyTitle}>
                    {searchQuery ? 'По вашему запросу ничего не найдено' : 'Ничего не найдено'}
                  </p>

                  <p className={styles.emptyText}>
                    Попробуйте изменить параметры фильтрации или сбросить фильтры.
                  </p>
                </div>
              )}

            {!isLoading &&
              !error &&
              filteredUsers.length > 0 && (
                <>
                  <PopularSection
                    title={
                      isAuthorized
                        ? 'Точное совпадение'
                        : 'Популярное'
                    }
                    users={filteredUsers}
                    skills={skills}
                    categories={categories}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                  />

                  <NewSection
                    title={
                      isAuthorized
                        ? 'Новые идеи для обмена'
                        : 'Новое'
                    }
                    users={filteredUsers}
                    skills={skills}
                    categories={categories}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                  />

                  <RecommendedSection
                    users={filteredUsers}
                    skills={skills}
                    categories={categories}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                  />
                </>
              )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
