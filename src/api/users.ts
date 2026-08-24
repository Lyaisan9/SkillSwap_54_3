import type { User, DBUser } from '@/shared/types'

const BASE_URL = '/db'

export async function fetchUsers(): Promise<DBUser[]> {
  const response = await fetch(`${BASE_URL}/users.json`)
  if (!response.ok) throw new Error('Failed to fetch users')
  return response.json()
}

export async function fetchUserById(id: string): Promise<User | undefined> {
  const users = await fetchUsers()
  return users.find((user) => user.id === id)
}

export async function loginUser(email: string, password: string): Promise<User> {
  const users = await fetchUsers();

  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if(!user || user.password !== password) {
    throw new Error('Invalid email or password')
  };

  const {password: _, ...userWithoutPassword} = user;
  return userWithoutPassword as User;
}
