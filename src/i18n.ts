import { createContext, useContext } from 'react'
import type en from './content/en.json'
import type { Route } from './routes'

/** To add a language: copy content/en.json, translate it, and add it here, in content.ts and in LANG_NAMES. */
export const LANGS = ['en', 'tr', 'de'] as const
export type Lang = (typeof LANGS)[number]
export const DEFAULT_LANG: Lang = 'en'
/** Each language named in itself, so the names are the same on every page. */
export const LANG_NAMES: Record<Lang, string> = { en: 'English', tr: 'Türkçe', de: 'Deutsch' }

/** English is the source: tsc fails if another language misses one of its keys. */
export type Content = typeof en
export type AppId = keyof Content['apps']

/** Replaces {key} placeholders in a content string. */
export const fmt = (str: string, vars: Record<string, string | number>) =>
  str.replace(/\{(\w+)\}/g, (match, key) => String(vars[key] ?? match))

/** Localised long date for a YYYY-MM-DD string (UTC, so server and browser agree). */
export const formatDate = (lang: Lang, iso: string) =>
  new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

const PageContext = createContext<(Content & { lang: Lang; route: Route }) | null>(null)
export const PageProvider = PageContext.Provider

/** Texts, language and route of the current page. */
export function usePage() {
  const page = useContext(PageContext)
  if (!page) throw new Error('usePage needs a PageProvider')
  return page
}
