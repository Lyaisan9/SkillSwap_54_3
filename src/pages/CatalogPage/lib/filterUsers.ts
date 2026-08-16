import type { FiltersValue } from '@/widgets/Filters/Filters'

export interface CatalogSkill {
  id: string
  title: string
  categoryId: number
  subcategory: string
}

/**
 * Форма пользователя, которая реально приходит из public/db/users.json.
 * Не совпадает с shared/types User (там нет skills/wantsToLearn/dateOfBirth/photo) —
 * заводим локальный тип по тому же принципу, что entities/user/lib/mapSkillsToCard.ts.
 */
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

export function userMatchesFilters(
  user: CatalogUser,
  skillsById: Record<string, CatalogSkill>,
  filters: FiltersValue,
): boolean {
  if (filters.gender !== 'all' && user.gender !== filters.gender) {
    return false
  }

  if (filters.cities.length > 0 && !filters.cities.includes(user.city)) {
    return false
  }

  if (filters.subcategories.length === 0) {
    return true
  }

  const teachSubcategories = user.skills
    .map((id) => skillsById[id]?.subcategory)
    .filter((subcategory): subcategory is string => Boolean(subcategory))

  const teachMatches = teachSubcategories.some((subcategory) =>
    filters.subcategories.includes(subcategory),
  )

  const learnMatches = user.wantsToLearn.some((subcategory) =>
    filters.subcategories.includes(subcategory),
  )

  if (filters.learningType === 'teach') return teachMatches
  if (filters.learningType === 'learn') return learnMatches

  return teachMatches || learnMatches
}
