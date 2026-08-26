/**
 * Провайдер для хранения данных регистрации между шагами.
 * Использует useLocalStorage, чтобы данные не пропадали при обновлении страницы.
 */
import React, { createContext, useContext, ReactNode } from 'react'
import { useLocalStorage } from '@/shared/hooks/useLocalStorage'
import { LOCAL_STORAGE_KEYS } from '@/shared/lib/constants'

export interface RegData {
  email?: string
  password?: string
  avatar?: string | null
  name?: string
  birthday?: string
  gender?: string
  city?: string
  learnCategories?: string[]
  learnSubcategories?: string[]
  skillName?: string
  skillCategories?: string[]
  skillSubcategories?: string[]
  skillDescription?: string
  skillImages?: File[]
}

interface RegContextType {
  data: RegData
  setData: (data: Partial<RegData>) => void
  clear: () => void
}

const RegContext = createContext<RegContextType | undefined>(undefined)

export const RegProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [data, setDataState] = useLocalStorage<RegData>(LOCAL_STORAGE_KEYS.REGISTRATION_DATA, {})

  const setData = (data: Partial<RegData> | ((prev: RegData) => Partial<RegData>)) => {
    setDataState((prev) => {
      const newData = typeof data === 'function' ? data(prev) : data
      return { ...prev, ...newData }
    })
  }

  const clear = () => setDataState({})

  return <RegContext.Provider value={{ data, setData, clear }}>{children}</RegContext.Provider>
}

export const useReg = () => {
  const context = useContext(RegContext)
  if (!context) throw new Error('')
  return context
}
