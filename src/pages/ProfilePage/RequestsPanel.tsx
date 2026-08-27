import { useEffect, useMemo, useState } from 'react'

import { fetchSkills } from '@/api/skills'
import { fetchUsers } from '@/api/users'
import { getAuthUser } from '@/features/auth/model/authUtils'
import { updateRequestStatus } from '@/entities/request/lib/requestUtils'
import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'
import { Button } from '@/shared/ui/Button'
import type { Skill, SwapRequest, DBUser, RequestStatus } from '@/shared/types'

import styles from './RequestsPanel.module.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Ожидает подтверждения',
  accepted: 'Принята',
  rejected: 'Отклонена',
  inProgress: 'В процессе',
  done: 'Завершена',
}

export function RequestsPanel() {
  const authUser = getAuthUser()
  const [requests, setRequests] = useLocalStorage<SwapRequest[]>(
    LOCAL_STORAGE_KEYS.REQUESTS,
    [],
  )
  const [skills, setSkills] = useState<Skill[]>([])
  const [users, setUsers] = useState<DBUser[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadData() {
      try {
        const [rawSkills, rawUsers] = await Promise.all([
          fetchSkills(),
          fetchUsers(),
        ])

        if (cancelled) return
        setSkills(rawSkills)
        setUsers(rawUsers)
      } catch (error) {
        console.error('Не удалось загрузить данные для заявок:', error)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadData()

    return () => {
      cancelled = true
    }
  }, [])

  const skillsById = useMemo(
    () => Object.fromEntries(skills.map((skill) => [skill.id, skill])),
    [skills],
  )
  const usersById = useMemo(
    () => Object.fromEntries(users.map((user) => [user.id, user])),
    [users],
  )

  const incoming = useMemo(
    () =>
      authUser
        ? requests.filter((request) => request.toUserId === authUser.id)
        : [],
    [requests, authUser],
  )

  const outgoing = useMemo(
    () =>
      authUser
        ? requests.filter((request) => request.fromUserId === authUser.id)
        : [],
    [requests, authUser],
  )

  const handleAccept = (requestId: string) => {
    setRequests((current) => updateRequestStatus(current, requestId, 'accepted'))
  }

  const handleReject = (requestId: string) => {
    setRequests((current) => updateRequestStatus(current, requestId, 'rejected'))
  }

  if (!authUser) {
    return (
      <section className={styles.panel}>
        <p className={styles.emptyState}>
          Войдите в аккаунт, чтобы видеть заявки на обмен
        </p>
      </section>
    )
  }

  if (isLoading) {
    return (
      <section className={styles.panel}>
        <p className={styles.emptyState}>Загрузка...</p>
      </section>
    )
  }

  return (
    <section className={styles.panel}>
      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Входящие заявки</h2>

        {incoming.length === 0 ? (
          <p className={styles.emptyState}>Пока нет входящих заявок</p>
        ) : (
          <ul className={styles.list}>
            {incoming.map((request) => {
              const skill = skillsById[request.skillId]
              const fromUser = usersById[request.fromUserId]

              return (
                <li key={request.id} className={styles.requestCard}>
                  <div className={styles.requestInfo}>
                    <span className={styles.requestSkill}>
                      {skill?.title ?? 'Навык удалён'}
                    </span>
                    <span className={styles.requestMeta}>
                      От: {fromUser?.name ?? 'Неизвестный пользователь'}
                    </span>
                  </div>

                  {request.status === 'pending' ? (
                    <div className={styles.requestActions}>
                      <Button
                        variant="secondary"
                        onClick={() => handleReject(request.id)}
                      >
                        Отклонить
                      </Button>
                      <Button
                        variant="primary"
                        onClick={() => handleAccept(request.id)}
                      >
                        Принять
                      </Button>
                    </div>
                  ) : (
                    <span
                      className={`${styles.status} ${
                        request.status === 'accepted' ? styles.statusAccepted : ''
                      } ${request.status === 'rejected' ? styles.statusRejected : ''}`}
                    >
                      {STATUS_LABELS[request.status]}
                    </span>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Исходящие заявки</h2>

        {outgoing.length === 0 ? (
          <p className={styles.emptyState}>Вы пока не предлагали обмен</p>
        ) : (
          <ul className={styles.list}>
            {outgoing.map((request) => {
              const skill = skillsById[request.skillId]
              const toUser = usersById[request.toUserId]

              return (
                <li key={request.id} className={styles.requestCard}>
                  <div className={styles.requestInfo}>
                    <span className={styles.requestSkill}>
                      {skill?.title ?? 'Навык удалён'}
                    </span>
                    <span className={styles.requestMeta}>
                      Кому: {toUser?.name ?? 'Неизвестный пользователь'}
                    </span>
                  </div>

                  <span
                    className={`${styles.status} ${
                      request.status === 'accepted' ? styles.statusAccepted : ''
                    } ${request.status === 'rejected' ? styles.statusRejected : ''}`}
                  >
                    {STATUS_LABELS[request.status]}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}