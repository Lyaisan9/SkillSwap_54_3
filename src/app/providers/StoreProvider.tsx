import { Provider } from 'react-redux'
import { useEffect } from 'react'
import { store } from '@/store'
import { checkAuth } from '@/entities/auth/authSlice'
import { supabase } from '@/shared/lib/supabaseClient'
import type { ReactNode } from 'react'

interface StoreProviderProps {
  children: ReactNode
}

export function StoreProvider({ children }: StoreProviderProps) {
  useEffect(() => {
    store.dispatch(checkAuth())

    const { data: listener } = supabase.auth.onAuthStateChange(() => {
      store.dispatch(checkAuth())
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return <Provider store={store}>{children}</Provider>
}
