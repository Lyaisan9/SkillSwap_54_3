import { Link, useNavigate } from 'react-router-dom'

import { Card } from '@/shared/ui/Card'
import { useClickOutside } from '@/shared/hooks/useClickOutside'
import { ROUTES } from '@/shared/lib/constants'
import { useAppDispatch } from '@/store/hooks'
import { logoutUser } from '@/entities/auth/authSlice'
import { LogoutIcon } from './icons'

import styles from './ProfileMenu.module.css'

interface ProfileMenuProps {
  onClose: () => void
  className?: string
}

export const ProfileMenu = ({
  onClose,
  className = '',
}: ProfileMenuProps) => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const ref = useClickOutside<HTMLDivElement>(onClose)

  const handleLogout = () => {
    dispatch(logoutUser())
    onClose()
    navigate(ROUTES.HOME, { replace: true })
  }

  return (
    <div ref={ref} className={styles.wrapper}>
      <Card className={`${styles.menu} ${className}`}>
        <Link
          to={ROUTES.PROFILE}
          className={styles.item}
          onClick={onClose}
        >
          Личный кабинет
        </Link>

        <button
          type="button"
          className={styles.item}
          onClick={handleLogout}
        >
          Выйти из аккаунта
          <LogoutIcon />
        </button>
      </Card>
    </div>
  )
}