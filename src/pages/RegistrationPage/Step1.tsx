import { useNavigate,useLocation } from 'react-router-dom'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useState } from 'react'
import { useReg } from '@/app/providers/RegistrationProvider'
import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { ROUTES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'
import { Card } from '@/shared/ui/Card'
import { IllustratedCard } from '@/shared/ui/IllustratedCard'
import { PasswordToggle } from '@/shared/ui/PasswordToggle'
import CrossBlack from '@/assets/Icons/crossBlack.svg'
import GoogleIcon from '@/assets/Icons/Google.svg'
import AppleIcon from '@/assets/Icons/Apple.svg'
import LightBulb from '@/assets/Illustrations/light-bulb.svg'

import styles from './RegistrationCommon.module.css'

interface RegStep1LocationState {
  from?: string
}

interface RegStep1FormData {
  email: string
  password: string
}

// Схема валидации Yup с асинхронной проверкой уникальности email
const RegStep1Schema = yup.object({
  email: yup
    .string()
    .required('Введите email')
    .email('Введите корректный email')
    .test('is-unique', 'Этот email уже используется', async (value) => {
      if (!value) return false
      try {
        const response = await fetch('/db/users.json')
        const users = await response.json()
        // Проверяем, есть ли пользователь с таким email
        const exists = users.some((user: { email: string }) => user.email.toLowerCase() === value.toLowerCase())
        return !exists // Если найден, возвращаем false (валидация не прошла)
      } catch {
        return true // В случае ошибки сети пропускаем проверку, чтобы не блокировать форму
      }
    }),
  password: yup
    .string()
    .required('Введите пароль')
    .min(8, 'Пароль должен содержать не менее 8 знаков'),
})

export default function Step1() {
  
  const navigate = useNavigate()
  const location = useLocation()
  
  const { data, setData } = useReg()

  const [showPassword, setShowPassword] = useState(false)

  const destination = (location.state as RegStep1LocationState | null)?.from ?? ROUTES.HOME

  const {
      control,
      handleSubmit,
      watch,
      formState: { errors, isSubmitting, isSubmitted },
    } = useForm<RegStep1FormData>({
      resolver: yupResolver(RegStep1Schema),
      mode: 'onChange',
      defaultValues: { 
        email: data.email || '', 
        password: data.password || '' 
      },
    })

    // Следим за значением пароля для динамической подсказки
  const passwordValue = watch('password') || ''

  // Вычисляем состояние подсказки для пароля
  const isPasswordValid = passwordValue.length >= 8
  const passwordErrorMsg = errors.password?.message
  
  // Флаги для отображения сообщений под паролем
  const showPasswordError = Boolean(passwordErrorMsg)
  const showSuccessPasswordHint = !passwordErrorMsg && isPasswordValid

    // Обработка успешной отправки формы
  const onSubmit = async (data: RegStep1FormData) => {
    try {
      // Сохраняем данные первого шага в localStorage через провайдер
      setData({
        email: data.email,
        password: data.password,
      } as any)
      navigate(ROUTES.REGISTER_STEP_2, { state: location.state })
    } catch {
      // Обработка ошибки отправки
    }
  }

  // Блокируем кнопку, если идет отправка или если после первой попытки отправки есть ошибки
  const isButtonDisabled = isSubmitting || (isSubmitted && Object.keys(errors).length > 0)

  return (

    <main className={styles.regPage}>
      <header className={styles.header}>
        <Logo aria-label="Перейти на главную страницу" />
        <button
          className={styles.closeButton}
          type="button"
          onClick={() => navigate(destination)}
          aria-label="Закрыть страницу регистрации"
        >
          <span>Закрыть</span> 
          <img src={CrossBlack} alt="" aria-hidden="true" />
        </button>
      </header>
      <div className={styles.stepIndicator}>
        <span className={styles.title}>Шаг 1 из 3</span>
        <div className={styles.progressBar}>
          {/* 1-я полоска */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 2-я полоска  */}
          <div className={styles.progressLine} />
          {/* 3-я полоска  */}
          <div className={styles.progressLine} />
        </div>
      </div>

      <div className={styles.containerWrapper}>
        <Card className={styles.formColumn}>
          <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
            <div className={styles.socialButtons}>
              <Button
                type="button"
                variant="tertiary"
                iconLeft={<img src={GoogleIcon} alt="Кнопка продолжить с логотипом Google" />}
                className={styles.socialButton}
              >
                Продолжить с Google
              </Button>

              <Button
                type="button"
                variant="tertiary"
                iconLeft={<img src={AppleIcon} alt="Кнопка продолжить с логотипом Apple" />}
                className={styles.socialButton}
              >
                Продолжить с Apple
              </Button>

              <div className={styles.divider}>
                <span>или</span>
              </div>

              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="email"
                    type="email"
                    label="Email"
                    placeholder="Введите email"
                    error={errors.email?.message}
                  />
                )}
              />
              <Controller
                name="password"
                control={control}
                render={({ field }) => (
                  <div>
                    <Input
                      {...field}
                      id="password"
                      label="Пароль"
                      placeholder="Придумайте надёжный пароль"
                      type={showPassword ? 'text' : 'password'}
                      error={showPasswordError ? passwordErrorMsg : undefined}
                      iconRight={
                        <PasswordToggle
                          visible={showPassword}
                          onClick={() => setShowPassword((prev) => !prev)}
                        />
                      }
                    />
                    {showSuccessPasswordHint && (
                      <span className={styles.errorMessage}>
                        Надежный
                      </span>
                    )}
                  </div>
                )}
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className={styles.submitButton}
              disabled={isButtonDisabled}
            >
              Далее
            </Button>
          </form>
        </Card>

        <IllustratedCard
          image={LightBulb}
          imageAlt="Иллюстрация лампочки"
          title="Добро пожаловать в SkillSwap!"
          description="Присоединяйтесь к SkillSwap и обменивайтесь знаниями и навыками с другими людьми"
          className={styles.imageColumn}
        />
      </div>
    </main>
  )
}
