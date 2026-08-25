import { supabase } from '@/shared/lib/supabaseClient'

export interface FavoriteSkill {
  id: string
  title: string
  categoryId: number
}

export interface FavoriteProfile {
  id: string
  name: string
  city: string
  dateOfBirth: string
  photo: string
  skills: FavoriteSkill[]
  wantsToLearn: string[]
}

/** Профили лайкнутых пользователей вместе с их навыками и wants-to-learn — для страницы "Избранное". */
export async function fetchFavoriteProfiles(userIds: string[]): Promise<FavoriteProfile[]> {
  if (userIds.length === 0) return []

  const [{ data: profiles, error: profilesError }, { data: skills }, { data: wantsRows }] =
    await Promise.all([
      supabase.from('profiles').select('id, name, city, date_of_birth, photo').in('id', userIds),
      supabase.from('skills').select('id, title, category_id, author_id').in('author_id', userIds),
      supabase.from('profile_wants_to_learn').select('profile_id, subcategory').in('profile_id', userIds),
    ])

  if (profilesError) throw profilesError

  return (profiles ?? []).map((profile) => ({
    id: profile.id,
    name: profile.name,
    city: profile.city ?? '',
    dateOfBirth: profile.date_of_birth ?? '',
    photo: profile.photo ?? '',
    skills: (skills ?? [])
      .filter((skill) => skill.author_id === profile.id)
      .map((skill) => ({ id: skill.id, title: skill.title, categoryId: skill.category_id })),
    wantsToLearn: (wantsRows ?? [])
      .filter((row) => row.profile_id === profile.id)
      .map((row) => row.subcategory),
  }))
}
