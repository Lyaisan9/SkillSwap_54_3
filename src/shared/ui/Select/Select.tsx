import { useState, useRef, useEffect, ReactNode, useId } from 'react'
import styles from './Select.module.css'

export type Option = {
  value: string // Уникальный идентификатор
  label: string // Текст для отображения
}

type SelectProps = {
  // Входные параметры компонента Select
  label?: string
  options?: Option[] // Массив опций для выбора
  value?: string | string[] // для одиночного выбора: string, для множественного: string[]
  onChange?: (value: string | string[]) => void // обработчик выбора
  placeholder?: string // Текст-подсказка
  multiple?: boolean // Режим множественного выбора
  disabled?: boolean // Заблокирован?
  children?: ReactNode // Нужна для кастомной вёрстки с Checkbox
  className?: string //  Дополнительный класс
  searchable?: boolean // Поиск есть?
  maxSelections?: number // Макс. кол-во выбранных вариантов
  maxDisplayItems?: number // максимум для показа
}

export const Select = ({
  label,
  options = [],
  value,
  onChange,
  placeholder = 'Выберите...',
  multiple = false,
  disabled = false,
  children,
  className = '',
  searchable = false,
  maxSelections,
  maxDisplayItems,
}: SelectProps) => {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false) //  Открыт ли  выпадающий список?
  const [searchQuery, setSearchQuery] = useState('') // Текст поискового запроса
  const wrapperRef = useRef<HTMLDivElement>(null) //  Обёртка для отслеживания кликов вне компонента
  const inputRef = useRef<HTMLInputElement>(null) //Поле ввода для поиска

  useEffect(() => {
    // Когда пользователь открывает список и включён поиск автоматически ставится курсор в поле поиска
    if (isOpen && searchable && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 100)
    }
  }, [isOpen, searchable])

  useEffect(() => {
    // если пользователь кликнул куда-то вне компонента, то закрываем список
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false) // закрываем
        setSearchQuery('') // очищаем поиск
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isOpen])

  //  Отфильтрованные опции по поиску
  const displayOptions = // Если поиск включён и есть запрос, то фильтруем, иначе возвращаем все
    searchable && searchQuery.trim()
      ? options.filter((opt) => opt.label.toLowerCase().includes(searchQuery.toLowerCase().trim()))
      : options

  // Ограниченное количество опций для показа
  const limitedOptions =
    maxDisplayItems && displayOptions.length > maxDisplayItems
      ? displayOptions.slice(0, maxDisplayItems)
      : displayOptions

  // Получение выбранных опций: для множественного выбора: массив выбранных опций, для одиночного: одна опция или undefined
  const getSelected = () => {
    if (multiple) {
      return options.filter((opt) => (value as string[])?.includes(opt.value))
    }
    return options.find((opt) => opt.value === value)
  }

  const selected = getSelected()

  // Определение значения для поля ввода
  const getInputValue = () => {
    // Если есть поисковый запрос — показываем его
    if (searchQuery) return searchQuery

    // Если есть выбранное значение
    if (!multiple && selected && !Array.isArray(selected)) {
      return selected.label
    }
    if (multiple && Array.isArray(value) && value.length > 0) {
      return `Выбрано: ${value.length}`
    }

    // Если ничего не выбрано — пусто
    return ''
  }
  // Обработка выбора опции
  //   Для множественного: переключает чекбокс
  //   Для одиночного: выбирает и закрывает дропдаун
  //   Проверяет лимит maxSelections
  const handleSelect = (optionValue: string) => {
    if (disabled || !onChange) return

    if (multiple) {
      const current = (value as string[]) || []

      if (!current.includes(optionValue) && maxSelections && current.length >= maxSelections) {
        alert(`Максимум ${maxSelections} вариантов`)
        return
      }
      // Переключение чекбокса
      const newValue = current.includes(optionValue)
        ? current.filter((v) => v !== optionValue)
        : [...current, optionValue]
      onChange(newValue)
    } else {
      // Одиночный выбор — закрываем дропдаун после выбора
      onChange(optionValue)
      setIsOpen(false)
      setSearchQuery('')
    }
  }
  // Проверяем, выбрана ли опция
  // Для множественного выбора смотрим, есть ли value в массиве
  // Для одиночного  сравниваем value с текущим значением
  const isSelected = (optionValue: string) => {
    if (optionValue === '' || optionValue === 'none') return false
    if (multiple) {
      return (value as string[])?.includes(optionValue) || false
    }
    return value === optionValue
  }

  // Обработчик ввода текста в поле поиска
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setSearchQuery(val)
    setIsOpen(true)

    if (val && value && !multiple) {
      onChange?.('')
    }
  }
  // Проверка, есть ли значение, показывать плейсхолдер ли выбранное значение
  //   Для множественного: проверяет длину массива
  //   Для одиночного: проверяет, что значение не пустое и не "none",
  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== null && value !== '' && value !== 'none'

  return (
    <div className={`${styles.wrapper} ${className}`} ref={wrapperRef}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}

      <div
        id={id}
        className={`${styles.trigger} ${isOpen ? styles.opened : ''} ${disabled ? styles.disabled : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        {/* Если включён поиск — рендерим поле ввода */}
        {searchable ? (
          <input
            ref={inputRef}
            type="text"
            className={styles.searchInputTrigger}
            placeholder={placeholder}
            value={getInputValue()}
            onChange={handleSearchChange}
            onClick={(e) => {
              e.stopPropagation()
              setIsOpen(true)
            }}
            onFocus={() => setIsOpen(true)}
          />
        ) : (
          /* Иначе — отображаем текст */
          <span className={hasValue ? styles.selectedText : styles.placeholder}>
            {!multiple && selected && !Array.isArray(selected)
              ? selected.label
              : multiple && Array.isArray(value) && value.length > 0
                ? `Выбрано: ${value.length}`
                : placeholder}
          </span>
        )}
        <span className={`${styles.arrow} ${isOpen ? styles.opened : ''}`} />
      </div>

      {/* Дропдаун */}
      {isOpen && (
        <div className={styles.dropdown}>
          <div className={styles.optionsList}>
            {/* Если есть children — рендерим их (кастомные опции) */}
            {children ? (
              children
            ) : limitedOptions.length > 0 /* Иначе рендерим опции из options */ ? (
              limitedOptions.map((opt) => (
                <div
                  key={opt.value}
                  className={`${styles.option} ${isSelected(opt.value) ? styles.optionSelected : ''}`}
                  onClick={() => handleSelect(opt.value)}
                >
                  {/* Чекбокс для множественного выбора */}
                  {multiple && (
                    <input
                      type="checkbox"
                      checked={isSelected(opt.value)}
                      onChange={() => {}}
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}
                  {opt.label}
                </div>
              ))
            ) : (
              /* Сообщение, если нет опций */
              <div className={styles.noResults}>
                {searchQuery ? 'Ничего не найдено' : 'Нет опций'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
