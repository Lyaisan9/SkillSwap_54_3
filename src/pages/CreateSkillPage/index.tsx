import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

import { fetchCategories, type Category } from '@/api/categories'
import { useAppSelector } from '@/store/hooks'
import { selectCurrentUser } from '@/entities/auth/authSlice'
import { buildCreatedSkill, type CreatedSkill } from '@/entities/skill/lib/createSkill'
import type { SkillType } from '@/shared/types'

import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import {
  LOCAL_STORAGE_KEYS,
  ROUTES,
  SKILL_TITLE_MIN_LENGTH,
  SKILL_TITLE_MAX_LENGTH,
  SKILL_DESCRIPTION_MAX_LENGTH,
  SKILL_MAX_TAGS,
  SKILL_IMAGE_MAX_SIZE_BYTES,
  SKILL_IMAGE_ALLOWED_TYPES,
} from '@/shared/lib/constants'

import { Input } from '@/shared/ui/Input'
import { Textarea } from '@/shared/ui/Textarea'
import { Select } from '@/shared/ui/Select/Select'
import { Radio } from '@/shared/ui/Radio/Radio'
import { Button } from '@/shared/ui/Button'
import { Tag } from '@/shared/ui/Tag'

import { Header } from '@/widgets/Header'
import { Footer } from '@/widgets/Footer/Footer'

import galleryAddIcon from '@/assets/Icons/gallery-add.svg'

import styles from './CreateSkillPage.module.css'

interface CreateSkillFormValues {
  title: string
  description: string
  type: string
  categoryId: string
}

const createSkillSchema = yup.object({
  title: yup
    .string()
    .trim()
    .min(SKILL_TITLE_MIN_LENGTH, `Название должно быть не короче ${SKILL_TITLE_MIN_LENGTH} символов`)
    .max(SKILL_TITLE_MAX_LENGTH, `Название должно быть не длиннее ${SKILL_TITLE_MAX_LENGTH} символов`)
    .required('Введите название навыка'),
  description: yup
    .string()
    .trim()
    .max(SKILL_DESCRIPTION_MAX_LENGTH, `Описание должно быть не длиннее ${SKILL_DESCRIPTION_MAX_LENGTH} символов`)
    .required('Опишите навык'),
  // required() уже отклоняет пустую строку — этого достаточно, т.к. Radio
  // всегда передаёт только 'teach' или 'learn' и не допускает других значений
  type: yup.string().required('Выберите тип навыка'),
  categoryId: yup.string().required('Выберите категорию'),
})

const ALLOWED_IMAGE_TYPES: readonly string[] = SKILL_IMAGE_ALLOWED_TYPES

