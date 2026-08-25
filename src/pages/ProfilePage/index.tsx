import { useState, ChangeEvent, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/store/hooks'

import { setUser } from '@/entities/auth/authSlice'
import { getAuthUser, saveAuthUser } from '@/features/auth/model/authUtils'
import { getRegisteredUser, updateRegisteredUser } from '@/api/auth'
import { Header } from '@/widgets/Header'
import { Footer } from '@/widgets/Footer/Footer'
import { MOCK_CITIES, ROUTES } from '@/shared/lib/constants'

import styles from './ProfilePage.module.css'

type ProfileData = {
  email: string
  name: string
  birthDate: string
  gender: string
  city: string
  about: string
  avatarUrl?: string | null
}

type MenuItem = {
  label: string
  icon: 'requests' | 'exchange' | 'favorites' | 'skills' | 'profile'
}

const MENU_ITEMS: MenuItem[] = [
  {
    label: 'Заявки',
    icon: 'requests',
  },
  {
    label: 'Мои обмены',
    icon: 'exchange',
  },
  {
    label: 'Избранное',
    icon: 'favorites',
  },
  {
    label: 'Мои навыки',
    icon: 'skills',
  },
  {
    label: 'Личные данные',
    icon: 'profile',
  },
]

function MenuIcon({ type }: { type: MenuItem['icon'] }) {
  if (type === 'requests') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="4"
          y="5"
          width="16"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 9.5L12 13L16.5 9.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (type === 'exchange') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="3.5"
          y="4.5"
          width="17"
          height="14"
          rx="4"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <path
          d="M7.5 9H16.5M7.5 12H13.5"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M8 18.5L10 21"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (type === 'favorites') {
    return (
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M20.84 8.61C20.84 5.95 18.68 4 16.03 4C14.48 4 13.12 4.73 12.25 5.84C11.38 4.73 10.02 4 8.47 4C5.82 4 3.66 5.95 3.66 8.61C3.66 13.05 8.29 16.1 12.25 19C16.21 16.1 20.84 13.05 20.84 8.61Z"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (type === 'skills') {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M6.09 14.998C5.70066 14.118 5.49969 13.1663 5.5 12.204C5.5 8.49905 8.41 5.49805 12 5.49805C15.59 5.49805 18.5 8.50005 18.5 12.204C18.5003 13.1663 18.2993 14.118 17.91 14.998M12 1.99805V2.99805M22 11.998H21M3 11.998H2M19.07 4.92705L18.363 5.63405M5.637 5.63505L4.93 4.92805M14.517 19.305C15.527 18.978 15.933 18.053 16.047 17.123C16.081 16.845 15.852 16.614 15.572 16.614H8.477C8.40862 16.613 8.3408 16.6264 8.278 16.6535C8.21521 16.6806 8.15888 16.7207 8.11275 16.7712C8.06662 16.8216 8.03173 16.8813 8.0104 16.9463C7.98906 17.0113 7.98177 17.08 7.989 17.148C8.101 18.076 8.383 18.754 9.453 19.304M14.517 19.305L9.453 19.304M14.517 19.305C14.396 21.25 13.834 22.02 12.007 21.998C10.053 22.034 9.603 21.081 9.453 19.304"
        stroke="var(--color-text)"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="8"
        r="3.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M5 20C5.7 16.45 8.1 14.5 12 14.5C15.9 14.5 18.3 16.45 19 20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M9.2079 10.8396C7.79429 10.8396 6.65039 9.69572 6.65039 8.28212C6.65039 6.86851 7.79429 5.72461 9.2079 5.72461C10.6215 5.72461 11.7654 6.86851 11.7654 8.28212C11.7654 9.69572 10.6215 10.8396 9.2079 10.8396ZM9.2079 7.11961C8.5662 7.11961 8.0454 7.64042 8.0454 8.28212C8.0454 8.92382 8.5662 9.44462 9.2079 9.44462C9.8496 9.44462 10.3704 8.92382 10.3704 8.28212C10.3704 7.64042 9.8496 7.11961 9.2079 7.11961Z"
        fill="var(--color-text)"
      />

      <path
        d="M14.7875 22.0009H9.20752C4.15761 22.0009 2 19.8433 2 14.7934V9.21338C2 4.16347 4.15761 2.00586 9.20752 2.00586H12.9275C13.3088 2.00586 13.625 2.32206 13.625 2.70336C13.625 3.08466 13.3088 3.40086 12.9275 3.40086H9.20752C4.92021 3.40086 3.395 4.92607 3.395 9.21338V14.7934C3.395 19.0807 4.92021 20.6059 9.20752 20.6059H14.7875C19.0749 20.6059 20.6001 19.0807 20.6001 14.7934V10.1434C20.6001 9.76208 20.9163 9.44588 21.2976 9.44588C21.6789 9.44588 21.9951 9.76208 21.9951 10.1434V14.7934C21.9951 19.8433 19.8375 22.0009 14.7875 22.0009Z"
        fill="var(--color-text)"
      />

      <path
        d="M15.4096 9.90996C15.0469 9.90996 14.7121 9.77976 14.4703 9.52866C14.182 9.24036 14.0425 8.81256 14.1076 8.37546L14.2936 7.08275C14.3401 6.75725 14.5354 6.35735 14.7772 6.12485L18.1531 2.74894C19.5016 1.40044 20.6734 2.17234 21.25 2.74894C21.7987 3.29764 22.0498 3.87424 21.994 4.46945C21.9475 4.94375 21.7057 5.39945 21.25 5.84585L17.8741 9.22176C17.6416 9.45426 17.2417 9.64956 16.9162 9.70536L15.6235 9.89136C15.5491 9.90996 15.4747 9.90996 15.4096 9.90996ZM19.1296 3.74404L15.7537 7.11995C15.7258 7.14785 15.6793 7.25015 15.67 7.29665L15.4933 8.50566L16.7116 8.33826C16.7488 8.32896 16.8511 8.28246 16.8883 8.24526L20.2642 4.86935C20.4688 4.66475 20.5897 4.47875 20.599 4.33925C20.6176 4.14394 20.4223 3.90214 20.2642 3.74404C19.7806 3.26044 19.5574 3.31624 19.1296 3.74404Z"
        fill="var(--color-text)"
      />

      <path
        d="M20.275 6.54281C20.2099 6.54281 20.1448 6.53351 20.089 6.51491C18.8428 6.16151 17.8477 5.16641 17.4943 3.9202C17.392 3.5482 17.6059 3.1669 17.9779 3.0646C18.3499 2.9623 18.7312 3.1762 18.8335 3.5482C19.0567 4.3294 19.6798 4.9618 20.4703 5.18501C20.8423 5.28731 21.0562 5.67791 20.9539 6.04061C20.8516 6.33821 20.5726 6.54281 20.275 6.54281Z"
        fill="var(--color-text)"
      />

      <path
        d="M3.32012 19.1636C3.09692 19.1636 2.87372 19.052 2.74352 18.8567C2.52962 18.5405 2.61332 18.1034 2.92952 17.8895L7.51444 14.8112C8.51884 14.1416 9.90454 14.216 10.8159 14.9879L11.1228 15.2576C11.5878 15.6575 12.3783 15.6575 12.8341 15.2576L16.7029 11.9375C17.6887 11.0912 19.2418 11.0912 20.2369 11.9375L21.7528 13.2395C22.0411 13.4906 22.0783 13.9277 21.8272 14.2253C21.5761 14.5136 21.139 14.5508 20.8414 14.2997L19.3255 12.9977C18.8605 12.5978 18.07 12.5978 17.6143 12.9977L13.7455 16.3178C12.7597 17.1641 11.2065 17.1641 10.2114 16.3178L9.90454 16.0481C9.47674 15.6854 8.76994 15.6482 8.29564 15.9737L3.72002 19.052C3.58982 19.1264 3.45032 19.1636 3.32012 19.1636Z"
        fill="var(--color-text)"
      />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 20L8.5 19L19 8.5C19.8 7.7 19.8 6.4 19 5.6L18.4 5C17.6 4.2 16.3 4.2 15.5 5L5 15.5L4 20Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M13.5 7L17 10.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="4"
        y="5"
        width="16"
        height="15"
        rx="3"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M8 3.5V7M16 3.5V7M4 9H20"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M8 12H8.01M12 12H12.01M16 12H16.01M8 16H8.01M12 16H12.01"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ArrowDownIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const authUser = getAuthUser()
  const registeredUser = authUser
    ? getRegisteredUser(authUser.email)
    : null

  const [profile, setProfile] = useState<ProfileData>({
    email: registeredUser?.email || '',
    name: registeredUser?.name || '',
    birthDate: registeredUser?.dateOfBirth || '',
    gender: registeredUser?.gender || '',
    city: registeredUser?.city || '',
    about: registeredUser?.about || '',
    avatarUrl: registeredUser?.avatarUrl || null,
  })

  const [initialProfile, setInitialProfile] = useState(profile)
  const [showPasswordInput, setShowPasswordInput] = useState(false)

  useEffect(() => {
    if(!authUser || !registeredUser) {
      navigate(ROUTES.LOGIN, {replace: true})
    }
  }, [authUser, registeredUser, navigate])

  const isChanged =
    profile.email !== initialProfile.email ||
    profile.name !== initialProfile.name ||
    profile.birthDate !== initialProfile.birthDate ||
    profile.city !== initialProfile.city ||
    profile.about !== initialProfile.about ||
    profile.avatarUrl !== initialProfile.avatarUrl

  const handleChange = (
    field: keyof ProfileData,
    value: string,
  ) => {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }))
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click()
  }

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]

    if(!file) return

    const reader = new FileReader()

    reader.onload = (event) => {
      const dataUrl = event.target?.result as string

      setProfile((prev) => ({
        ...prev,
        avatarUrl: dataUrl,
      }))
    }

    reader.readAsDataURL(file)

    e.target.value = ''
  }

  const handleSave = () => {
    if (!isChanged) return

    try {
      const currentAuthUser = getAuthUser()
      if(!currentAuthUser) {
        console.error('Пользователь не авторизован')
        return
      }

      const updatedData = {
        id: currentAuthUser.id,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl || null,
        dateOfBirth: profile.birthDate,
        gender: profile.gender,
        city: profile.city,
        about: profile.about,
      }

      const updatedAuthUser = saveAuthUser(updatedData)
      updateRegisteredUser(updatedData)
      dispatch(setUser(updatedAuthUser))
      setInitialProfile({ ...profile })

    } catch (err) {
      console.error('Ошибка сохранения профиля:', err)
    }
  }

  if(!authUser || !registeredUser) {
    return null
  }

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <aside className={styles.sidebar}>
            <nav className={styles.menu}>
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={`${styles.menuItem} ${
                    item.icon === 'profile' ? styles.active : ''
                  }`}
                  onClick={() => {
                    if (item.icon === 'favorites') {
                      navigate(ROUTES.FAVORITES)
                    }
                  }}
                >
                  <MenuIcon type={item.icon} />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

          <section className={styles.profileCard}>
            <div className={styles.form}>
              <div className={styles.field}>
                <label htmlFor="email">Почта</label>

                <div className={styles.inputWrapper}>
                  <input
                    id="email"
                    type="email"
                    value={profile.email}
                    onChange={(event) =>
                      handleChange('email', event.target.value)
                    }
                  />

                  <span className={styles.inputIcon}>
                    <PencilIcon />
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={styles.passwordLink}
                onClick={() => setShowPasswordInput((value) => !value)}
              >
                Изменить пароль
              </button>

              {showPasswordInput && (
                <div className={styles.field}>
                  <label htmlFor="password">Новый пароль</label>

                  <div className={styles.inputWrapper}>
                    <input
                      id="password"
                      type="password"
                      placeholder="Введите новый пароль"
                    />
                  </div>
                </div>
              )}

              <div className={styles.field}>
                <label htmlFor="name">Имя</label>

                <div className={styles.inputWrapper}>
                  <input
                    id="name"
                    type="text"
                    value={profile.name}
                    onChange={(event) =>
                      handleChange('name', event.target.value)
                    }
                  />

                  <span className={styles.inputIcon}>
                    <PencilIcon />
                  </span>
                </div>
              </div>

              <div className={styles.row}>
                <div className={styles.field}>
                  <label htmlFor="birthDate">Дата рождения</label>

                  <div className={styles.inputWrapper}>
                    <input
                      id="birthDate"
                      type="text"
                      value={profile.birthDate}
                      onChange={(event) =>
                        handleChange('birthDate', event.target.value)
                      }
                    />

                    <span className={styles.inputIcon}>
                      <CalendarIcon />
                    </span>
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="gender">Пол</label>

                  <div className={styles.inputWrapper}>
                    <input
                      id="gender"
                      type="text"
                      value={profile.gender}
                      readOnly
                    />

                    <span className={styles.inputIcon}>
                      <ArrowDownIcon />
                    </span>
                  </div>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="city">Город</label>

                <div className={styles.inputWrapper}>
                  <select
                    id="city"
                    value={profile.city}
                    onChange={(event) =>
                      handleChange('city', event.target.value)
                    }
                  >
                    {MOCK_CITIES.map((city) => (
                      <option
                        key={city.id}
                        value={city.name}
                      >
                        {city.name}
                      </option>
                    ))}
                  </select>

                  <span className={styles.inputIcon}>
                    <ArrowDownIcon />
                  </span>
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="about">О себе</label>

                <div
                  className={`${styles.inputWrapper} ${styles.aboutWrapper}`}
                >
                  <textarea
                    id="about"
                    value={profile.about}
                    onChange={(event) =>
                      handleChange('about', event.target.value)
                    }
                  />

                  <span className={styles.inputIcon}>
                    <PencilIcon />
                  </span>
                </div>
              </div>

              <button
                type="button"
                className={`${styles.saveButton} ${
                  isChanged ? styles.saveButtonActive : ''
                }`}
                disabled={!isChanged}
                onClick={handleSave}
              >
                Сохранить
              </button>
            </div>

            <div className={styles.avatarColumn}>
              <div className={styles.avatarWrapper}>
                {profile.avatarUrl ? (
                  <img
                    className={styles.avatar}
                    src={profile.avatarUrl}
                    alt={profile.name}
                  />
                ) : (
                  <span className={styles.avatarPlaceholder}>
                    {profile.name.charAt(0).toUpperCase()}
                  </span>
                )}

                <button
                  type="button"
                  className={styles.avatarEdit}
                  aria-label="Изменить фотографию"
                  onClick={handleAvatarClick}
                >
                  <EditIcon />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  style={{display: 'none'}}
                  aria-hidden="true"
                />
              </div>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </>
  )
}
