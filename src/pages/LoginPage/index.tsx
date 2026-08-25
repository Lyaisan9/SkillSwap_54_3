import { useNavigate, useLocation, Link } from 'react-router-dom'
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import { useState } from 'react'

import { Input } from '@/shared/ui/Input'
import { Button } from '@/shared/ui/Button'
import { Logo } from '@/shared/ui/Logo'
import { ROUTES } from '@/shared/lib/constants'
import { Card } from '@/shared/ui/Card'
import { IllustratedCard } from '@/shared/ui/IllustratedCard'
import { PasswordToggle } from '@/shared/ui/PasswordToggle'

import { useAppDispatch } from '@/store/hooks'
import { setUser } from '@/entities/auth/authSlice'
import { loginUser } from '@/api/auth'
import { saveAuthUser } from '@/features/auth/model/authUtils'

import CrossBlack from '@/assets/Icons/crossBlack.svg'
import GoogleIcon from '@/assets/Icons/Google.svg'
import AppleIcon from '@/assets/Icons/Apple.svg'
import LightBulb from '@/assets/Illustrations/light-bulb.svg'

import styles from './LoginePage.module.css'

type LoginLocationState = {
  from?: string
}

interface LoginFormData {
  email: string
  password: string
}

const loginSchema = yup.object({
  email: yup
    .string()
    .required('Введите email')
    .email('Введите корректный email'),

  password: yup
    .string()
    .required('Введите пароль')
    .min(8, 'Пароль должен содержать не менее 8 знаков'),
})

const LOGIN_FORM_ERROR_MESSAGE =
  'Email или пароль введён неверно. Пожалуйста, проверьте правильность введённых данных'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useAppDispatch()

  const [showPassword, setShowPassword] = useState(false)
  const [generalError, setGeneralError] = useState('')

  const destination =
    (location.state as LoginLocationState | null)?.from ??
    ROUTES.HOME

  const {
    control,
    handleSubmit,
    formState: {
      errors,
      isSubmitting,
      isSubmitted,
    },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    mode: 'onSubmit',
    defaultValues: {
      email: '',
      password: '',
    },
  })

  const onSubmit = async (data: LoginFormData) => {
    try {
      setGeneralError('')

      const user = await loginUser(
        data.email,
        data.password,
      )

      const authUser = saveAuthUser(user)

      dispatch(setUser(authUser))

      navigate(destination, {
        replace: true,
      })
    } catch {
      setGeneralError(LOGIN_FORM_ERROR_MESSAGE)
    }
  }

  const onError = () => {
    setGeneralError(LOGIN_FORM_ERROR_MESSAGE)
  }

  const isButtonDisabled =
    isSubmitting ||
    (isSubmitted && Object.keys(errors).length > 0)

  return (
    <main className={styles.loginPage}>
      <header className={styles.header}>
        <Logo aria-label="Перейти на главную страницу" />

        <button
          className={styles.closeButton}
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          aria-label="Закрыть страницу входа"
        >
          <span>Закрыть</span>

          <img
            src={CrossBlack}
            alt=""
            aria-hidden="true"
          />
        </button>
      </header>

      <h1 className={styles.title}>Вход</h1>

      <div className={styles.content}>
        <Card className={styles.formCard}>
          <form
            className={styles.form}
            onSubmit={handleSubmit(
              onSubmit,
              onError,
            )}
          >
            <div className={styles.socialButtons}>
              <Button
                type="button"
                variant="tertiary"
                iconLeft={
                  <img
                    src={GoogleIcon}
                    alt="Кнопка продолжить с логотипом Google"
                  />
                }
                className={styles.socialButton}
              >
                Продолжить с Google
              </Button>

              <Button
                type="button"
                variant="tertiary"
                iconLeft={
                  <img
                    src={AppleIcon}
                    alt="Кнопка продолжить с логотипом Apple"
                  />
                }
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
                  <Input
                    {...field}
                    id="password"
                    label="Пароль"
                    placeholder="Введите пароль"
                    type={
                      showPassword
                        ? 'text'
                        : 'password'
                    }
                    error={errors.password?.message}
                    iconRight={
                      <PasswordToggle
                        visible={showPassword}
                        onClick={() =>
                          setShowPassword(
                            (prev) => !prev,
                          )
                        }
                      />
                    }
                  />
                )}
              />
            </div>

            {generalError && (
              <div className={styles.errorMessage}>
                {generalError}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              className={styles.submitButton}
              disabled={isButtonDisabled}
            >
              {isSubmitting ? 'Вход...' : 'Войти'}
            </Button>

            <Link
              className={styles.registerLink}
              to={ROUTES.REGISTER_STEP_1}
              state={location.state}
            >
              Зарегистрироваться
            </Link>
          </form>
        </Card>

        <IllustratedCard
          image={LightBulb}
          imageAlt="Иллюстрация лампочки"
          title="С возвращением в SkillSwap!"
          description="Обменивайтесь знаниями и навыками с другими людьми"
          className={styles.welcomeCard}
        />
      </div>
    </main>
  )
}
