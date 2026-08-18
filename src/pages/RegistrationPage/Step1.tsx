import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReg } from '@/app/providers/RegistrationProvider'
import { ROUTES } from '@/shared/lib/constants'
import { Logo } from '@/shared/ui/Logo'
import styles from './RegistrationCommon.module.css'

export default function Step1() {
  const navigate = useNavigate()

  return (
    <main className={styles.regPage}>
      <header className={styles.header}>
        <Logo aria-label="Перейти на главную страницу" />
        <button
          className={styles.closeButton}
          type="button"
          onClick={() => navigate(ROUTES.HOME)}
          aria-label="Закрыть страницу входа"
        >
          <span>Закрыть</span>
          {/* <img src={} alt="" aria-hidden="true" /> */}
        </button>
      </header>
      <div className={styles.stepIndicator}>
        <span className={styles.title}>Шаг 1 из 3</span>
        <div className={styles.progressBar}>
          {/* 1-я полоска */}
          <div className={`${styles.progressLine} ${styles.active}`} />
          {/* 2-я полоска  */}
          <div className={styles.progressLine} />
          {/* 3-я полоска  */}
          <div className={styles.progressLine} />
        </div>
      </div>
    </main>
  )
}
