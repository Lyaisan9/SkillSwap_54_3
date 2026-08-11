import { Link } from 'react-router-dom'
import { ROUTES } from '@/shared/lib/constants'
import styles from './Logo.module.css'
import logo from '@/assets/Icons/logo.svg'

export const Logo = () => {
  return (
    <Link
      to={ROUTES.HOME}
      className={styles.logo}
    >
      <img className={styles.image} src={logo} alt="" />
      <span className={styles.text}>SkillSwap</span>
    </Link>
  )
}