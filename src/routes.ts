import { APP_IDS } from './config/apps'
import { SITE_ORIGIN } from './config/site'
import { DEFAULT_LANG, LANGS, type AppId, type Lang } from './i18n'

export const LEGAL_TYPES = ['privacy', 'terms'] as const
export type LegalType = (typeof LEGAL_TYPES)[number] | 'imprint'

/** key is the page address without its language, e.g. "/apps/planner/"; null for the 404 page. */
export type Route = { lang: Lang; key: string | null } & (
  | { view: 'home' | 'notfound' }
  | { view: 'app' | 'support'; appId: AppId }
  | { view: 'legal'; appId?: AppId; type: LegalType }
)

export const appKey = (id: AppId) => `/apps/${id}/`
/** The store listings and the apps link to these addresses: never change them. */
export const legalKey = (id: AppId, type: LegalType) => `/apps/${id}/${type}/`
export const supportKey = (id: AppId) => `/apps/${id}/support/`

/** Address of a page in a language. English app pages have no prefix: /apps/planner/, /tr/apps/planner/. */
export const pathInLang = (key: string | null, lang: Lang) =>
  lang === DEFAULT_LANG && key?.startsWith('/apps/') ? key : `/${lang}${key ?? '/'}`

/** Every interactive (hydrated) page. Legal pages are plain HTML, see entry-server.tsx. */
export const ROUTES: Record<string, Route> = Object.fromEntries(
  LANGS.flatMap((lang): Route[] => [
    { lang, key: '/', view: 'home' },
    ...APP_IDS.map((appId): Route => ({ lang, key: appKey(appId), view: 'app', appId })),
    ...APP_IDS.map((appId): Route => ({ lang, key: supportKey(appId), view: 'support', appId })),
  ]).map((route) => [pathInLang(route.key, route.lang), route]),
)

export function resolveRoute(pathname: string): Route {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return ROUTES[path] ?? { lang: DEFAULT_LANG, key: null, view: 'notfound' }
}

/** <link> tags for a page: canonical, language alternates and x-default. */
export function alternateLinks(key: string, lang: Lang) {
  const url = (l: Lang) => SITE_ORIGIN + pathInLang(key, l)
  return [
    `<link rel="canonical" href="${url(lang)}">`,
    ...LANGS.map((l) => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${url(DEFAULT_LANG)}">`,
  ].join('\n    ')
}
