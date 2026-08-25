import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { supabase } from '@/shared/lib/supabaseClient'
import type { RootState } from '@/store'

interface LikesState {
  likedUserIds: string[]
  status: 'idle' | 'loading' | 'failed'
}

const initialState: LikesState = {
  likedUserIds: [],
  status: 'idle',
}

/** Список тех, кого текущий пользователь лайкнул. Для гостя — пустой список. */
export const fetchLikes = createAsyncThunk('likes/fetch', async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return []

  const { data, error } = await supabase
    .from('likes')
    .select('liked_user_id')
    .eq('liker_id', user.id)

  if (error) throw error
  return data.map((row) => row.liked_user_id)
})

export const toggleLike = createAsyncThunk(
  'likes/toggle',
  async (likedUserId: string, { getState, rejectWithValue }) => {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) return rejectWithValue('Нужно войти в аккаунт')

    const state = getState() as RootState
    const isLiked = state.likes.likedUserIds.includes(likedUserId)

    const { error } = isLiked
      ? await supabase
          .from('likes')
          .delete()
          .eq('liker_id', user.id)
          .eq('liked_user_id', likedUserId)
      : await supabase.from('likes').insert({ liker_id: user.id, liked_user_id: likedUserId })

    if (error) return rejectWithValue(error.message)

    return { likedUserId, liked: !isLiked }
  },
)

const likesSlice = createSlice({
  name: 'likes',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchLikes.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchLikes.fulfilled, (state, action) => {
        state.status = 'idle'
        state.likedUserIds = action.payload
      })
      .addCase(fetchLikes.rejected, (state) => {
        state.status = 'failed'
      })
      .addCase(toggleLike.fulfilled, (state, action) => {
        const { likedUserId, liked } = action.payload
        state.likedUserIds = liked
          ? [...state.likedUserIds, likedUserId]
          : state.likedUserIds.filter((id) => id !== likedUserId)
      })
  },
})

export default likesSlice.reducer

export const selectLikedUserIds = (state: RootState) => state.likes.likedUserIds
