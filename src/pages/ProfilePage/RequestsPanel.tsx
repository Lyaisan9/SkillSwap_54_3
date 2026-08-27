import { useEffect, useState } from 'react'

import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectCurrentUser } from '@/entities/auth/authSlice'
import {
  selectIncomingRequests,
  selectOutgoingRequests,
  updateRequestStatus,
  fetchRequestParticipants,
  type RequestRow,
} from '@/entities/request'
import type { RequestParticipants } from '@/entities/request/api/fetchRequestParticipants'
import { Button } from '@/shared/ui/Button'
import type { RequestStatus } from '@/shared/types'

import styles from './RequestsPanel.module.css'

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: 'Ожидает подтверждения',
  accepted: 'Принята',
  rejected: 'Отклонена',
  inProgress: 'В процессе',
  done: 'Завершена',
}

function statusClassName(status: RequestStatus): string {
  if (status === 'rejected') return styles.statusRejected
  if (status === 'accepted' || status === 'inProgress' || status === 'done') {
    return styles.statusAccepted
  }
  return ''
}

const ACTIVE_STATUSES: RequestStatus[] = ['accepted', 'inProgress']

interface RequestCardProps {
  request: RequestRow
  skillTitle: string
  otherUserName: string
  metaLabel: string
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  onComplete?: (id: string) => void
}

function RequestCard({
  request,
  skillTitle,
  otherUserName,
  metaLabel,
  onAccept,
  onReject,
  onComplete,
}: RequestCardProps) {
  return (
    <li className={styles.requestCard}>
      <div className={styles.requestInfo}>
        <span className={styles.requestSkill}>{skillTitle}</span>
        <span className={styles.requestMeta}>
          {metaLabel}: {otherUserName}
        </span>
      </div>

      {request.status === 'pending' && onAccept && onReject ? (
        <div className={styles.requestActions}>
          <Button variant="secondary" onClick={() => onReject(request.id)}>
            Отклонить
          </Button>
          <Button variant="primary" onClick={() => onAccept(request.id)}>
            Принять
          </Button>
        </div>
      ) : ACTIVE_STATUSES.includes(request.status) && onComplete ? (
        <div className={styles.requestActions}>
          <span className={`${styles.status} ${statusClassName(request.status)}`}>
            {STATUS_LABELS[request.status]}
          </span>
          <Button variant="secondary" onClick={() => onComplete(request.id)}>
            Завершить
          </Button>
        </div>
      ) : (
        <span className={`${styles.status} ${statusClassName(request.status)}`}>
          {STATUS_LABELS[request.status]}
        </span>
      )}
    </li>
  )
}

export function RequestsPanel() {
  const dispatch = useAppDispatch()
  const authUser = useAppSelector(selectCurrentUser)
  const incoming = useAppSelector(selectIncomingRequests)
  const outgoing = useAppSelector(selectOutgoingRequests)

  const [participants, setParticipants] = useState<RequestParticipants>({
    skillsById: {},
    profilesById: {},
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function loadParticipants() {
      setIsLoading(true)
      try {
        const data = await fetchRequestParticipants([...incoming, ...outgoing])
        if (!cancelled) setParticipants(data)
      } catch (error) {
        console.error('Не удалось загрузить данные заявок:', error)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    loadParticipants()

    return () => {
      cancelled = true
    }
  }, [incoming, outgoing])

  const handleAccept = (requestId: string) => {
    dispatch(updateRequestStatus({ requestId, status: 'accepted' }))
  }

  const handleReject = (requestId: string) => {
    dispatch(updateRequestStatus({ requestId, status: 'rejected' }))
  }

  const handleComplete = (requestId: string) => {
    dispatch(updateRequestStatus({ requestId, status: 'done' }))
  }

  if (!authUser) {
    return (
      <section className={styles.panel}>
        <p className={styles.emptyState}>Войдите в аккаунт, чтобы видеть заявки на обмен</p>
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
            {incoming.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                skillTitle={participants.skillsById[request.skillId]?.title ?? 'Навык удалён'}
                otherUserName={
                  participants.profilesById[request.fromUserId]?.name ?? 'Неизвестный пользователь'
                }
                metaLabel="От"
                onAccept={handleAccept}
                onReject={handleReject}
                onComplete={handleComplete}
              />
            ))}
          </ul>
        )}
      </div>

      <div className={styles.section}>
        <h2 className={styles.sectionTitle}>Исходящие заявки</h2>

        {outgoing.length === 0 ? (
          <p className={styles.emptyState}>Вы пока не предлагали обмен</p>
        ) : (
          <ul className={styles.list}>
            {outgoing.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                skillTitle={participants.skillsById[request.skillId]?.title ?? 'Навык удалён'}
                otherUserName={
                  participants.profilesById[request.toUserId]?.name ?? 'Неизвестный пользователь'
                }
                metaLabel="Кому"
                onComplete={handleComplete}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
