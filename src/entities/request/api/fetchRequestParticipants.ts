import { supabase } from '@/shared/lib/supabaseClient'
import type { RequestRow } from '../model/requestsSlice'

export interface RequestSkillInfo {
  id: string
  title: string
}

export interface RequestUserInfo {
  id: string
  name: string
  photo: string
}

export interface RequestParticipants {
  skillsById: Record<string, RequestSkillInfo>
  profilesById: Record<string, RequestUserInfo>
}

/** Название навыка и данные собеседника для списка заявок — одним заходом. */
export async function fetchRequestParticipants(
  requests: RequestRow[],
): Promise<RequestParticipants> {
  const skillIds = [...new Set(requests.map((request) => request.skillId))]
  const userIds = [
    ...new Set(requests.flatMap((request) => [request.fromUserId, request.toUserId])),
  ]

  if (skillIds.length === 0 && userIds.length === 0) {
    return { skillsById: {}, profilesById: {} }
  }

  const [{ data: skills }, { data: profiles }] = await Promise.all([
    skillIds.length
      ? supabase.from('skills').select('id, title').in('id', skillIds)
      : Promise.resolve({ data: [] as RequestSkillInfo[] }),
    userIds.length
      ? supabase.from('profiles').select('id, name, photo').in('id', userIds)
      : Promise.resolve({ data: [] as RequestUserInfo[] }),
  ])

  return {
    skillsById: Object.fromEntries((skills ?? []).map((skill) => [skill.id, skill])),
    profilesById: Object.fromEntries((profiles ?? []).map((profile) => [profile.id, profile])),
  }
}
