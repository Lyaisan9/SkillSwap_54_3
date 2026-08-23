import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { User } from '@supabase/supabase-js'
import { supabase } from '@/shared/lib/supabaseClient'
import type { RootState } from '@/store'

export interface CurrentUser {
  id: string
  email: string
  name: string
  avatarUrl: string | null
  city: string | null
  gender: string | null
  dateOfBirth: string | null
  about: string | null
}

interface AuthState {
  user: CurrentUser | null
  isAuthChecked: boolean
  status: 'idle' | 'loading' | 'failed'
  error: string | null
}

const initialState: AuthState = {
  user: null,
  isAuthChecked: false,
  status: 'idle',
  error: null,
}

function mapUser(user: User): CurrentUser {
  const meta = user.user_metadata ?? {}
  return {
    id: user.id,
    email: user.email ?? '',
    name: meta.name ?? '',
    avatarUrl: meta.photo ?? null,
    city: meta.city ?? null,
    gender: meta.gender ?? null,
    dateOfBirth: meta.date_of_birth ?? null,
    about: meta.about ?? null,
  }
}

/** Проверяет текущую сессию (вызывается при старте приложения). */
export const checkAuth = createAsyncThunk('auth/checkAuth', async () => {
  const { data } = await supabase.auth.getSession()
  return data.session ? mapUser(data.session.user) : null
})

export interface RegisterPayload {
  email: string
  password: string
  name: string
  city?: string
  gender?: string
  dateOfBirth?: string
  wantsToLearn: string[]
  /** Первый навык, который пользователь готов преподавать — из шага 3 регистрации. */
  skill?: {
    title: string
    categoryId: number
    subcategory: string
    description: string
  }
}

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload: RegisterPayload, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: {
          name: payload.name,
          city: payload.city ?? null,
          gender: payload.gender ?? null,
          date_of_birth: payload.dateOfBirth ?? null,
        },
      },
    })

    if (error) return rejectWithValue(error.message)
    if (!data.session || !data.user) {
      // Требуется подтверждение email — в Supabase Auth Settings это надо отключить,
      // чтобы соответствовать ТЗ («после регистрации сразу авторизован»).
      return rejectWithValue(
        'Регистрация прошла, но подтвердите email, прежде чем войти (Confirm email включён в настройках Supabase).',
      )
    }

    const userId = data.user.id

    if (payload.wantsToLearn.length > 0) {
      const rows = payload.wantsToLearn.map((subcategory) => ({
        profile_id: userId,
        subcategory,
      }))
      await supabase.from('profile_wants_to_learn').insert(rows)
    }

    if (payload.skill) {
      await supabase.from('skills').insert({
        title: payload.skill.title,
        description: payload.skill.description,
        category_id: payload.skill.categoryId,
        subcategory: payload.skill.subcategory,
        author_id: userId,
        learning_type: 'teach',
      })
    }

    return mapUser(data.user)
  },
)

export const loginUser = createAsyncThunk(
  'auth/login',
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    const { data, error } = await supabase.auth.signInWithPassword(payload)
    if (error) return rejectWithValue(error.message)
    return mapUser(data.user)
  },
)

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await supabase.auth.signOut()
})

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(checkAuth.fulfilled, (state, action) => {
        state.user = action.payload
        state.isAuthChecked = true
      })
      .addCase(checkAuth.rejected, (state) => {
        state.isAuthChecked = true
      })
      .addCase(registerUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.status = 'idle'
        state.user = action.payload
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Не удалось зарегистрироваться'
      })
      .addCase(loginUser.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.status = 'idle'
        state.user = action.payload
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.status = 'failed'
        state.error = (action.payload as string) ?? 'Не удалось войти'
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null
      })
  },
})

export default authSlice.reducer

export const selectCurrentUser = (state: RootState) => state.auth.user
export const selectUserIsAuth = (state: RootState) => Boolean(state.auth.user)
export const selectUserIsAuthChecked = (state: RootState) => state.auth.isAuthChecked
export const selectAuthStatus = (state: RootState) => state.auth.status
export const selectAuthError = (state: RootState) => state.auth.error
