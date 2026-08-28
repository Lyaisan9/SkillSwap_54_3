import type { FiltersValue } from '@/widgets/Filters/Filters'
import type { Category } from '@/api/categories'

export interface CatalogSkill {
  id: string
  title: string
  categoryId: number
  subcategory: string
}

export interface CatalogUser {
  id: string
  name: string
  city: string
  gender: string
  dateOfBirth: string
  photo: string
  about: string
  skills: string[]
  wantsToLearn: string[]
}

// Подкатегория (строка) -> id её категории. Собирается из categories.json,
// нужно, чтобы сопоставлять «Хочу научиться» (там подкатегории-строки) с
// выбранной категорией.
function buildSubcategoryToCategoryId(
  categories: Category[],
): Record<string, number> {
  const map: Record<string, number> = {}

  categories.forEach((category) => {
    category.subcategories.forEach((subcategory) => {
      map[subcategory] = category.id
    })
  })

  return map
}

// Подкатегории, которым пользователь МОЖЕТ научить (из его skills)
function getUserTeachSubcategories(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
): string[] {
  return user.skills
    .map((skillId) => skillsById[skillId]?.subcategory)
    .filter(
      (subcategory): subcategory is string =>
        Boolean(subcategory),
    )
}

// Категории, которым пользователь МОЖЕТ научить
function getUserTeachCategoryIds(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
): number[] {
  return user.skills
    .map((skillId) => skillsById[skillId]?.categoryId)
    .filter(
      (categoryId): categoryId is number =>
        typeof categoryId === 'number',
    )
}

// Категории, которым пользователь ХОЧЕТ научиться
function getUserLearnCategoryIds(
  user: CatalogUser,
  subcategoryToCategoryId: Record<string, number>,
): number[] {
  return user.wantsToLearn
    .map((subcategory) => subcategoryToCategoryId[subcategory])
    .filter(
      (categoryId): categoryId is number =>
        typeof categoryId === 'number',
    )
}

// Единая проверка типа обучения + категории/подкатегории. Это матчинг для
// обмена: «Могу научить X» ищет тех, кто ХОЧЕТ научиться X; «Хочу научиться X»
// ищет тех, кто МОЖЕТ научить X; «Все» — по любому из двух. Категория и
// подкатегория комбинируются между собой логикой AND.
function matchesTypeAndSkills(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
  filters: FiltersValue,
  subcategoryToCategoryId: Record<string, number>,
): boolean {
  const teachCategoryIds = getUserTeachCategoryIds(user, skillsById)
  const teachSubcategories = getUserTeachSubcategories(user, skillsById)
  const learnCategoryIds = getUserLearnCategoryIds(
    user,
    subcategoryToCategoryId,
  )
  const learnSubcategories = user.wantsToLearn

  let categoryPool: number[]
  let subcategoryPool: string[]

  if (filters.learningType === 'teach') {
    // «Могу научить X» → ищем тех, кто хочет научиться X
    categoryPool = learnCategoryIds
    subcategoryPool = learnSubcategories
  } else if (filters.learningType === 'learn') {
    // «Хочу научиться X» → ищем тех, кто может научить X
    categoryPool = teachCategoryIds
    subcategoryPool = teachSubcategories
  } else {
    categoryPool = [...teachCategoryIds, ...learnCategoryIds]
    subcategoryPool = [...teachSubcategories, ...learnSubcategories]
  }

  const hasCategoryFilter = filters.categories.length > 0
  const hasSubcategoryFilter = filters.subcategories.length > 0

  // Категория/подкатегория не выбраны — фильтруем только по типу обучения
  if (!hasCategoryFilter && !hasSubcategoryFilter) {
    if (filters.learningType === 'all') {
      return true
    }

    return categoryPool.length > 0 || subcategoryPool.length > 0
  }

  const categoryMatches =
    !hasCategoryFilter ||
    filters.categories.some((categoryId) =>
      categoryPool.includes(categoryId),
    )

  const subcategoryMatches =
    !hasSubcategoryFilter ||
    filters.subcategories.some((subcategory) =>
      subcategoryPool.includes(subcategory),
    )

  return categoryMatches && subcategoryMatches
}

export function userMatchesFilters(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
  filters: FiltersValue,
  subcategoryToCategoryId: Record<string, number>,
): boolean {
  if (
    filters.gender !== 'all' &&
    user.gender !== filters.gender
  ) {
    return false
  }

  if (
    filters.cities.length > 0 &&
    !filters.cities.includes(user.city)
  ) {
    return false
  }

  return matchesTypeAndSkills(
    user,
    skillsById,
    filters,
    subcategoryToCategoryId,
  )
}

export function filterUsers(
  users: CatalogUser[],
  skills: CatalogSkill[],
  filters: FiltersValue,
  categories: Category[],
): CatalogUser[] {
  const skillsById = Object.fromEntries(
    skills.map((skill) => [skill.id, skill]),
  )

  const subcategoryToCategoryId =
    buildSubcategoryToCategoryId(categories)

  return users.filter((user) =>
    userMatchesFilters(
      user,
      skillsById,
      filters,
      subcategoryToCategoryId,
    ),
  )
}
