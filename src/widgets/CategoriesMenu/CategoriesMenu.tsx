import { useState, useEffect, useRef } from 'react'
import styles from './CategoriesMenu.module.css'
import { fetchCategories, type Category } from '@/api/categories'

type Props = {
  direction?: 'down' | 'up'
}

export const CategoriesMenu = ({ direction = 'down' }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => {
        console.error('Ошибка загрузки категорий:', err)
      })
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen])

  return (
    <div className={`${styles.wrapper} ${direction === 'up' ? styles.up : ''}`} ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        Все навыки
        <img
          src="/icons/arrow-down.svg"
          alt=""
          className={`${styles.arrow} ${isOpen ? styles.arrowOpen : ''}`}
        />
      </button>

      {isOpen && (
        <nav aria-label="Категории навыков">
          <div className={styles.dropdown}>
            <div className={styles.grid}>
              {categories.map((category) => (
                <div key={category.id} className={styles.category}>
                  <img src={category.icon} alt="" className={styles.icon} />

                  <div className={styles.categoryColumn}>
                    <h3 className={styles.categoryTitle}>{category.name}</h3>

                    <ul className={styles.subcategoryList}>
                      {category.subcategories.map((sub) => (
                        <li key={sub}>
                          <button
                            type="button"
                            className={styles.subcategoryLink}
                            onClick={() => setIsOpen(false)}
                          >
                            {sub}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </nav>
      )}
    </div>
  )
}
