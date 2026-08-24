import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
import {
  selectUserIsAuth,
  selectUserIsAuthChecked,
} from '@/entities/auth/authSlice'
import { ROUTES } from '@/shared/lib/constants'
import { Spinner } from '@/shared/ui/Spinner'

interface PrivateRouteProps {
  children: React.ReactNode
}

export function PrivateRoute({
  children,
}: PrivateRouteProps) {
  const location = useLocation()

  const isAuth = useAppSelector(selectUserIsAuth)
  const isAuthChecked = useAppSelector(
    selectUserIsAuthChecked,
  )

  if (!isAuthChecked) {
    return (
      <>
        <div>Загрузка...</div>
        <Spinner />
      </>
    )
  }

  if (!isAuth) {
    return (
      <Navigate
        to={ROUTES.LOGIN}
        state={{
          from:
            location.pathname +
            location.search +
            location.hash,
        }}
        replace
      />
    )
  }

  return <>{children}</>
}