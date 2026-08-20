// Разовый скрипт переноса моков (public/db/*.json) в Supabase.
// Требует secret-ключ (полный доступ, в обход RLS) — запускать ТОЛЬКО локально:
//
//   node --env-file=.env.local supabase/seed.mjs
//
// Перед запуском применить supabase/schema.sql в SQL Editor дашборда.

import { readFile } from 'node:fs/promises'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL
const SECRET_KEY = process.env.SUPABASE_SECRET_KEY

if (!SUPABASE_URL || !SECRET_KEY) {
  console.error('Не заданы VITE_SUPABASE_URL / SUPABASE_SECRET_KEY (проверь .env.local)')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SECRET_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// Пароль один на всех сид-пользователей — просто для локальной разработки/демо.
const SEED_PASSWORD = 'Skillswap2026!'

// MOCK_CITIES из src/shared/lib/constants.ts — дублируем как плоский список,
// т.к. это .ts-файл и не импортируется напрямую в обычный Node-скрипт.
const CITIES = [
  'Москва', 'Санкт-Петербург', 'Казань', 'Новосибирск', 'Екатеринбург',
  'Самара', 'Омск', 'Ростов-на-Дону', 'Уфа', 'Красноярск',
  'Воронеж', 'Пермь', 'Волгоград', 'Краснодар', 'Нижний Новгород', 'Челябинск',
]

async function readJson(path) {
  return JSON.parse(await readFile(new URL(path, import.meta.url)))
}

async function seedCities() {
  const rows = CITIES.map((name) => ({ name }))
  const { error } = await supabase.from('cities').upsert(rows, { onConflict: 'name' })
  if (error) throw new Error(`cities: ${error.message}`)
  console.log(`✔ cities: ${rows.length}`)
}

async function seedCategories(categories) {
  const rows = categories.map((c) => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    subcategories: c.subcategories,
  }))
  const { error } = await supabase.from('categories').upsert(rows, { onConflict: 'id' })
  if (error) throw new Error(`categories: ${error.message}`)
  console.log(`✔ categories: ${rows.length}`)
}

/** Находит уже существующего auth-юзера по email (для повторных запусков скрипта). */
async function findExistingUserId(email) {
  const { data, error } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 })
  if (error) throw new Error(`listUsers: ${error.message}`)
  return data.users.find((u) => u.email === email)?.id ?? null
}

/** Создаёт auth-пользователя + профиль (через триггер handle_new_user). */
async function seedUser(mockUser) {
  const email = `${mockUser.id}@skillswap.mock`

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: {
      name: mockUser.name,
      city: mockUser.city,
      gender: mockUser.gender,
      date_of_birth: mockUser.dateOfBirth,
      photo: mockUser.photo,
      about: mockUser.about,
    },
  })

  if (error) {
    if (error.message.includes('already been registered')) {
      const existingId = await findExistingUserId(email)
      if (existingId) return existingId
    }
    throw new Error(`createUser(${email}): ${error.message}`)
  }

  return data.user.id
}

async function seedWantsToLearn(profileId, subcategories) {
  if (subcategories.length === 0) return
  const rows = subcategories.map((subcategory) => ({ profile_id: profileId, subcategory }))
  const { error } = await supabase.from('profile_wants_to_learn').upsert(rows, {
    onConflict: 'profile_id,subcategory',
  })
  if (error) throw new Error(`profile_wants_to_learn(${profileId}): ${error.message}`)
}

async function seedSkills(skills, userIdByMockId) {
  const rows = skills.map((s) => ({
    id: s.id,
    title: s.title,
    description: s.description,
    category_id: s.categoryId,
    subcategory: s.subcategory,
    tags: s.tags,
    image_url: s.imageUrl,
    author_id: userIdByMockId.get(s.authorId),
    learning_type: s.learningType,
    created_at: s.createdAt,
  }))

  const missingAuthor = rows.filter((r) => !r.author_id)
  if (missingAuthor.length > 0) {
    throw new Error(`skills без известного автора: ${missingAuthor.map((r) => r.id).join(', ')}`)
  }

  const { error } = await supabase.from('skills').upsert(rows, { onConflict: 'id' })
  if (error) throw new Error(`skills: ${error.message}`)
  console.log(`✔ skills: ${rows.length}`)
}

async function main() {
  const [categories, users, skills] = await Promise.all([
    readJson('../public/db/categories.json').then((d) => d.categories),
    readJson('../public/db/users.json'),
    readJson('../public/db/skills.json'),
  ])

  await seedCities()
  await seedCategories(categories)

  const userIdByMockId = new Map()

  for (const mockUser of users) {
    const profileId = await seedUser(mockUser)
    userIdByMockId.set(mockUser.id, profileId)
    await seedWantsToLearn(profileId, mockUser.wantsToLearn)
  }
  console.log(`✔ users + profiles: ${users.length}`)

  await seedSkills(skills, userIdByMockId)

  console.log('\nГотово. Пароль для всех сид-аккаунтов:', SEED_PASSWORD)
  console.log('Email вида: user_001@skillswap.mock (id из public/db/users.json)')
}

main().catch((error) => {
  console.error('\n✘ Seed упал:', error.message)
  process.exit(1)
})
