import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
// добавьте импорт селекторов состояния авторизации пользователя после их создания
// getAuthUser - селектор для проверки, авторизован ли пользователь
// selectUserIsAuthChecked - селектор для проверки, завершена ли проверка авторизации пользователя
import { selectUserIsAuthChecked } from '@/entities/auth/authSlice'
import { getAuthUser } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import { Spinner } from '@/shared/ui/Spinner'

interface PrivateRouteProps {
  children: React.ReactNode
}

export function PrivateRoute({ children }: PrivateRouteProps) {

  const location = useLocation()

  // ВРЕМЕННОЕ РЕШЕНИЕ: читаем напрямую из localStorage
  // Когда будет authSlice — заменить на Redux селекторы
  const isAuth = getAuthUser();

  // Получаем состояние проверки авторизации пользователя из Redux (откорректировать название селектора)
  const isAuthChecked = useAppSelector(selectUserIsAuthChecked)

  // Пока идёт проверка авторизации — показываем лоадер, не редиректим
  if (!isAuthChecked) {
    return <><div>Загрузка...</div><Spinner /></>
      }

  if (!isAuth) {
    // Сохраняем путь в state откуда пользователь пришёл, чтобы после авторизации можно было вернуться на эту страницу
    return <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />
  }

  return <>{children}</>
}
