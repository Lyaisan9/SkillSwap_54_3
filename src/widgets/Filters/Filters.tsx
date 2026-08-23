import { useEffect, useMemo, useState } from 'react'
import { Checkbox } from '@/shared/ui/Checkbox/Checkbox'
import { Radio } from '@/shared/ui/Radio/Radio'
import { fetchCategories } from '@/api/categories'
import { fetchUsers } from '@/api/users'
import type { Category } from '@/api/categories'
import type { User } from '@/shared/types'

import styles from './Filters.module.css'

type LearningType = 'all' | 'learn' | 'teach'
type Gender = 'all' | 'мужской' | 'женский'

export interface FiltersValue {
  learningType: LearningType
  gender: Gender
  categories: number[]
  subcategories: string[]
  cities: string[]
}

interface FiltersProps {
  value?: FiltersValue
  onChange?: (filters: FiltersValue) => void
}

const DEFAULT_FILTERS: FiltersValue = {
  learningType: 'all',
  gender: 'all',
  categories: [],
  subcategories: [],
  cities: [],
}

export const Filters = ({
  value = DEFAULT_FILTERS,
  onChange,
}: FiltersProps) => {
  const [categories, setCategories] = useState<Category[]>([])
  const [cities, setCities] = useState<string[]>([])

  const [expandedCategories, setExpandedCategories] = useState<number[]>([])
  const [showAllCategories, setShowAllCategories] = useState(false)
  const [showAllCities, setShowAllCities] = useState(false)

  const [loadingCategories, setLoadingCategories] = useState(true)
  const [loadingCities, setLoadingCities] = useState(true)

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories()
        setCategories(data)
      } catch (error) {
        console.error('Не удалось загрузить категории:', error)
      } finally {
        setLoadingCategories(false)
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    const loadCities = async () => {
      try {
        const users: User[] = await fetchUsers()

        const uniqueCities = Array.from(
          new Set(
            users
              .map((user) => user.city)
              .filter(Boolean),
          ),
        )

        setCities(uniqueCities)
      } catch (error) {
        console.error('Не удалось загрузить города:', error)
      } finally {
        setLoadingCities(false)
      }
    }

    loadCities()
  }, [])

  const updateFilters = (newFilters: FiltersValue) => {
    onChange?.(newFilters)
  }

  const handleLearningTypeChange = (learningType: LearningType) => {
    updateFilters({
      ...value,
      learningType,
    })
  }

  const handleGenderChange = (gender: Gender) => {
    updateFilters({
      ...value,
      gender,
    })
  }

  const toggleCategory = (categoryId: number) => {
    const category = categories.find((item) => item.id === categoryId)

    if (!category) return

    const isFullySelected =
      category.subcategories.length > 0 &&
      category.subcategories.every((subcategory) =>
        value.subcategories.includes(subcategory),
      )

    const isPartiallySelected = isCategoryIndeterminate(category)

    if (isFullySelected || isPartiallySelected) {
      updateFilters({
        ...value,
        categories: value.categories.filter(
          (id) => id !== categoryId,
        ),
        subcategories: value.subcategories.filter(
          (subcategory) =>
            !category.subcategories.includes(subcategory),
        ),
      })

      return
    }

    updateFilters({
      ...value,
      categories: value.categories.includes(categoryId)
        ? value.categories
        : [...value.categories, categoryId],
      subcategories: [
        ...value.subcategories,
        ...category.subcategories.filter(
          (subcategory) =>
            !value.subcategories.includes(subcategory),
        ),
      ],
    })
  }

  const toggleSubcategory = (
    subcategory: string,
    categoryId: number,
  ) => {
    const category = categories.find((item) => item.id === categoryId)

    if (!category) return

    const isSelected = value.subcategories.includes(subcategory)

    const newSubcategories = isSelected
      ? value.subcategories.filter(
          (item) => item !== subcategory,
        )
      : [...value.subcategories, subcategory]

    const allSubcategoriesSelected =
      category.subcategories.length > 0 &&
      category.subcategories.every((item) =>
        newSubcategories.includes(item),
      )

    const newCategories = allSubcategoriesSelected
      ? value.categories.includes(categoryId)
        ? value.categories
        : [...value.categories, categoryId]
      : value.categories.filter(
          (id) => id !== categoryId,
        )

    updateFilters({
      ...value,
      categories: newCategories,
      subcategories: newSubcategories,
    })
  }

  const toggleCategoryExpanded = (categoryId: number) => {
    setExpandedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    )
  }

  const isCategoryIndeterminate = (category: Category) => {
    const selectedCount = category.subcategories.filter(
      (subcategory) =>
        value.subcategories.includes(subcategory),
    ).length

    return (
      selectedCount > 0 &&
      selectedCount < category.subcategories.length
    )
  }

  const isCategorySelected = (category: Category) => {
    return (
      category.subcategories.length > 0 &&
      category.subcategories.every((subcategory) =>
        value.subcategories.includes(subcategory),
      )
    )
  }

  const toggleCity = (city: string) => {
    const isSelected = value.cities.includes(city)

    const newCities = isSelected
      ? value.cities.filter((item) => item !== city)
      : [...value.cities, city]

    updateFilters({
      ...value,
      cities: newCities,
    })
  }

  const resetFilters = () => {
    updateFilters({
      ...DEFAULT_FILTERS,
      categories: [],
      subcategories: [],
      cities: [],
    })
  }

  const selectedFiltersCount = useMemo(() => {
    let count = 0

    if (value.learningType !== 'all') {
      count += 1
    }

    if (value.gender !== 'all') {
      count += 1
    }

    count += value.subcategories.length
    count += value.cities.length

    value.categories.forEach((categoryId) => {
      const category = categories.find(
        (item) => item.id === categoryId,
      )

      if (
        category &&
        category.subcategories.length === 0
      ) {
        count += 1
      }
    })

    return count
  }, [value, categories])

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, 4)

  const visibleCities = showAllCities
    ? cities
    : cities.slice(0, 6)

  return (
    <aside className={styles.filters}>

      <div className={styles.header}>
        <h2 className={styles.title}>
          Фильтры
          {selectedFiltersCount > 0 && (
            <span className={styles.count}>
              {' '}
              ({selectedFiltersCount})
            </span>
          )}
        </h2>

        {selectedFiltersCount > 0 && (
          <button
            type="button"
            className={styles.reset}
            onClick={resetFilters}
          >
            Сбросить
            <span className={styles.resetIcon}>×</span>
          </button>
        )}
      </div>

      <section className={styles.section}>
        <div className={styles.radioList}>
          <Radio
            name="learningType"
            checked={value.learningType === 'all'}
            label="Всё"
            onChange={() =>
              handleLearningTypeChange('all')
            }
          />

          <Radio
            name="learningType"
            checked={value.learningType === 'learn'}
            label="Хочу научиться"
            onChange={() =>
              handleLearningTypeChange('learn')
            }
          />

          <Radio
            name="learningType"
            checked={value.learningType === 'teach'}
            label="Могу научить"
            onChange={() =>
              handleLearningTypeChange('teach')
            }
          />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          Навыки
        </h3>

        {loadingCategories ? (
          <span className={styles.loading}>
            Загрузка...
          </span>
        ) : (
          <>
            <div className={styles.categoryList}>
              {visibleCategories.map((category) => {
                const isExpanded =
                  expandedCategories.includes(category.id)

                const isSelected =
                  isCategorySelected(category)

                const isIndeterminate =
                  isCategoryIndeterminate(category)

                return (
                  <div
                    key={category.id}
                    className={styles.category}
                  >
                    <div className={styles.categoryRow}>
                      <Checkbox
                        checked={isSelected}
                        indeterminate={isIndeterminate}
                        label={category.name}
                        onChange={() =>
                          toggleCategory(category.id)
                        }
                      />

                      {category.subcategories.length > 0 && (
                        <button
                          type="button"
                          className={`${styles.expandButton} ${
                            isExpanded
                              ? styles.expandButtonOpened
                              : ''
                          }`}
                          onClick={() =>
                            toggleCategoryExpanded(
                              category.id,
                            )
                          }
                          aria-label={
                            isExpanded
                              ? `Свернуть ${category.name}`
                              : `Развернуть ${category.name}`
                          }
                        >
                          <span
                            className={styles.arrow}
                          />
                        </button>
                      )}
                    </div>

                    {isExpanded && (
                      <div
                        className={
                          styles.subcategoryList
                        }
                      >
                        {category.subcategories.map(
                          (subcategory) => (
                            <Checkbox
                              key={subcategory}
                              checked={value.subcategories.includes(
                                subcategory,
                              )}
                              label={subcategory}
                              onChange={() =>
                                toggleSubcategory(
                                  subcategory,
                                  category.id,
                                )
                              }
                            />
                          ),
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {categories.length > 4 && (
              <button
                type="button"
                className={styles.link}
                onClick={() =>
                  setShowAllCategories(
                    (current) => !current,
                  )
                }
              >
                {showAllCategories
                  ? 'Свернуть'
                  : 'Все категории'}
                <span
                  className={`${styles.linkArrow} ${
                    showAllCategories
                      ? styles.linkArrowOpened
                      : ''
                  }`}
                />
              </button>
            )}
          </>
        )}
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          Пол автора
        </h3>

        <div className={styles.radioList}>
          <Radio
            name="gender"
            checked={value.gender === 'all'}
            label="Не имеет значения"
            onChange={() =>
              handleGenderChange('all')
            }
          />

          <Radio
            name="gender"
            checked={value.gender === 'мужской'}
            label="Мужской"
            onChange={() =>
              handleGenderChange('мужской')
            }
          />

          <Radio
            name="gender"
            checked={value.gender === 'женский'}
            label="Женский"
            onChange={() =>
              handleGenderChange('женский')
            }
          />
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>
          Город
        </h3>

        {loadingCities ? (
          <span className={styles.loading}>
            Загрузка...
          </span>
        ) : (
          <>
            <div className={styles.cityList}>
              {visibleCities.map((city) => (
                <Checkbox
                  key={city}
                  checked={value.cities.includes(city)}
                  label={city}
                  onChange={() => toggleCity(city)}
                />
              ))}
            </div>

            {cities.length > 6 && (
              <button
                type="button"
                className={styles.link}
                onClick={() =>
                  setShowAllCities(
                    (current) => !current,
                  )
                }
              >
                {showAllCities
                  ? 'Свернуть'
                  : 'Все города'}
                <span
                  className={`${styles.linkArrow} ${
                    showAllCities
                      ? styles.linkArrowOpened
                      : ''
                  }`}
                />
              </button>
            )}
          </>
        )}
      </section>
    </aside>
  )
}

export default Filters
