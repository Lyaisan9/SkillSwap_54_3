import { useState } from 'react'

import { getAuthUser } from '@/features/auth/model/authUtils'
import { Header } from '@/widgets/Header'
import { Filters, type FiltersValue } from '@/widgets/Filters/Filters'
import { PopularSection } from '@/widgets/HomeSections/PopularSection/PopularSection'
import { NewSection } from '@/widgets/HomeSections/NewSection/NewSection'
import { RecommendedSection } from '@/widgets/HomeSections/RecommendedSection/RecommendedSection'
import { Footer } from '@/widgets/Footer/Footer'

import styles from './CatalogPage.module.css'

const DEFAULT_FILTERS: FiltersValue = {
  learningType: 'all',
  gender: 'all',
  categories: [],
  subcategories: [],
  cities: [],
}

export default function CatalogPage() {
  const [filters, setFilters] = useState<FiltersValue>(DEFAULT_FILTERS)

  const authUser = getAuthUser()
  const isAuthorized = Boolean(authUser)

  return (
    <>
      <Header />

      <main className={styles.page}>
        <div className={styles.container}>
          <Filters
            value={filters}
            onChange={setFilters}
          />

          <div className={styles.content}>
            {isAuthorized ? (
              <>
                <PopularSection title="Точное совпадение" />

                <NewSection title="Новые идеи для обмена" />

                <RecommendedSection />
              </>
            ) : (
              <>
                <PopularSection />

                <NewSection />

                <RecommendedSection />
              </>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}