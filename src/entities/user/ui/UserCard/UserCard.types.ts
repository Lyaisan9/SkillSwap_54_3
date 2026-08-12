/**
 * Один навык в списке «Может научить» / «Хочет научиться».
 * Компонент карточки не знает про API — он ожидает уже готовые,
 * человекочитаемые данные, а не id'шники из users.json/skills.json.
 * Сопоставление id → title делает слой данных (api/сущности), не карточка.
 */
export interface UserCardSkill {
  id: string
  title: string
}

export interface UserCardProps {
  /** id пользователя, прокидывается в колбэки */
  id: string
  name: string
  city: string
  /** возраст числом, карточка сама склоняет «год/года/лет» */
  age: number
  avatarUrl: string
  canTeach: UserCardSkill[]
  wantsToLearn: UserCardSkill[]
  /** сколько тегов показывать в каждом блоке до появления счётчика +N. По умолчанию 3 */
  maxVisibleSkills?: number
  /** заполнено ли сердечко */
  isFavorite?: boolean
  onToggleFavorite?: (id: string) => void
  /** показывает вариант кнопки «Обмен предложен» вместо «Подробнее» */
  exchangeProposed?: boolean
  /** если передан — кнопка «Подробнее» рендерится как ссылка на страницу профиля */
  detailsHref?: string
  onDetailsClick?: (id: string) => void
  className?: string
}