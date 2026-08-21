import type { TagProps } from '@/shared/ui/Tag'

/**
 * Категория навыка — определяет цвет тега.
 * Совпадает с вариантами Tag, кроме служебного 'more' (он для счётчика +N).
 * Тип берём из самого Tag (TagProps['variant']), а не заводим свой список
 * заново — так они не разъедутся, если в Tag добавят/переименуют категорию.
 */
export type SkillCategory = Exclude<NonNullable<TagProps['variant']>, 'more'>

/**
 * Один навык в списке «Может научить» / «Хочет научиться».
 * Карточка не ходит в моки за категорией — она приходит уже готовой в пропсах.
 * Сопоставление id → title → category делает слой данных, не UserCard.
 */
export interface UserCardSkill {
  id: string
  title: string
  category: SkillCategory
}

export interface UserCardProps {
  /** id пользователя, прокидывается в колбэки */
  id: string
  name: string
  city: string
  /** возраст числом, карточка сама склоняет «год/года/лет» */
  age: number
  avatarUrl: string
  avatarSize?: 'default' | 'large'
  description?: string
  canTeach: UserCardSkill[]
  wantsToLearn: UserCardSkill[]
  /** заполнено ли сердечко */
  isFavorite?: boolean
  showFavorite?: boolean
  onToggleFavorite?: (id: string) => void
  /** показывает вариант кнопки «Обмен предложен» вместо «Подробнее» */
  exchangeProposed?: boolean
  showAction?: boolean
  /** если передан — кнопка «Подробнее» рендерится как ссылка на страницу профиля */
  detailsHref?: string
  onDetailsClick?: (id: string) => void
  className?: string
}
