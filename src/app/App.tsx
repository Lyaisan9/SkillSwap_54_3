import { useEffect } from 'react'

import { StoreProvider } from './providers/StoreProvider'
import { AppRouter } from './providers/RouterProvider'
import { RegProvider } from './providers/RegistrationProvider'

import { useAppDispatch } from '@/store/hooks'
import { setUser } from '@/entities/auth/authSlice'
import { getAuthUser } from '@/features/auth/model/authUtils'

import './styles/global.css'

function AuthInitializer() {
  const dispatch = useAppDispatch()

  useEffect(() => {
    const user = getAuthUser()

    if (user) {
      dispatch(setUser(user))
    }
  }, [dispatch])

  return null
}

export function App() {
  return (
    <StoreProvider>
      <AuthInitializer />

      <RegProvider>
        <AppRouter />
      </RegProvider>
    </StoreProvider>
  )
}