import { useEffect, useMemo, useState } from 'react'
import { generatePath } from 'react-router-dom'
import { fetchUsers } from '@/api/users'
import { fetchSkills } from '@/api/skills'
import { fetchCategories, type Category } from '@/api/categories'
import { UserCard } from '@/entities/user'
import { mapTeachSkillsToCard, mapWantsToLearnToCard } from '@/entities/user/lib/mapSkillsToCard'
import { calculateAge } from '@/shared/lib/helpers'
import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS, ROUTES } from '@/shared/lib/constants'
import { Footer } from '@/shared/ui/Footer/Footer'
import { Spinner } from '@/shared/ui/Spinner'
import { Filters, type FiltersValue } from '@/widgets/Filters/Filters'
import { userMatchesFilters, type CatalogSkill, type CatalogUser } from './lib/filterUsers'
import styles from './CatalogPage.module.css'

const DEFAULT_FILTERS: FiltersValue = {
  learningType: 'all',
  gender: 'all',
  categories: [],
  subcategories: [],
  cities: [],
}

const LEARNING_TYPE_LABEL: Record<'learn' | 'teach', string> = {
  learn: 'Хочу научиться',
  teach: 'Могу научить',
}

const GENDER_LABEL: Record<'мужской' | 'женский', string> = {
  мужской: 'Мужской',
  женский: 'Женский',
}

function SortIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M4 3v10M4 3 1.5 5.5M4 3l2.5 2.5M12 13V3M12 13l2.5-2.5M12 13l-2.5-2.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function CatalogPage() {
  const [users, setUsers] = useState<CatalogUser[]>([])
  const [skillsById, setSkillsById] = useState<Record<string, CatalogSkill>>({})
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const [filters, setFilters] = useState<FiltersValue>(DEFAULT_FILTERS)
  const [sortNewestFirst, setSortNewestFirst] = useState(true)
  const [favorites, setFavorites] = useLocalStorage<string[]>(LOCAL_STORAGE_KEYS.FAVORITES, [])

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

        setUsers(rawUsers as unknown as CatalogUser[])

        const skills = rawSkills as unknown as CatalogSkill[]
        setSkillsById(Object.fromEntries(skills.map((skill) => [skill.id, skill])))

        setCategories(rawCategories)
      } catch (error) {
        console.error('Не удалось загрузить каталог:', error)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  const filteredUsers = useMemo(() => {
    const result = users.filter((user) => userMatchesFilters(user, skillsById, filters))
    return sortNewestFirst ? [...result].reverse() : result
  }, [users, skillsById, filters, sortNewestFirst])

  const toggleFavorite = (id: string) => {
    setFavorites((current) =>
      current.includes(id) ? current.filter((favId) => favId !== id) : [...current, id],
    )
  }

  const appliedChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = []

    if (filters.learningType !== 'all') {
      chips.push({
        key: 'learningType',
        label: LEARNING_TYPE_LABEL[filters.learningType],
        onRemove: () => setFilters((current) => ({ ...current, learningType: 'all' })),
      })
    }

    if (filters.gender !== 'all') {
      chips.push({
        key: 'gender',
        label: GENDER_LABEL[filters.gender],
        onRemove: () => setFilters((current) => ({ ...current, gender: 'all' })),
      })
    }

    filters.subcategories.forEach((subcategory) => {
      chips.push({
        key: `subcategory-${subcategory}`,
        label: subcategory,
        onRemove: () =>
          setFilters((current) => ({
            ...current,
            subcategories: current.subcategories.filter((item) => item !== subcategory),
          })),
      })
    })

    filters.cities.forEach((city) => {
      chips.push({
        key: `city-${city}`,
        label: city,
        onRemove: () =>
          setFilters((current) => ({
            ...current,
            cities: current.cities.filter((item) => item !== city),
          })),
      })
    })

    return chips
  }, [filters])

  return (
    <>
      <main className={styles.page}>
        <div className={styles.container}>
          <Filters value={filters} onChange={setFilters} />

          <div className={styles.content}>
            {appliedChips.length > 0 && (
              <div className={styles.chips}>
                {appliedChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    className={styles.chip}
                    onClick={chip.onRemove}
                  >
                    {chip.label}
                    <span className={styles.chipRemove}>×</span>
                  </button>
                ))}
              </div>
            )}

            <div className={styles.resultsHeader}>
              <h1 className={styles.title}>Подходящие предложения: {filteredUsers.length}</h1>

              <button
                type="button"
                className={styles.sortButton}
                onClick={() => setSortNewestFirst((current) => !current)}
              >
                <SortIcon />
                Сначала новые
              </button>
            </div>

            {isLoading ? (
              <div className={styles.loading}>
                <Spinner />
              </div>
            ) : filteredUsers.length === 0 ? (
              <p className={styles.empty}>Ничего не найдено по заданным фильтрам</p>
            ) : (
              <div className={styles.grid}>
                {filteredUsers.map((user) => (
                  <UserCard
                    key={user.id}
                    id={user.id}
                    name={user.name}
                    city={user.city}
                    age={calculateAge(user.dateOfBirth)}
                    avatarUrl={user.photo}
                    canTeach={mapTeachSkillsToCard(user.skills, skillsById)}
                    wantsToLearn={mapWantsToLearnToCard(user.wantsToLearn, categories)}
                    isFavorite={favorites.includes(user.id)}
                    onToggleFavorite={toggleFavorite}
                    detailsHref={
                      user.skills[0]
                        ? generatePath(ROUTES.SKILL, { id: user.skills[0] })
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
