import clsx from 'clsx'
import { Card } from '@/shared/ui/Card'
import type { IllustratedCardProps } from './types'
import styles from './IllustratedCard.module.css'

export function IllustratedCard({
  image,
  title,
  description,
  imageAlt = '',
  className,
}: IllustratedCardProps) {
  return (
    <Card className={clsx(styles.illustratedCard, className)}>
      <img className={styles.image} src={image} alt={imageAlt} />

      <div className={styles.content}>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.description}>{description}</p>
      </div>
    </Card>
  )
}
