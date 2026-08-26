import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/shared/ui/Input/index'
import { Select } from '@/shared/ui/Select/Select'
import { BirthdayCalendar } from '@/shared/ui/BirthdayCalendar/BirthdayCalendar'
import { Button } from '@/shared/ui/Button/index'
import { Checkbox } from '@/shared/ui/Checkbox/Checkbox'
import { MOCK_CITIES } from '@/shared/lib/constants'
import { fetchCategories, Category } from '@/api/categories'
import styles from './RegistrationCommon.module.css'
import userInfoIcon from '@/assets/Illustrations/userInfoIcon.svg'
import IconAdd from '@/assets/Icons/IconAdd.svg'
import { useReg } from '@/app/providers/RegistrationProvider'
import { ROUTES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'

export default function Step2() {
  const navigate = useNavigate()
  const { data, setData } = useReg()

  // Превью аватара – остаётся локальным, т.к. это только для отображения
  const [avatarPreview, setAvatarPreview] = useState<string | null>(
    data.avatar || null,
  )

  // Загрузка категорий
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data))
      .catch((err) => console.error('Ошибка загрузки категорий:', err))
      .finally(() => setIsLoadingCategories(false))
  }, [])

  // Опции для выпадающих списков
  const cityOptions = MOCK_CITIES.map((city) => ({ value: city.id, label: city.name }))
  const categoryOptions = categories.map((cat) => ({ value: String(cat.id), label: cat.name }))

  // Логика фильтрации подкатегорий
  const availableSubcategories = useMemo(() => {
    if (!categories.length) return []
    const learnCategories = data.learnCategories || []
    if (learnCategories.length === 0) {
      return categories.flatMap((cat) => cat.subcategories)
    }
    return categories
      .filter((cat) => learnCategories.includes(String(cat.id)))
      .flatMap((cat) => cat.subcategories)
  }, [data.learnCategories, categories])

  // Обработчик изменения подкатегорий с автоподбором категорий
  const handleSubcategoriesChange = (val: string | string[]) => {
    const newSubs = Array.isArray(val) ? val : [val]
    // Обновляем подкатегории
    setData({ learnSubcategories: newSubs })

    // Получаем текущие категории из контекста
    const currentCats = data.learnCategories || []
    if (currentCats.length > 0) return // если категории уже есть, ничего не делаем

    // Ищем родительские категории для выбранных подкатегорий
    if (newSubs.length > 0) {
      const parentIds = new Set<string>()
      categories.forEach((cat) => {
        if (cat.subcategories.some((sub) => newSubs.includes(sub))) {
          parentIds.add(String(cat.id))
        }
      })
      if (parentIds.size > 0) {
        setData({ learnCategories: Array.from(parentIds) })
      }
    }
  }

  // Загрузка аватара
  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if (!file) {
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setData({ avatar: reader.result })
        setAvatarPreview(reader.result)
      }
    }

    reader.readAsDataURL(file)
  }

  // Навигация
  const handleBack = () => navigate('/register/step1')
  const handleNext = () => {
    navigate('/register/step3')
  }

  const parsedBirthday = useMemo(() => {
    if (!data.birthday) return null

    // Разрезаем строку 'дд-мм-гггг' по дефисам
    const parts = data.birthday.split('-')
    if (parts.length !== 3) return null

    const day = Number(parts[0])
    const month = Number(parts[1])
    const year = Number(parts[2])

    const date = new Date(year, month, day)

    // Проверяем валидность созданной даты
    return isNaN(date.getTime()) ? null : date
  }, [data.birthday])

  // Валидация – используем данные из контекста
  const isValid =
    data.name &&
    data.birthday !== null &&
    (data.learnCategories || []).length > 0 &&
    (data.learnSubcategories || []).length > 0

  const handleCityChange = (value: string | string[]) => {
    // Получаем ID города, независимо от того, строка это или массив
    const cityId = Array.isArray(value) ? value[0] : value

    // Ищем город
    const foundCity = MOCK_CITIES.find((item) => String(item.id) === String(cityId))

    if (foundCity) {
      // Явно передаем новое значение города в контекст
      setData({
        city: foundCity.name,
      })
    } else {
      // Если город не найден (например, сбросили выбор), очищаем поле
      setData({
        city: '',
      })
    }
  }
  const currentCityId = MOCK_CITIES.find((c) => c.name === data.city)?.id || ''
  return (
    <main className={styles.regPage}>
      <header className={styles.header}>
        <Logo aria-label="Перейти на главную страницу" />
        <button
          className={styles.closeButton}
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          aria-label="Закрыть страницу входа"
        >
          <span>Закрыть</span>
          {/* <img src={} alt="" aria-hidden="true" /> */}
        </button>
      </header>
      <div className={styles.stepIndicator}>
        <span className={styles.title}>Шаг 2 из 3</span>
        <div className={styles.progressBar}>
          {/* 1-я полоска зеленая */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 2-я полоска зеленая */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 3-я полоска серая */}
          <div className={styles.progressLine} />
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.containerWrapper}>
          <div className={styles.container}>
            {/* ЛЕВАЯ КОЛОНКА (ФОРМА) */}
            <div className={styles.formColumn}>
              {/* Аватарка */}
              <div className={styles.avatarWrapper}>
                <label htmlFor="avatar" className={styles.avatarLabel}>
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Изображение человечка"
                      className={styles.avatarImg}
                    />
                  ) : (
                    <img src={IconAdd} alt="Добавить аватар" className={styles.avatarPlaceholder} />
                  )}
                </label>
                <input
                  id="avatar"
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{ display: 'none' }}
                />
              </div>

              <div className={styles.inputGroup}>
                <Input
                  label="Имя"
                  placeholder="Введите ваше имя"
                  value={data.name || ''}
                  onChange={(e) => setData({ name: e.target.value })}
                />
              </div>

              <div className={styles.rowInputs}>
                <div className={styles.rowInputItem}>
                  <BirthdayCalendar
                    label="Дата рождения"
                    value={parsedBirthday}
                    onChange={(date) => {
                      if (!date) {
                        setData({ birthday: undefined })
                        return
                      }

                      const year = date.getFullYear()
                      const month = String(date.getMonth() + 1).padStart(2, '0')
                      const day = String(date.getDate()).padStart(2, '0')

                      setData({
                        birthday: `${day}-${month}-${year}`,
                      })
                    }}
                  />
                </div>
                <div className={styles.rowInputItem}>
                  <Select
                    label="Пол"
                    placeholder="Не указан"
                    options={[
                      { value: '', label: 'Не указан' },
                      { value: 'male', label: 'Мужской' },
                      { value: 'female', label: 'Женский' },
                    ]}
                    value={data.gender || ''}
                    onChange={(val) => setData({ gender: val as string })}
                  />
                </div>
              </div>

              <div className={styles.inputGroup}>
                <Select
                  label="Город"
                  placeholder="Не указан"
                  options={cityOptions}
                  // value={data.city || ''}
                  value={currentCityId}
                  onChange={handleCityChange}
                />
              </div>

              {/* КАТЕГОРИИ (Множественный выбор) */}
              <div className={styles.inputGroup}>
                <Select
                  label="Категория навыка, которому хотите научиться"
                  multiple
                  value={data.learnCategories || []}
                  onChange={(val) => setData({ learnCategories: val as string[] })}
                  placeholder="Выберите категорию"
                  disabled={isLoadingCategories}
                >
                  {categoryOptions.map((opt) => (
                    <div key={opt.value} className={styles.checkboxOption}>
                      <Checkbox
                        checked={(data.learnCategories || []).includes(opt.value)}
                        onChange={() => {
                          const current = data.learnCategories || []
                          const newCats = current.includes(opt.value)
                            ? current.filter((v) => v !== opt.value)
                            : [...current, opt.value]
                          setData({ learnCategories: newCats })
                        }}
                        label={opt.label}
                      />
                    </div>
                  ))}
                </Select>
              </div>

              {/* ПОДКАТЕГОРИИ (Множественный выбор) */}
              <div className={styles.inputGroup}>
                <Select
                  multiple
                  value={data.learnSubcategories || []}
                  onChange={handleSubcategoriesChange}
                  label="Подкатегория навыка, которому хотите научиться"
                  placeholder="Выберите подкатегорию"
                  disabled={isLoadingCategories || categoryOptions.length === 0}
                >
                  {availableSubcategories.map((sub) => (
                    <div key={sub} className={styles.checkboxOption}>
                      <Checkbox
                        checked={(data.learnSubcategories || []).includes(sub)}
                        onChange={() => {
                          const current = data.learnSubcategories || []
                          const newSubs = current.includes(sub)
                            ? current.filter((v) => v !== sub)
                            : [...current, sub]
                          // Вызываем обработчик с новым массивом
                          handleSubcategoriesChange(newSubs)
                        }}
                        label={sub}
                      />
                    </div>
                  ))}
                </Select>
              </div>

              {/* КНОПКИ */}
              <div className={styles.buttonsRow}>
                <Button onClick={handleBack} className={styles.actionButton} variant="secondary">
                  Назад
                </Button>
                <Button
                  onClick={handleNext}
                  className={styles.actionButton}
                  disabled={!isValid}
                  variant="primary"
                >
                  Продолжить
                </Button>
              </div>
            </div>

            {/* ПРАВАЯ КОЛОНКА (КАРТИНКА И ТЕКСТ) */}
            <div className={styles.imageColumn}>
              <img src={userInfoIcon} alt="Иконка человека" />
              <h2 className={styles.imageTitle}>Расскажите немного о себе</h2>
              <p className={styles.imageText}>
                Это поможет другим людям лучше вас узнать, чтобы выбрать для обмена
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