export default function CreateSkillPage() {
  const navigate = useNavigate()
  const authUser = useAppSelector(selectCurrentUser)

  const [, setCreatedSkills] = useLocalStorage<CreatedSkill[]>(
    LOCAL_STORAGE_KEYS.CREATED_SKILLS,
    [],
  )

  const [categories, setCategories] = useState<Category[]>([])
  const [isLoadingCategories, setIsLoadingCategories] = useState(true)

  const [tags, setTags] = useState<string[]>([])
  const [tagInput, setTagInput] = useState('')
  const [tagsError, setTagsError] = useState<string | null>(null)

  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors, isValid, isSubmitting },
  } = useForm<CreateSkillFormValues>({
    resolver: yupResolver(createSkillSchema),
    mode: 'onChange',
    defaultValues: { title: '', description: '', type: '', categoryId: '' },
  })

  const descriptionValue = watch('description') ?? ''

  useEffect(() => {
    let cancelled = false

    fetchCategories()
      .then((data) => {
        if (!cancelled) setCategories(data)
      })
      .catch((error) => console.error('Ошибка загрузки категорий:', error))
      .finally(() => {
        if (!cancelled) setIsLoadingCategories(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const categoryOptions = useMemo(
    () => categories.map((category) => ({ value: String(category.id), label: category.name })),
    [categories],
  )

  const handleAddTag = () => {
    const value = tagInput.trim()

    if (!value) return

    if (tags.length >= SKILL_MAX_TAGS) {
      setTagsError(`Можно добавить не более ${SKILL_MAX_TAGS} тегов`)
      return
    }

    if (tags.some((tag) => tag.toLowerCase() === value.toLowerCase())) {
      setTagsError('Такой тег уже добавлен')
      return
    }

    setTags((current) => [...current, value])
    setTagInput('')
    setTagsError(null)
  }

  const handleTagInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleAddTag()
    }
  }

  const handleRemoveTag = (tag: string) => {
    setTags((current) => current.filter((item) => item !== tag))
    setTagsError(null)
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setImageError('Допустимы только файлы формата JPEG или PNG')
      event.target.value = ''
      return
    }

    if (file.size > SKILL_IMAGE_MAX_SIZE_BYTES) {
      setImageError('Максимальный размер файла — 2 МБ')
      event.target.value = ''
      return
    }

    setImageError(null)

    const reader = new FileReader()
    reader.onload = () => {
      setImagePreview(typeof reader.result === 'string' ? reader.result : null)
    }
    reader.readAsDataURL(file)
  }

  const handleRemoveImage = () => {
    setImagePreview(null)
    setImageError(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const onSubmit = (values: CreateSkillFormValues) => {
    if (!authUser) return

    const category = categories.find((item) => String(item.id) === values.categoryId)

    const newSkill = buildCreatedSkill({
      title: values.title,
      description: values.description,
      type: values.type as SkillType,
      categoryId: category?.id ?? 0,
      tags,
      imageUrl: imagePreview,
      authorId: authUser.id,
    })

    setCreatedSkills((current) => [...current, newSkill])

    reset()
    setTags([])
    setImagePreview(null)

    navigate(ROUTES.PROFILE)
  }

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <h1 className={styles.pageTitle}>Создать навык</h1>

          <form
            className={styles.card}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <div className={styles.imageSection}>
              <label htmlFor="skillImage" className={styles.imageLabel}>
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Превью изображения навыка"
                    className={styles.imagePreview}
                  />
                ) : (
                  <span className={styles.imagePlaceholder}>
                    <img src={galleryAddIcon} alt="" aria-hidden="true" />
                    <span>Добавить фото</span>
                  </span>
                )}
              </label>

              <input
                id="skillImage"
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className={styles.hiddenInput}
                onChange={handleImageChange}
              />

              <div className={styles.imageMeta}>
                {imagePreview && (
                  <button
                    type="button"
                    className={styles.removeImageButton}
                    onClick={handleRemoveImage}
                  >
                    Удалить фото
                  </button>
                )}

                <span className={styles.imageHint}>JPEG или PNG, до 2 МБ</span>

                {imageError && (
                  <span className={styles.fieldError}>{imageError}</span>
                )}
              </div>
            </div>

            <div className={styles.fields}>
              <Input
                label="Название навыка"
                placeholder="Например, «Игра на гитаре»"
                error={errors.title?.message}
                {...register('title')}
              />

              <div className={styles.field}>
                <Textarea
                  label="Описание"
                  placeholder="Расскажите, чему вы можете научить или чему хотите научиться"
                  rows={5}
                  style={errors.description ? { borderColor: 'var(--color-error)' } : undefined}
                  {...register('description')}
                />

                <div className={styles.textareaFooter}>
                  {errors.description ? (
                    <span className={styles.fieldError}>
                      {errors.description.message}
                    </span>
                  ) : (
                    <span />
                  )}

                  <span className={styles.charCount}>
                    {descriptionValue.length}/{SKILL_DESCRIPTION_MAX_LENGTH}
                  </span>
                </div>
              </div>

              <div className={styles.field}>
                <span className={styles.groupLabel}>Тип навыка</span>

                <Controller
                  name="type"
                  control={control}
                  render={({ field }) => (
                    <div className={styles.radioGroup}>
                      <Radio
                        name="skillType"
                        label="Хочу научить"
                        checked={field.value === 'teach'}
                        onChange={() => field.onChange('teach')}
                      />
                      <Radio
                        name="skillType"
                        label="Хочу научиться"
                        checked={field.value === 'learn'}
                        onChange={() => field.onChange('learn')}
                      />
                    </div>
                  )}
                />

                {errors.type && (
                  <span className={styles.fieldError}>{errors.type.message}</span>
                )}
              </div>

              <div className={styles.field}>
                <Controller
                  name="categoryId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Категория"
                      placeholder={isLoadingCategories ? 'Загрузка...' : 'Выберите категорию'}
                      options={categoryOptions}
                      value={field.value}
                      onChange={(value) => field.onChange(value as string)}
                      disabled={isLoadingCategories}
                    />
                  )}
                />

                {errors.categoryId && (
                  <span className={styles.fieldError}>{errors.categoryId.message}</span>
                )}
              </div>

              <div className={styles.field}>
                <span className={styles.groupLabel}>
                  Теги (до {SKILL_MAX_TAGS})
                </span>

                <div className={styles.tagInputRow}>
                  <Input
                    placeholder="Добавьте тег и нажмите Enter"
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    onKeyDown={handleTagInputKeyDown}
                    disabled={tags.length >= SKILL_MAX_TAGS}
                  />

                  <Button
                    type="button"
                    variant="secondary"
                    className={styles.addTagButton}
                    onClick={handleAddTag}
                    disabled={tags.length >= SKILL_MAX_TAGS || !tagInput.trim()}
                  >
                    Добавить
                  </Button>
                </div>

                {tagsError && (
                  <span className={styles.fieldError}>{tagsError}</span>
                )}

                {tags.length > 0 && (
                  <div className={styles.tagsList}>
                    {tags.map((tag) => (
                      <span key={tag} className={styles.tagItem}>
                        <Tag text={tag} />
                        <button
                          type="button"
                          className={styles.tagRemove}
                          aria-label={`Удалить тег ${tag}`}
                          onClick={() => handleRemoveTag(tag)}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                variant="primary"
                className={styles.submitButton}
                disabled={!isValid || isSubmitting}
              >
                Создать навык
              </Button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  )
}