import type { RequestStatus, SwapRequest } from '@/shared/types'
import { generateId } from '@/shared/lib/helpers'

const ACTIVE_STATUSES: RequestStatus[] = ['pending', 'accepted', 'inProgress']

export function findActiveRequest(
  requests: SwapRequest[],
  skillId: string,
  fromUserId: string,
  toUserId: string,
): SwapRequest | undefined {
  return requests.find(
    (request) =>
      request.skillId === skillId &&
      request.fromUserId === fromUserId &&
      request.toUserId === toUserId &&
      ACTIVE_STATUSES.includes(request.status),
  )
}

export function createSwapRequest(
  skillId: string,
  fromUserId: string,
  toUserId: string,
): SwapRequest {
  const now = new Date().toISOString()

  return {
    id: generateId(),
    skillId,
    fromUserId,
    toUserId,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  }
}

export function updateRequestStatus(
  requests: SwapRequest[],
  requestId: string,
  status: RequestStatus,
): SwapRequest[] {
  return requests.map((request) =>
    request.id === requestId
      ? { ...request, status, updatedAt: new Date().toISOString() }
      : request,
  )
}