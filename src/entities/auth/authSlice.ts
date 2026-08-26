import {
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit'
import type { RootState } from '@/store'
import type { AuthUser } from '@/shared/types'

interface AuthState {
  user: AuthUser | null
  isAuthChecked: boolean
}

const initialState: AuthState = {
  user: null,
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
