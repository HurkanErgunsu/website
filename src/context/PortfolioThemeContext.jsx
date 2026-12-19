import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { HOME_THEMES } from '../config/appConfig'

const STORAGE_KEY = 'portfolio-theme-mode'
const PortfolioThemeContext = createContext(null)

function readStoredMode() {
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : null
}

export function PortfolioThemeProvider({ children }) {
  // Prerendered HTML is always dark; a saved choice is applied after hydration so server and client markup match.
  const [mode, setMode] = useState('dark')

  useEffect(() => {
    const stored = readStoredMode()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must run after hydration to keep SSR markup identical
    if (stored) setMode(stored)
  }, [])

  const toggleMode = useCallback(() => {
    setMode((current) => {
      const next = current === 'dark' ? 'light' : 'dark'
      window.localStorage.setItem(STORAGE_KEY, next)
      return next
    })
  }, [])

  const value = useMemo(
    () => ({
      mode,
      isDark: mode === 'dark',
      theme: HOME_THEMES[mode],
      toggleMode,
      setMode,
    }),
    [mode, toggleMode],
  )

  return (
    <PortfolioThemeContext.Provider value={value}>
      {children}
    </PortfolioThemeContext.Provider>
  )
}

export function usePortfolioTheme() {
  const context = useContext(PortfolioThemeContext)
  if (!context) {
    throw new Error('usePortfolioTheme must be used within PortfolioThemeProvider')
  }
  return context
}
