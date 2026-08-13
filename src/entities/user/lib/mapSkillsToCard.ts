import type { UserCardSkill, SkillCategory } from '../ui/UserCard'

/**
 * Слаг категории по числовому id из categories.json.
 * Порядок id зафиксирован в моках (1..6) и совпадает с вариантами Tag.
 */
const CATEGORY_SLUG_BY_ID: Record<number, SkillCategory> = {
  1: 'business',
  2: 'creative',
  3: 'languages',
  4: 'education',
  5: 'home',
  6: 'health',
}

type RawSkill = {
  id: string
  title: string
  categoryId: number
}

type RawCategory = {
  id: number
  subcategories: string[]
}

/**
 * Навыки, которым юзер УЧИТ (user.skills — это id из skills.json).
 * У каждого skill в skills.json уже есть свой categoryId — просто берём его.
 */
export function mapTeachSkillsToCard(skillIds: string[], skillsById: Record<string, RawSkill>): UserCardSkill[] {
  return skillIds.map((id) => {
    const skill = skillsById[id]
    return {
      id,
      title: skill?.title ?? id,
      category: CATEGORY_SLUG_BY_ID[skill?.categoryId ?? 0] ?? 'languages',
    }
  })
}

/**
 * Навыки, которые юзер ХОЧЕТ ИЗУЧИТЬ (user.wantsToLearn — это просто строки,
 * без id и без categoryId). Категорию ищем по совпадению строки с одной из
 * subcategories внутри categories.json.
 */
export function mapWantsToLearnToCard(titles: string[], categories: RawCategory[]): UserCardSkill[] {
  return titles.map((title) => {
    const category = categories.find((c) => c.subcategories.includes(title))
    return {
      id: title,
      title,
      category: CATEGORY_SLUG_BY_ID[category?.id ?? 0] ?? 'languages',
    }
  })
}