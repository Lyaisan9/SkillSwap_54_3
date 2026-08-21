import type { FiltersValue } from '@/widgets/Filters/Filters'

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

function matchesLearningType(
  user: CatalogUser,
  filters: FiltersValue,
  teachSubcategories: string[],
): boolean {
  if (filters.learningType === 'all') {
    return true
  }

  if (filters.learningType === 'teach') {
    if (filters.subcategories.length === 0) {
      return user.skills.length > 0
    }

    return teachSubcategories.some((subcategory) =>
      filters.subcategories.includes(subcategory),
    )
  }

  if (filters.learningType === 'learn') {
    if (filters.subcategories.length === 0) {
      return user.wantsToLearn.length > 0
    }

    return user.wantsToLearn.some((subcategory) =>
      filters.subcategories.includes(subcategory),
    )
  }

  return true
}

function matchesSkills(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
  filters: FiltersValue,
): boolean {
  const hasCategoryFilter = filters.categories.length > 0
  const hasSubcategoryFilter = filters.subcategories.length > 0

  if (!hasCategoryFilter && !hasSubcategoryFilter) {
    return true
  }

  const teachSubcategories = getUserTeachSubcategories(
    user,
    skillsById,
  )

  const teachCategoryIds = getUserTeachCategoryIds(
    user,
    skillsById,
  )

  const categoryMatches =
    !hasCategoryFilter ||
    filters.categories.some((categoryId) =>
      teachCategoryIds.includes(categoryId),
    )

  const subcategoryMatches =
    !hasSubcategoryFilter ||
    filters.subcategories.some((subcategory) =>
      teachSubcategories.includes(subcategory),
    )

  return categoryMatches && subcategoryMatches
}

export function userMatchesFilters(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
  filters: FiltersValue,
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

  const teachSubcategories = getUserTeachSubcategories(
    user,
    skillsById,
  )

  if (
    !matchesLearningType(
      user,
      filters,
      teachSubcategories,
    )
  ) {
    return false
  }

  if (
    !matchesSkills(
      user,
      skillsById,
      filters,
    )
  ) {
    return false
  }

  return true
}

export function filterUsers(
  users: CatalogUser[],
  skills: CatalogSkill[],
  filters: FiltersValue,
): CatalogUser[] {
  const skillsById = Object.fromEntries(
    skills.map((skill) => [skill.id, skill]),
  )

  return users.filter((user) =>
    userMatchesFilters(
      user,
      skillsById,
      filters,
    ),
  )
}