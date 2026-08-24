import {
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { AuthUser } from '@/shared/types'

// Моковый пользователь для теста
const mockAuthUser: AuthUser = {
  id: 'user_001',
  name: 'Александр',
  email: 'test@yandex.ru',
  avatarUrl: 'https://randomuser.me/api/portraits/men/1.jpg',
  token: 'mock_token_user_001',
}

interface AuthState {
  user: AuthUser | null
  isAuthChecked: boolean
}

const initialState: AuthState = {
  user: mockAuthUser, // Авторизован сразу при запуске
  // user: null,  - реализация без моковых данных
  isAuthChecked: true,
}

const authSlice = createSlice({
  name: 'auth',

  initialState,

  reducers: {
    setUser: (
      state,
      action: PayloadAction<AuthUser>,
    ) => {
      state.user = action.payload
    },

    logout: (state) => {
      state.user = null
    },

    clearAuth: (state) => {
      state.user = null
    },
  },
})

export const {
  setUser,
  logout,
  clearAuth,
} = authSlice.actions

export default authSlice.reducer

export const selectUser = (
  state: RootState,
) => state.auth.user

export const selectUserIsAuth = (
  state: RootState,
) => Boolean(state.auth.user)

export const selectUserIsAuthChecked = (
  state: RootState,
) => state.auth.isAuthChecked
