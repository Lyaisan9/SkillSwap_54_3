import React, { useMemo, useState, useCallback } from 'react';
import { SkillCardProps } from './SkillCard.types';
import { Card } from '@/shared/ui/Card';
import { Button } from '@/shared/ui/Button';
import styles from './SkillCard.module.css';

const NavigationIcon: React.FC<{className: string}> =  ({className}) => (
  <svg
    className={className}
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M10.2061 13.3327C10.323 13.3327 10.4399 13.2896 10.5322 13.1973C10.7106 13.0189 10.7106 12.7236 10.5322 12.5452L6.52086 8.53384C6.22554 8.23852 6.22554 7.75864 6.52086 7.46332L10.5322 3.45198C10.7106 3.27356 10.7106 2.97825 10.5322 2.79983C10.3538 2.62141 10.0585 2.62141 9.88005 2.79983L5.86871 6.81117C5.55494 7.12494 5.37652 7.54946 5.37652 7.99858C5.37652 8.4477 5.54878 8.87222 5.86871 9.18599L9.88005 13.1973C9.97234 13.2835 10.0892 13.3327 10.2061 13.3327Z"
      fill="currentColor"
    />
  </svg>
);

export const SkillCard: React.FC<SkillCardProps> = ({
  skill,
  subcategory,
  variant = 'page',
  actionSlot,
  images = [],
  className = '',
}) => {

  const gallery = useMemo(() => {
    const list: string[] = Array.isArray(images) ? [...images] : [];
    if (skill.imageUrl && !list.includes(skill.imageUrl)) {
      list.unshift(skill.imageUrl);
    }
    return list.filter(Boolean)
  }, [images, skill.imageUrl]);

  const [activeIndex, setActiveIndex] = useState<number>(0);

  const showPrev = useCallback(() => { setActiveIndex((prev) => Math.max(0, prev - 1))}, []);
  const showNext = useCallback(() => { setActiveIndex((prev) => Math.min(gallery.length - 1, prev + 1))}, [gallery.length]);

  const visibleThumbs = gallery.length > 1 ? gallery.slice(1, 3) : [];
  const overlayIndex = gallery.length > 1 ? 1 + visibleThumbs.length : -1;
  const overlayPreviewSrc = overlayIndex >= 0 && overlayIndex < gallery.length ? gallery[overlayIndex] : null;

  const hiddenCount = Math.max(0, gallery.length - 1 - visibleThumbs.length);

  const layoutClass = variant === 'modal' ? styles.innerModal : styles.innerPage;

  return (
    <Card className={`${styles.card} ${className}`}>
      <div className={`${styles.inner} ${layoutClass}`}>
        <div className={styles.textCol}>
          <div className={styles.textBlock}>
            <div className={styles.textBlockHeader}>
              <h2 className={styles.title}>
                {skill.title}
              </h2>
              <h3 className={styles.subtitle}>
                {skill.category} / {subcategory}
              </h3>
            </div>
            <p className={styles.description}>
              {skill.description}
            </p>
          </div>
          <div className={styles.actions}>
            {actionSlot ? (
              actionSlot
            ) : (
              <Button
                variant="primary"
                onClick={() => {}}
              >
                Предложить обмен
              </Button>
            )}
          </div>
        </div>
        <div className={styles.galleryCol}>
          <div className={styles.mainImageWrap}>
            {gallery.length > 1 && (
              <div className={styles.navigation}>
                <Button
                  variant="tertiary"
                  className={styles.arrow}
                  onClick={showPrev}
                  disabled={activeIndex === 0}
                >
                  <NavigationIcon className={styles.arrowIcon}/>
                </Button>
                <Button
                  variant="tertiary"
                  className={styles.arrow}
                  onClick={showNext}
                  disabled={activeIndex === gallery.length - 1}
                >
                  <NavigationIcon className={`${styles.arrowIcon} ${styles.arrowIconRight}`}/>
                </Button>
              </div>
            )}
            {gallery.length > 0 && (
              <img
                src={gallery[activeIndex]}
                alt={skill.title}
                className={styles.mainImage}
              />
            )}
          </div>
          {visibleThumbs.length > 0 && (
            <div
              className={styles.thumbsCol}
              role="tablist"
            >
              {visibleThumbs.map((src, idx) => (
                <button
                  key={`${src}-${idx}`}
                  type="button"
                  className={styles.thumbImageButton}
                  onClick={() => setActiveIndex(idx + 1)}
                >
                  <img
                    src={src}
                    alt={`${skill.title} - миниатюра ${idx + 1}`}
                    className={styles.thumbImage}
                    loading="lazy"
                  />
                </button>
              ))}
              {overlayPreviewSrc && hiddenCount > 0 && (
                <div className={styles.thumbImageButton} >
                  <img
                    src={overlayPreviewSrc}
                    alt="Третье фото в галерее миниатюр"
                    className={`${styles.thumbImage} ${styles.thumbOverlayImage}`}
                  />
                  <div className={styles.thumbMore}>
                    +{hiddenCount}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}

export default SkillCard;
