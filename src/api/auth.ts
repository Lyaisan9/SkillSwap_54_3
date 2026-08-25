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

const REGISTERED_USERS_KEY = 'skillswap_registered_users'

const getRegisteredUsers = (): StoredUser[] => {
  try {
    const users = localStorage.getItem(REGISTERED_USERS_KEY)

    if (!users) {
      return []
    }

    return JSON.parse(users) as StoredUser[]
  } catch {
    return []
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

export const updateRegisteredUser = (
  updatedUserData: Partial<StoredUser> & {id: string},
): StoredUser => {
  const users = getRegisteredUsers()
  const userIndex= users.findIndex((user) => user.id === updatedUserData.id)

  if(userIndex === -1) {
    throw new Error('Пользователь не найден')
  }

  const updatedUser: StoredUser = {
    ...users[userIndex],
    ...updatedUserData,
  }

  users[userIndex] = updatedUser
  saveRegisteredUsers(users)

  return updatedUser
}
