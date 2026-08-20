import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { ROUTES } from '@/shared/lib/constants'
import { PrivateRoute } from './PrivateRoute'
import { OnlyUnAuth } from './OnlyUnAuth'
import { Spinner } from '@/shared/ui/Spinner'

// Lazy-загрузка страниц — каждая страница грузится только при переходе на неё
const CatalogPage = lazy(() => import('@/pages/CatalogPage'))
const SkillPage = lazy(() => import('@/pages/SkillPage'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage'))
const FavoritesPage = lazy(() => import('@/pages/FavoritesPage'))
const CreateSkillPage = lazy(() => import('@/pages/CreateSkillPage'))
const LoginPage = lazy(() => import('@/pages/LoginPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const Step1 = lazy(() => import('@/pages/RegistrationPage/Step1'))
const Step2 = lazy(() => import('@/pages/RegistrationPage/Step2'))
const Step3 = lazy(() => import('@/pages/RegistrationPage/Step3'))

export function AppRouter() {
  return (
    <BrowserRouter>
      <Suspense fallback={
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>
          <span>Загрузка...</span>
          <Spinner />
        </div>
      }>
        <Routes>
          {/* Публичные маршруты — доступны всем пользователям */}
          <Route path={ROUTES.HOME} element={<CatalogPage />} />
          <Route path={ROUTES.SKILL} element={<SkillPage />} />
          {/* Маршруты, доступные только неавторизованным пользователям */}
          <Route path={ROUTES.LOGIN} element={<OnlyUnAuth><LoginPage /></OnlyUnAuth>} />
          <Route path={ROUTES.REGISTER_STEP_1} element={<OnlyUnAuth><Step1 /></OnlyUnAuth>} />
          <Route path={ROUTES.REGISTER_STEP_2} element={<OnlyUnAuth><Step2 /></OnlyUnAuth>} />
          <Route path={ROUTES.REGISTER_STEP_3} element={<OnlyUnAuth><Step3 /></OnlyUnAuth>} />
          {/* Защищённые маршруты — добавь PrivateRoute обёртку */}
          <Route path={ROUTES.FAVORITES} element={<PrivateRoute><FavoritesPage /></PrivateRoute>} />
          <Route path={ROUTES.PROFILE} element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
          <Route path={ROUTES.CREATE} element={<PrivateRoute><CreateSkillPage /></PrivateRoute>} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
