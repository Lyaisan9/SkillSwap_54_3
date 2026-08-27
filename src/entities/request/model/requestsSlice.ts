import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { supabase } from '@/shared/lib/supabaseClient'
import type { RequestStatus } from '@/shared/types'
import type { RootState } from '@/store'

export interface RequestRow {
  id: string
  skillId: string
  fromUserId: string
  toUserId: string
  status: RequestStatus
  createdAt: string
  updatedAt: string
}

interface RequestsState {
  incoming: RequestRow[]
  outgoing: RequestRow[]
  status: 'idle' | 'loading' | 'failed'
}

const initialState: RequestsState = {
  incoming: [],
  outgoing: [],
  status: 'idle',
}

interface RawRequest {
  id: string
  skill_id: string
  from_user_id: string
  to_user_id: string
  status: RequestStatus
  created_at: string
  updated_at: string
}

function mapRow(row: RawRequest): RequestRow {
  return {
    id: row.id,
    skillId: row.skill_id,
    fromUserId: row.from_user_id,
    toUserId: row.to_user_id,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

/** Входящие + исходящие заявки текущего пользователя. Для гостя — пустые списки. */
export const fetchRequests = createAsyncThunk('requests/fetch', async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return { incoming: [], outgoing: [] }

  const { data, error } = await supabase
    .from('requests')
    .select('*')
    .or(`from_user_id.eq.${user.id},to_user_id.eq.${user.id}`)
    .order('created_at', { ascending: false })

  if (error) throw error

  const rows = (data as RawRequest[]).map(mapRow)

  return {
    incoming: rows.filter((row) => row.toUserId === user.id),
    outgoing: rows.filter((row) => row.fromUserId === user.id),
  }
})

export const createRequest = createAsyncThunk(
  'requests/create',
  async (payload: { skillId: string; toUserId: string }, { rejectWithValue }) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return rejectWithValue('Нужно войти в аккаунт')

    const { data, error } = await supabase
      .from('requests')
      .insert({ skill_id: payload.skillId, from_user_id: user.id, to_user_id: payload.toUserId })
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return mapRow(data as RawRequest)
  },
)

export const updateRequestStatus = createAsyncThunk(
  'requests/updateStatus',
  async (payload: { requestId: string; status: RequestStatus }, { rejectWithValue }) => {
    const { data, error } = await supabase
      .from('requests')
      .update({ status: payload.status, updated_at: new Date().toISOString() })
      .eq('id', payload.requestId)
      .select()
      .single()

    if (error) return rejectWithValue(error.message)
    return mapRow(data as RawRequest)
  },
)

function replaceInList(list: RequestRow[], updated: RequestRow): RequestRow[] {
  return list.map((row) => (row.id === updated.id ? updated : row))
}

const requestsSlice = createSlice({
  name: 'requests',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRequests.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchRequests.fulfilled, (state, action) => {
        state.status = 'idle'
        state.incoming = action.payload.incoming
        state.outgoing = action.payload.outgoing
      })
      .addCase(fetchRequests.rejected, (state) => {
        state.status = 'failed'
      })
      .addCase(createRequest.fulfilled, (state, action) => {
        state.outgoing = [action.payload, ...state.outgoing]
      })
      .addCase(updateRequestStatus.fulfilled, (state, action) => {
        state.incoming = replaceInList(state.incoming, action.payload)
        state.outgoing = replaceInList(state.outgoing, action.payload)
      })
  },
})

export default requestsSlice.reducer

export const selectIncomingRequests = (state: RootState) => state.requests.incoming
export const selectOutgoingRequests = (state: RootState) => state.requests.outgoing
export const selectPendingIncomingCount = (state: RootState) =>
  state.requests.incoming.filter((request) => request.status === 'pending').length
