import { APPS_DATA, PORTFOLIO } from './config/appConfig'

export const LANG = 'en'

const releasedApps = Object.keys(APPS_DATA).filter((id) => APPS_DATA[id].status !== 'coming-soon')

/** Every prerendered page: path → { view, appId?, title }. */
export const ROUTES = {
  [`/${LANG}/`]: { view: 'home', title: PORTFOLIO.name },
  [`/${LANG}/projects/`]: { view: 'projects', title: `Projects — ${PORTFOLIO.name}` },
  ...Object.fromEntries(
    releasedApps.map((id) => [`/${LANG}/projects/${id}/`, { view: 'app', appId: id, title: APPS_DATA[id].name }]),
  ),
}

export const NOT_FOUND = { view: 'notfound', title: `Page not found — ${PORTFOLIO.name}` }

export function resolveRoute(pathname) {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  return ROUTES[path] ?? NOT_FOUND
}
