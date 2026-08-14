import { useNavigate } from 'react-router-dom'

import error500Image from '@/assets/Illustrations/error-500.svg'
import { Button } from '@/shared/ui/Button/Button'
import { ROUTES } from '@/shared/lib/constants'

import s from './ServerErrorPage.module.css'

export default function ServerErrorPage() {
  const navigate = useNavigate()

  return (
    <section className={s.errorPage}>
      <img
        className={s.illustration}
        src={error500Image}
        alt="Ошибка 500"
      />

      <h1 className={s.title}>На сервере произошла ошибка</h1>

      <p className={s.description}>
        Попробуйте позже или вернитесь на главную страницу
      </p>

      <div className={s.actions}>
        <Button
          variant="secondary"
          className={s.actionButton}
          onClick={() => navigate(-1)}
        >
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
