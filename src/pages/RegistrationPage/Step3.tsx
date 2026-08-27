import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Input } from '@/shared/ui/Input/Input'
import { Select } from '@/shared/ui/Select/Select'
import { Button } from '@/shared/ui/Button/index'
import { Textarea } from '@/shared/ui/Textarea/index'
import { Checkbox } from '@/shared/ui/Checkbox/Checkbox'
import { fetchCategories, Category } from '@/api/categories'
import { useReg } from '@/app/providers/RegistrationProvider'
import { useAppDispatch } from '@/store/hooks'
import { registerUser } from '@/entities/auth/authSlice'
import styles from './RegistrationCommon.module.css'
import { ROUTES, MOCK_CITIES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'
import schoolBoard from '@/assets/Illustrations/school-board.svg'
import galleryAdd from '@/assets/Icons/gallery-add.svg'

import { SkillOfferModal } from '@/widgets/ExchangeModals/SkillOfferModal/SkillOfferModal'
import { Skill } from '@/shared/types'

export default function Step3() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { data, setData, clear } = useReg()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const [categories, setCategories] = useState<Category[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)

  // Состояние отображения модалки превью
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    fetchCategories()
      .then((data) => setCategories(data))
      .catch((err) => console.error('Ошибка загрузки категорий:', err))
      .finally(() => setIsLoadingCategories(false))
  }, [])
  // Чистим память от blob-ссылок при закрытии страницы
  useEffect(() => {
    return () => {
      imagePreviews.forEach((url) => URL.revokeObjectURL(url))
    }
  }, [imagePreviews])
  const categoryOptions = categories.map((cat) => ({ value: String(cat.id), label: cat.name }))

  // Логика фильтрации подкатегорий
  const availableSubcategories = useMemo(() => {
    if (!categories.length) return []
    const skillCats = data.skillCategories || []
    if (skillCats.length === 0) {
      return categories.flatMap((cat) => cat.subcategories)
    }
    return categories
      .filter((cat) => skillCats.includes(String(cat.id)))
      .flatMap((cat) => cat.subcategories)
  }, [data.skillCategories, categories])
  // Обработчик изменения подкатегорий с автоподбором категорий
  const handleSubcategoriesChange = (val: string | string[]) => {
    const newSubs = Array.isArray(val) ? val : [val]

    setData({ skillSubcategories: newSubs })

    const currentCats = data.skillCategories || []
    if (currentCats.length > 0) return

    if (newSubs.length > 0) {
      const parentIds = new Set<string>()
      categories.forEach((cat) => {
        if (cat.subcategories.some((sub) => newSubs.includes(sub))) {
          parentIds.add(String(cat.id))
        }
      })
      if (parentIds.size > 0) {
        setData({ skillCategories: Array.from(parentIds) })
      }
    }
  }

  const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    if (files.length > 0) {
      const currentImages = data.skillImages || []
      setData({ skillImages: [...currentImages, ...files] })
      const previews = files.map((file) => URL.createObjectURL(file))
      setImagePreviews((prev) => [...prev, ...previews])
    }
    e.target.value = ''
  }

  const handleRemoveImage = (index: number) => {
    const currentImages = data.skillImages || []
    const newImages = currentImages.filter((_, i) => i !== index)
    setData({ skillImages: newImages }) // Обновляем в контексте

    setImagePreviews((prev) => {
      const removedUrl = prev[index]
      URL.revokeObjectURL(removedUrl) // Чистим память
      return prev.filter((_, i) => i !== index)
    })
  }

  const handleBack = () => navigate('/register/step2')

  // Перехватываем кнопку "Продолжить" и вместо отправки открываем модалку превью
  const handleOpenPreview = () => {
    if (isValid) {
      setIsModalOpen(true)
    }
  }

  // Финальная отправка срабатывает по кнопке "Готово" в модалке превью
  const handleFinish = async () => {
    if (!data.email || !data.password || !data.name) return

    setSubmitError('')
    setIsSubmitting(true)

    try {
      await dispatch(
        registerUser({
          email: data.email,
          password: data.password,
          name: data.name,
          city: MOCK_CITIES.find((city) => city.id === data.city)?.name,
          gender: data.gender === 'male' ? 'мужской' : data.gender === 'female' ? 'женский' : undefined,
          dateOfBirth: data.birthday,
          wantsToLearn: data.learnSubcategories ?? [],
          skill: data.skillName
            ? {
                title: data.skillName,
                categoryId: Number((data.skillCategories ?? [])[0]),
                subcategory: (data.skillSubcategories ?? [])[0] ?? '',
                description: data.skillDescription ?? '',
              }
            : undefined,
        }),
      ).unwrap()

      setIsModalOpen(false)
      clear()
      navigate(ROUTES.HOME)
    } catch (error) {
      setSubmitError(typeof error === 'string' ? error : 'Не удалось завершить регистрацию')
    } finally {
      setIsSubmitting(false)
    }
  }
  // Формируем объект Skill для передачи в SkillCard внутри модалки
  const preparedSkillData = useMemo<Skill>(() => {
    return {
      id: `preview-skill-${Date.now()}`,
      title: data.skillName || '',
      description: data.skillDescription || '',
      type: 'teach', //  тип teach или learn
      category: data.skillCategories?.[0] || '',
      tags: data.skillSubcategories || [],
      imageUrl: imagePreviews[0] || null, // Передаем первую картинку или null, если картинок нет
      authorId: `user-preview-id`,
      createdAt: new Date().toISOString(), // Передаем подкатегории в качестве тегов
    }
  }, [
    data.skillName,
    data.skillDescription,
    data.skillCategories,
    data.skillSubcategories,
    imagePreviews,
  ])
  const previewSubcategoryLabel = data.skillSubcategories?.[0] || 'Не указана'

  // Валидация: Название, минимум 1 категория, минимум 1 подкатегория и описание
  const isValid =
    Boolean(data.email) &&
    Boolean(data.password) &&
    Boolean(data.name) &&
    Boolean(data.skillName) &&
    (data.skillCategories || []).length > 0 &&
    (data.skillSubcategories || []).length > 0 &&
    Boolean(data.skillDescription)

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
        <span className={styles.title}>Шаг 3 из 3</span>
        <div className={styles.progressBar}>
          {/* 1-я полоска зеленая */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 2-я полоска зеленая */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 3-я полоска серая */}
          <div className={`${styles.progressLine} ${styles.active}`} />
        </div>
      </div>

      <div className={styles.containerWrapper}>
        <div className={styles.container}>
          {/* ЛЕВАЯ КОЛОНКА (ФОРМА) */}
          <div className={styles.formColumn}>
            {/* Название навыка */}
            <div className={styles.inputGroup}>
              <Input
                label="Название навыка"
                placeholder="Введите название вашего навыка"
                value={data.skillName || ''}
                onChange={(e) => setData({ skillName: e.target.value })}
              />
            </div>

            {/* КАТЕГОРИИ (Множественный выбор) */}
            <div className={styles.inputGroup}>
              <Select
                label="Категория навыка"
                multiple
                value={data.skillCategories || []}
                onChange={(val) => setData({ skillCategories: val as string[] })}
                placeholder="Выберите категорию навыка"
                disabled={isLoadingCategories}
              >
                {categoryOptions.map((opt) => (
                  <div key={opt.value} className={styles.checkboxOption}>
                    <Checkbox
                      checked={(data.skillCategories || []).includes(opt.value)}
                      onChange={() => {
                        const current = data.skillCategories || []
                        const newCats = current.includes(opt.value)
                          ? current.filter((v) => v !== opt.value)
                          : [...current, opt.value]
                        setData({ skillCategories: newCats })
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
                value={data.skillSubcategories || []}
                onChange={handleSubcategoriesChange}
                label="Подкатегория навыка"
                placeholder="Выберите подкатегорию навыка"
                disabled={isLoadingCategories || categoryOptions.length === 0}
              >
                {availableSubcategories.map((sub) => (
                  <div key={sub} className={styles.checkboxOption}>
                    <Checkbox
                      checked={(data.skillSubcategories || []).includes(sub)}
                      onChange={() => {
                        const current = data.skillSubcategories || []
                        const newSubs = current.includes(sub)
                          ? current.filter((v) => v !== sub)
                          : [...current, sub]
                        handleSubcategoriesChange(newSubs)
                      }}
                      label={sub}
                    />
                  </div>
                ))}
              </Select>
            </div>

            {/* Описание */}
            <div className={styles.inputGroup}>
              <Textarea
                label="Описание"
                placeholder="Коротко опишите, чему можете научить"
                value={data.skillDescription || ''}
                onChange={(e) => setData({ skillDescription: e.target.value })}
                rows={4}
              />
            </div>

            {/* Загрузка изображений */}
            <div className={styles.inputGroup}>
              <label className={styles.label}>Изображения навыка</label>
              <label htmlFor="skill-images" className={styles.uploadArea}>
                <span className={styles.uploadText}>
                  Перетащите или выберите изображения навыка
                </span>
                <div className={styles.uploadAction}>
                  <img src={galleryAdd} alt="Изображение добавления картинок" />
                  <span className={styles.uploadHighlight}>Выбрать изображения</span>
                </div>
              </label>
              <input
                id="skill-images"
                type="file"
                multiple
                accept="image/*"
                onChange={handleImagesChange}
                className={styles.hiddenInput}
              />

              {imagePreviews.length > 0 && (
                <div className={styles.previewsContainer}>
                  {imagePreviews.map((src, index) => (
                    <div key={index} className={styles.previewWrapper}>
                      <img src={src} alt={`preview-${index}`} className={styles.previewImg} />
                      {/* Кнопка удаления */}
                      <button
                        type="button"
                        className={styles.deleteBtn}
                        onClick={() => handleRemoveImage(index)}
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {submitError && <p className={styles.errorMessage}>{submitError}</p>}

            {/* КНОПКИ ВНИЗУ */}
            <div className={styles.buttonsRow}>
              <Button onClick={handleBack} className={styles.actionButton} variant="secondary">
                Назад
              </Button>
              <Button
                onClick={handleOpenPreview}
                className={styles.actionButton}
                disabled={!isValid || isSubmitting}
                variant="primary"
              >
                {isSubmitting ? 'Регистрация...' : 'Продолжить'}
              </Button>
            </div>
          </div>

          {/* ПРАВАЯ КОЛОНКА (ИЛЛЮСТРАЦИЯ) */}
          <div className={styles.imageColumn}>
            <img src={schoolBoard} alt="Школьная доска" />
            <h2 className={styles.imageTitle}>Укажите, чем вы готовы поделиться</h2>
            <p className={styles.imageText}>
              Так другие люди смогут увидеть ваши предложения и предложить вам обмен!
            </p>
          </div>
        </div>
      </div>
      {/* /Модальное окно с навыком*/}
      <SkillOfferModal
        isOpen={isModalOpen}
        skill={preparedSkillData}
        subcategory={previewSubcategoryLabel}
        images={imagePreviews}
        onClose={() => setIsModalOpen(false)}
        onEdit={() => setIsModalOpen(false)}
        onConfirm={handleFinish}
      />
    </main>
  )
}
