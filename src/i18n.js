import { createContext, useContext } from 'react'
import { APPS_DATA, PORTFOLIO } from './config/appConfig'

export const LANGS = ['en', 'de', 'tr']
export const DEFAULT_LANG = 'en'
export const LANG_STORAGE_KEY = 'lang'
/** Endonyms: each language named in itself, so they are the same on every page. */
export const LANG_NAMES = { en: 'English', de: 'Deutsch', tr: 'Türkçe' }

/** Replaces {key} placeholders in a content string. */
export const fmt = (str, vars) => str.replace(/\{(\w+)\}/g, (m, k) => vars[k] ?? m)

/** Localised long date for a YYYY-MM-DD string (UTC, so server and browser agree). */
export const formatDate = (lang, iso) =>
  new Intl.DateTimeFormat(lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T00:00:00Z`))

/** Merges one language's raw content JSON with the non-text config. */
export function buildContent(lang, raw) {
  const apps = Object.fromEntries(
    Object.entries(APPS_DATA).map(([id, app]) => {
      const { screenshotLabels = [], ...text } = raw.apps[id]
      return [
        id,
        { ...app, ...text, screenshots: app.screenshots.map((s, i) => ({ ...s, label: screenshotLabels[i] })) },
      ]
    }),
  )
  return { lang, ui: raw.ui, nav: raw.nav, portfolio: { ...PORTFOLIO, ...raw.portfolio }, apps }
}

/** Page title for a route, in its language. */
export function pageTitle(route, content) {
  const { portfolio, ui, apps } = content
  if (route.view === 'app') return `${apps[route.appId].name} — ${portfolio.name}`
  if (route.view === 'projects') return `${ui.pages.projectsTitle} — ${portfolio.name}`
  if (route.view === 'notfound') return `${ui.pages.notFoundTitle} — ${portfolio.name}`
  return `${portfolio.name} — ${ui.header.role}`
}

/** Meta description for a route, in its language. */
export function pageDescription(route, content) {
  const { ui, apps } = content
  if (route.view === 'app') return apps[route.appId].slogan
  if (route.view === 'projects') return ui.meta.projectsDescription
  return ui.meta.homeDescription
}

const ContentContext = createContext(null)
export const ContentProvider = ContentContext.Provider

/** { lang, ui, nav, portfolio, apps, pathname } for the current page. */
export function useContent() {
  return useContext(ContentContext)
}
