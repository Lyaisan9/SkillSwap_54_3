import { useState, useEffect, useRef } from 'react'
import styles from './CategoriesMenu.module.css'

type Category = {
  id: number
  name: string
  icon: string
  subcategories: string[]
}

type Props = {
  direction?: 'down' | 'up'
}

export const CategoriesMenu = ({ direction = 'down' }: Props) => {
  const [isOpen, setIsOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch('/db/categories.json')
      .then((res) => res.json())
      .then((data) => setCategories(data.categories))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEsc)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [isOpen])

  return (
    <div className={`${styles.wrapper} ${direction === 'up' ? styles.up : ''}`}>
      <button className={styles.trigger} onClick={() => setIsOpen(!isOpen)}>
        Все навыки
      </button>

      {isOpen && (
        <div className={styles.dropdown} ref={menuRef}>
          <div className={styles.grid}>
            {categories.map((category) => (
              <div key={category.id} className={styles.category}>
                <img src={category.icon} alt="" className={styles.icon} />
                <div className={styles.categoryColumn}>
                  <h3 className={styles.categoryTitle}>{category.name}</h3>
                  <ul className={styles.subcategoryList}>
                    {category.subcategories.map((sub) => (
                      <li key={sub}>
                        <a href="#" className={styles.subcategoryLink}>
                          {sub}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
