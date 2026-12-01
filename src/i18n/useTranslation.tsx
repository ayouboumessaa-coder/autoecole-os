import { useCallback, useState, useEffect } from 'react'
import type { Lang } from './index'
import { DEFAULT_LANG, getSavedLang, isRtl, t } from './index'

interface TranslationContextType {
  lang: Lang
  setLang: (lang: Lang) => void
  rtl: boolean
  T: (key: string) => string
}

export function TranslationProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>(DEFAULT_LANG)
  const [rtl, setRtl] = useState(false)

  useEffect(() => {
    const saved = getSavedLang()
    setLangState(saved)
    setRtl(isRtl(saved))
    document.documentElement.lang = saved
    document.documentElement.dir = isRtl(saved) ? 'rtl' : 'ltr'
  }, [])

  const setLang = useCallback((next: Lang) => {
    setLangState(next)
    setRtl(isRtl(next))
    localStorage.setItem('drivepulse-lang', next)
    document.documentElement.lang = next
    document.documentElement.dir = isRtl(next) ? 'rtl' : 'ltr'
  }, [])

  const T = useCallback((key: string) => t(key, lang), [lang])

  return (
    <TranslationContext.Provider value={{ lang, setLang, rtl, T }}>
      {children}
    </TranslationContext.Provider>
  )
}

import { createContext, useContext } from 'react'

const TranslationContext = createContext<TranslationContextType | null>(null)

export function useTranslation() {
  const ctx = useContext(TranslationContext)
  if (!ctx) throw new Error('useTranslation must be used within TranslationProvider')
  return ctx
}
