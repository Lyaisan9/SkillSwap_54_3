import { Navigate, useLocation } from 'react-router-dom'
import { useAppSelector } from '@/store/hooks'
// добавьте импорт селекторов состояния авторизации пользователя после их создания
// getAuthUser - селектор для проверки, авторизован ли пользователь
// selectUserIsAuthChecked - селектор для проверки, завершена ли проверка авторизации пользователя
import { selectUserIsAuthChecked } from '@/entities/auth/authSlice'
import { getAuthUser } from '@/features/auth/model/authUtils'
import { ROUTES } from '@/shared/lib/constants'
import { Spinner } from '@/shared/ui/Spinner'

// Компонент для защиты маршрутов, доступных только неавторизованным пользователям

type OnlyUnAuthLocationState = {
  from?: string
}

interface OnlyUnAuthProps {
  children: React.ReactNode
}

export function OnlyUnAuth({ children }: OnlyUnAuthProps) {

  const location = useLocation();

  // ВРЕМЕННОЕ РЕШЕНИЕ: читаем напрямую из localStorage
  // Когда будет authSlice — заменить на Redux селекторы
  const isAuth = getAuthUser();

  // Получаем состояние проверки авторизации пользователя из Redux (откорректировать название селектора)
  const isAuthChecked = useAppSelector(selectUserIsAuthChecked)

  // Пока идёт проверка авторизации - показываем лоадер
  if (!isAuthChecked) {
     return <><div>Загрузка...</div><Spinner /></>
  }

  // Если пользователь авторизован - редиректим его на предыдущую страницу или на главную
  if (isAuth) {
    const destination = (location.state as OnlyUnAuthLocationState)?.from ?? ROUTES.HOME;
    return <Navigate replace to={destination} />;
  }

  return <>{children}</>
}
