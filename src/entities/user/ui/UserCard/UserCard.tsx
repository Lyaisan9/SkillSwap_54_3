import { Link } from 'react-router-dom'
import { Card } from '@/shared/ui/Card'
import { Like } from '@/shared/ui/Like'
import { TagGroup } from '@/shared/ui/Tag'
import { formatAge } from '@/shared/lib/helpers'
import { ClockIcon } from './icons'
import styles from './UserCard.module.css'
import type { UserCardProps, UserCardSkill } from './UserCard.types'

const toTagItems = (skills: UserCardSkill[]) =>
  skills.map((skill) => ({ text: skill.title, variant: skill.category }))

export const UserCard = ({
  id,
  name,
  city,
  age,
  avatarUrl,
  avatarSize = 'default',
  description,
  canTeach,
  wantsToLearn,
  isFavorite = false,
  showFavorite = true,
  onToggleFavorite,
  exchangeProposed = false,
  showAction = true,
  detailsHref,
  onDetailsClick,
  className = '',
}: UserCardProps) => {
  return (
    <Card className={`${styles.cardBody} ${className}`}>
      {showFavorite && (
      <Like
        className={styles.likeButton}
        active={isFavorite}
        onClick={() => onToggleFavorite?.(id)}
      />
      )}

      <div className={styles.header}>
        <img
          className={`${styles.avatar} ${avatarSize === 'large' ? styles.avatarLarge : ''}`}
          src={avatarUrl}
          alt=""

        />
        <div className={styles.info}>
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.location}>
            {city}, {formatAge(age)}
          </p>
        </div>
      </div>

      {description && (
        <p className={styles.description}>{description}</p>
      )}

      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Может научить:</h4>
        {canTeach.length > 0 && <TagGroup tags={toTagItems(canTeach)} />}
      </div>

      <div className={styles.section}>
        <h4 className={styles.sectionTitle}>Хочет научиться:</h4>
        {wantsToLearn.length > 0 && <TagGroup tags={toTagItems(wantsToLearn)} />}
      </div>

      { showAction &&
      (exchangeProposed ? (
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
      ))}
    </Card>
  )
}
