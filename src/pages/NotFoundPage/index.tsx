import { useNavigate } from 'react-router-dom'

import error404Image from '@/assets/Illustrations/error-404.svg'
import { Button } from '@/shared/ui/Button/Button'
import { ROUTES } from '@/shared/lib/constants'

import s from './NotFoundPage.module.css'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <section className={s.errorPage}>
      <img
        className={s.illustration}
        src={error404Image}
        alt="Ошибка 404"
      />

      <h1 className={s.title}>Страница не найдена</h1>

      <p className={s.description}>
        К сожалению, эта страница недоступна. Вернитесь на главную страницу или попробуйте позже
      </p>

      <div className={s.actions}>
        <Button variant="secondary" className={s.actionButton}>
          Сообщить об ошибке
        </Button>

        <Button
          variant="primary"
          className={s.actionButton}
          onClick={() => navigate(ROUTES.HOME)}
        >
          На главную
        </Button>
      </div>
    </section>
  )
}