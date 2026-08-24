export interface StoredUser {
  id: string
  name: string
  email: string
  password: string
  avatarUrl: string | null
  city?: string
  gender?: string
  dateOfBirth?: string
  about?: string
  skills?: string[]
  wantsToLearn?: string[]
}

// Надо будет убрать после проверки
const MOCK_DEFAULT_USER: StoredUser = {
  id: 'user_001',
  name: 'Александр',
  email: 'test@yandex.ru',
  password: 'password123',
  avatarUrl: 'https://randomuser.me/api/portraits/men/1.jpg',
  city: 'Москва',
  gender: 'мужской',
  dateOfBirth: '1992-04-15',
  about: 'Привет! Люблю ритм, кофе по утрам и людей, которые не боятся пробовать новое.',
  skills: ['skill_001'],
  wantsToLearn: ['Английский', 'Резюме и собеседование', 'Личностное развитие'],
}

const REGISTERED_USERS_KEY = 'skillswap_registered_users'

const getRegisteredUsers = (): StoredUser[] => {
  try {
    const users = localStorage.getItem(REGISTERED_USERS_KEY)

    if (!users) {
      return [MOCK_DEFAULT_USER]
      // return [] - после того, как убирут мокового пользователя
    }

    return JSON.parse(users) as StoredUser[]
  } catch {
    return [MOCK_DEFAULT_USER]
    // return [] - после того, как убирут мокового пользователя
  }
}

const saveRegisteredUsers = (users: StoredUser[]): void => {
  localStorage.setItem(
    REGISTERED_USERS_KEY,
    JSON.stringify(users),
  )
}

export const registerUser = (
  user: StoredUser,
): StoredUser => {
  const users = getRegisteredUsers()

  const exists = users.some(
    (item) =>
      item.email.toLowerCase() === user.email.toLowerCase(),
  )

  if (exists) {
    throw new Error('Этот email уже используется')
  }

  users.push(user)
  saveRegisteredUsers(users)

  return user
}

export const loginUser = async (
  email: string,
  password: string,
): Promise<StoredUser> => {
  const users = getRegisteredUsers()

  const user = users.find(
    (item) =>
      item.email.toLowerCase() === email.toLowerCase() &&
      item.password === password,
  )

  if (!user) {
    throw new Error('INVALID_CREDENTIALS')
  }

  return user
}

export const isEmailRegistered = async (
  email: string,
): Promise<boolean> => {
  const users = getRegisteredUsers()

  return users.some(
    (user) =>
      user.email.toLowerCase() === email.toLowerCase(),
  )
}

export const getRegisteredUser = (
  email: string,
): StoredUser | null => {
  const users = getRegisteredUsers()

  return (
    users.find(
      (user) =>
        user.email.toLowerCase() === email.toLowerCase(),
    ) ?? null
  )
}
