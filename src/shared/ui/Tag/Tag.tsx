import {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';

import styles from './Tag.module.css';

export type TagVariant =
  | 'business'
  | 'creative'
  | 'languages'
  | 'education'
  | 'home'
  | 'health'
  | 'more';

const TAG_COLORS: Record<TagVariant, string> = {
  business: 'var(--color-tag-business)',
  creative: 'var(--color-tag-creative)',
  languages: 'var(--color-tag-languages)',
  education: 'var(--color-tag-education)',
  home: 'var(--color-tag-home)',
  health: 'var(--color-tag-health)',
  more: 'var(--color-tag-more)',
};

export interface TagProps {
  text: string;
  variant?: TagVariant;
  className?: string;
  measureType?: 'item' | 'hidden';
}

export const Tag = ({
  text,
  variant = 'languages',
  className,
  measureType,
}: TagProps) => {
  const style = {
    '--tag-background': TAG_COLORS[variant],
  } as CSSProperties;

  return (
    <span
      className={`${styles.tag} ${className ?? ''}`}
      style={style}
      data-tag-measure={measureType}
    >
      {text}
    </span>
  );
};

export interface TagGroupItem {
  text: string;
  variant: TagVariant;
}

export interface TagGroupProps {
  tags: TagGroupItem[];
  className?: string;
}

export const TagGroup = ({ tags, className }: TagGroupProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const [visibleCount, setVisibleCount] = useState(tags.length);

  const tagKeys = useMemo(
    () => tags.map((tag, index) => `${tag.text}-${index}`),
    [tags],
  );

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;

    if (!container || !measure) {
      return undefined;
    }

    const calculateVisibleCount = () => {
      const availableWidth = container.clientWidth;

      const measuredTags = Array.from(
        measure.querySelectorAll<HTMLElement>(
          `[data-tag-measure='item']`,
        ),
      );

      const hiddenTag = measure.querySelector<HTMLElement>(
        `[data-tag-measure='hidden']`,
      );

      if (availableWidth <= 0 || measuredTags.length === 0) {
        setVisibleCount(tags.length);
        return;
      }

      const gap =
        Number.parseFloat(getComputedStyle(container).columnGap) || 0;

      const tagWidths = measuredTags.map((tag) => tag.offsetWidth);
      const hiddenTagWidth = hiddenTag?.offsetWidth ?? 0;

      let usedWidth = 0;
      let nextVisibleCount = tags.length;

      for (let index = 0; index < tagWidths.length; index += 1) {
        const widthWithGap =
          index === 0 ? tagWidths[index] : gap + tagWidths[index];

        const remainingCount = tags.length - index - 1;

        const overflowWidth =
          remainingCount > 0 ? gap + hiddenTagWidth : 0;

        if (
          usedWidth + widthWithGap + overflowWidth >
          availableWidth
        ) {
          nextVisibleCount = index;
          break;
        }

        usedWidth += widthWithGap;
      }

      setVisibleCount(nextVisibleCount);
    };

    calculateVisibleCount();

    const resizeObserver = new ResizeObserver(calculateVisibleCount);

    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
    };
  }, [tags]);

  const hiddenCount = tags.length - visibleCount;
  const visibleTags = tags.slice(0, visibleCount);

  return (
    <div
      className={`${styles.group} ${className ?? ''}`}
      ref={containerRef}
      aria-label={tags.map((tag) => tag.text).join(', ')}
    >
      {visibleTags.map((tag, index) => (
        <Tag
          key={tagKeys[index]}
          text={tag.text}
          variant={tag.variant}
        />
      ))}

      {hiddenCount > 0 && (
        <Tag text={`+${hiddenCount}`} variant="more" />
      )}

      <div
        className={styles.measure}
        ref={measureRef}
        aria-hidden="true"
      >
        {tags.map((tag, index) => (
          <Tag
            key={`measure-${tagKeys[index]}`}
            text={tag.text}
            variant={tag.variant}
            className={styles.measureTag}
            measureType="item"
          />
        ))}

        <Tag
          text={`+${tags.length}`}
          variant="more"
          className={styles.measureTag}
          measureType="hidden"
        />
      </div>
    </div>
  );
};
