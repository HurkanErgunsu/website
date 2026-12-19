import { APPS_DATA } from './config/appConfig'
import { DEFAULT_LANG, LANGS } from './i18n'

export const releasedApps = Object.keys(APPS_DATA).filter((id) => APPS_DATA[id].status !== 'coming-soon')
export const LEGAL_TYPES = ['privacy', 'terms']

/** Language-neutral page keys; a page's URL is /{lang}{key}. */
export const PAGE_KEYS = ['/', '/projects/', ...releasedApps.map((id) => `/projects/${id}/`)]

function viewFor(key) {
  if (key === '/') return { view: 'home' }
  if (key === '/projects/') return { view: 'projects' }
  return { view: 'app', appId: key.split('/')[2] }
}

/** Every prerendered React page: path → { lang, key, view, appId? }. */
export const ROUTES = Object.fromEntries(
  LANGS.flatMap((lang) => PAGE_KEYS.map((key) => [`/${lang}${key}`, { lang, key, ...viewFor(key) }])),
)

export const NOT_FOUND = { lang: DEFAULT_LANG, key: null, view: 'notfound' }

export function resolveRoute(pathname) {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return ROUTES[path] ?? NOT_FOUND
}

/** URL of the same page in another language (falls back to that language's home). */
export function pathInLang(key, lang) {
  return `/${lang}${key ?? '/'}`
}

export const SITE_ORIGIN = 'https://ergunsu.com'

/** <link> tags for a language-neutral page key: self-canonical + hreflang alternates + x-default. */
export function alternateLinks(key, lang) {
  const url = (l) => `${SITE_ORIGIN}${pathInLang(key, l)}`
  return [
    `<link rel="canonical" href="${url(lang)}">`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${url(DEFAULT_LANG)}">`,
  ].join('\n    ')
}
