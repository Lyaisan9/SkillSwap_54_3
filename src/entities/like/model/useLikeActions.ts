import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { selectUserIsAuth } from '@/entities/auth/authSlice'
import { ROUTES } from '@/shared/lib/constants'
import { selectLikedUserIds, toggleLike } from './likesSlice'

/**
 * Общая логика лайка карточки пользователя: гостю показываем модалку
 * "войдите в аккаунт" вместо лайка (лайки доступны только авторизованным).
 * isAuthPromptOpen/closeAuthPrompt — состояние модалки, рендерить
 * <AuthPromptModal isOpen={isAuthPromptOpen} onClose={closeAuthPrompt} onLogin={...} /> в компоненте.
 */
export function useLikeActions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const isAuth = useAppSelector(selectUserIsAuth)
  const likedUserIds = useAppSelector(selectLikedUserIds)
  const [isAuthPromptOpen, setIsAuthPromptOpen] = useState(false)

  const handleToggleFavorite = (id: string) => {
    if (!isAuth) {
      setIsAuthPromptOpen(true)
      return
    }
    dispatch(toggleLike(id))
  }

  const closeAuthPrompt = () => setIsAuthPromptOpen(false)

  const goToLogin = () => {
    setIsAuthPromptOpen(false)
    navigate(ROUTES.LOGIN)
  }

  return {
    likedUserIds,
    handleToggleFavorite,
    isAuthPromptOpen,
    closeAuthPrompt,
    goToLogin,
  }
}
