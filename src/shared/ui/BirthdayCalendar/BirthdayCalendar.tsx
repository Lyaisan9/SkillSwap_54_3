import { useState, useRef, useEffect, useId } from 'react'
import DatePicker from 'react-datepicker'
import { ru } from 'date-fns/locale'
import 'react-datepicker/dist/react-datepicker.css'
import styles from './BirthdayCalendar.module.css'
import calendarIcon from './calendar.svg'
import { Button } from '@/shared/ui/Button/Button'

interface BirthdayCalendarProps {
  label?: string
  value: Date | string | null
  onChange: (date: Date | null) => void
  placeholder?: string
}

const monthsRu = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

const currentYear = new Date().getFullYear()
const yearsRange = Array.from({ length: 100 }, (_, i) => currentYear - i)

// Вспомогательная функция для безопасного преобразования в Date
const toValidDate = (val: Date | string | null | undefined): Date | null => {
  if (val instanceof Date && !isNaN(val.getTime())) return val
  if (typeof val === 'string' && val.trim() !== '') {
    const parsed = new Date(val)
    return isNaN(parsed.getTime()) ? null : parsed
  }
  return null
}

export const BirthdayCalendar = ({
  label,
  value,
  onChange,
  placeholder = 'дд.мм.гггг',
}: BirthdayCalendarProps) => {
  const id = useId()
  const [isOpen, setIsOpen] = useState(false)
  // const [tempDate, setTempDate] = useState<Date | null>(value)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  // Инициализируем через безопасную функцию
  const [tempDate, setTempDate] = useState<Date | null>(() => toValidDate(value))

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus()
    } else {
      inputRef.current?.blur()
    }
  }, [isOpen, tempDate])
  // Закрытие по клику вне и Esc
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleCancel = () => {
    setTempDate(toValidDate(value)) // Безопасно возвращаем старую дату
    setIsOpen(false)
  }

  const handleConfirm = () => {
    onChange(tempDate) // Записываем выбранную
    setIsOpen(false)
  }
  const displayValue = toValidDate(value)

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      {label && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <div
        id={id}
        className={`${styles.inputWrapper} ${isOpen ? styles.opened : ''}`}
        onClick={() => setIsOpen(!isOpen)}
      >
        <input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={displayValue ? displayValue.toLocaleDateString('ru-RU') : ''}
          className={styles.inputText}
          onKeyDown={(e) => {
            if (e.key !== 'Escape' && e.key !== 'Enter') {
              e.preventDefault()
            }
          }}
          onPaste={(e) => e.preventDefault()}
        />
        <img src={calendarIcon} alt="Календарь" className={styles.icon} />
      </div>

      {/* Выпадающее окно календаря */}
      {isOpen && (
        <div className={styles.calendarModal}>
          <DatePicker
            selected={tempDate}
            onChange={(date: Date | null) => setTempDate(date)}
            locale={ru}
            inline
            calendarStartDay={1}
            maxDate={new Date()}
            renderCustomHeader={({ date, changeYear, changeMonth }) => (
              <div className={styles.customHeader}>
                {/* Блок выбора месяца */}
                <div className={styles.selectWrapper}>
                  <select
                    value={date.getMonth()}
                    onChange={({ target: { value } }) => changeMonth(Number(value))}
                  >
                    {monthsRu.map((month, index) => (
                      <option key={month} value={index}>
                        {month}
                      </option>
                    ))}
                  </select>
                  <span className={styles.arrow} />
                </div>

                {/* Блок выбора года */}
                <div className={styles.selectWrapper}>
                  <select
                    value={date.getFullYear()}
                    onChange={({ target: { value } }) => changeYear(Number(value))}
                  >
                    {yearsRange.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                  <span className={styles.arrow} />
                </div>
              </div>
            )}
          />

          <div className={styles.footer}>
            <Button variant="secondary" onClick={handleCancel}>
              Отменить
            </Button>
            <Button variant="primary" onClick={handleConfirm}>
              Выбрать
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
