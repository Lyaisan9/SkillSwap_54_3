import { Link } from 'react-router-dom'
import { formatAge } from '@/shared/lib/helpers'
import { HeartIcon, ClockIcon } from './icons'
import styles from './UserCard.module.css'
import type { UserCardProps, UserCardSkill } from './UserCard.types'

const TAG_COLOR_CLASSES = [
  styles.tagBusiness,
  styles.tagCreative,
  styles.tagLanguages,
  styles.tagEducation,
  styles.tagHome,
  styles.tagHealth,
] as const

type SkillListProps = {
  skills: UserCardSkill[]
  maxVisible: number
}

const SkillList = ({ skills, maxVisible }: SkillListProps) => {
  if (skills.length === 0) return null

  const visibleSkills = skills.slice(0, maxVisible)
  const hiddenCount = skills.length - visibleSkills.length

  return (
    <ul className={styles.skillList}>
      {visibleSkills.map((skill, index) => (
        <li
          key={skill.id}
          className={`${styles.skillTag} ${TAG_COLOR_CLASSES[index % TAG_COLOR_CLASSES.length]}`}
        >
          {skill.title}
        </li>
      ))}
      {hiddenCount > 0 && (
        <li className={`${styles.skillTag} ${styles.skillTagMore}`}>+{hiddenCount}</li>
      )}
    </ul>
  )
}

export const UserCard = ({
  id,
  name,
  city,
  age,
  avatarUrl,
  canTeach,
  wantsToLearn,
  maxVisibleSkills = 3,
  isFavorite = false,
  onToggleFavorite,
  exchangeProposed = false,
  detailsHref,
  onDetailsClick,
  className = '',
}: UserCardProps) => {
  return (
    <article className={`${styles.card} ${className}`}>
      <button
        type="button"
        className={styles.favoriteButton}
        onClick={() => onToggleFavorite?.(id)}
        aria-pressed={isFavorite}
        aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      >
        <HeartIcon filled={isFavorite} />
      </button>

      <div className={styles.header}>
        <img className={styles.avatar} src={avatarUrl} alt="" />
        <div className={styles.info}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.location}>
            {city}, {formatAge(age)}
          </p>
        </div>
      </div>

      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Может научить:</h4>
        <SkillList skills={canTeach} maxVisible={maxVisibleSkills} />
      </div>

      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Хочет научиться:</h4>
        <SkillList skills={wantsToLearn} maxVisible={maxVisibleSkills} />
      </div>

      {exchangeProposed ? (
        <button type="button" className={styles.exchangeProposedButton} disabled>
          <ClockIcon />
          Обмен предложен
        </button>
      ) : detailsHref ? (
        <Link to={detailsHref} className={styles.detailsButton}>
          Подробнее
        </Link>
      ) : (
        <button type="button" className={styles.detailsButton} onClick={() => onDetailsClick?.(id)}>
          Подробнее
        </button>
      )}
    </article>
  )
}