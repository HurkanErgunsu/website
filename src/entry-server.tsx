import { StrictMode } from 'react'
import { renderToStaticMarkup, renderToString } from 'react-dom/server'
import App from './App'
import { APPS, APP_IDS, isReleased } from './config/apps'
import { PERSON, SITE_ORIGIN } from './config/site'
import { CONTENT } from './content'
import { fmt, LANGS, type Lang } from './i18n'
import Legal from './pages/Legal'
import { alternateLinks, appKey, LEGAL_TYPES, legalKey, pathInLang, resolveRoute, ROUTES, supportKey, type Route } from './routes'
import { jsonLd } from './structuredData'
import { APP_THEMES, PAGE_BACKGROUND } from './theme/tokens'

// Everything the build scripts need, from one bundle.
export { APPS, APP_IDS, APP_THEMES, CONTENT, LANGS, LEGAL_TYPES, PAGE_BACKGROUND, PERSON, ROUTES, SITE_ORIGIN, appKey, isReleased, legalKey, pathInLang, supportKey }

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const OG_LOCALES: Record<Lang, string> = { en: 'en_US', tr: 'tr_TR', de: 'de_DE' }

/** Page title and description, in the page's language. */
function describe(route: Route) {
  const { apps, ui } = CONTENT[route.lang]
  const by = (title: string) => `${title} | ${PERSON.name}`
  switch (route.view) {
    case 'home':
      return { title: by(ui.meta.role).split(' | ').reverse().join(' | '), description: ui.meta.homeDescription }
    case 'app':
      return { title: by(apps[route.appId].name), description: apps[route.appId].slogan }
    case 'support':
      return { title: fmt(ui.support.title, { app: apps[route.appId].shortName }), description: fmt(ui.support.description, { app: apps[route.appId].shortName }) }
    case 'legal': {
      const { legal, meta } = ui
      if (!route.appId) {
        return route.type === 'imprint'
          ? { title: by(legal.imprintTitle), description: meta.imprintDescription }
          : { title: by(legal.sitePrivacyTitle), description: meta.sitePrivacyDescription }
      }
      const app = apps[route.appId].name
      return route.type === 'privacy'
        ? { title: `${legal.privacyTitle} | ${app}`, description: fmt(meta.privacyDescription, { app }) }
        : { title: `${legal.termsTitle} | ${app}`, description: fmt(meta.termsDescription, { app }) }
    }
    case 'notfound':
      return { title: by(ui.notFound.title), description: '' }
  }
}

function head(route: Route, title: string, description: string, updated?: string) {
  const { lang, key } = route
  const appId = 'appId' in route ? route.appId : undefined
  const ground = (route.view === 'app' || route.view === 'support') && appId ? APP_THEMES[appId].ground : null
  const themeColor = ground
    ? `<meta name="theme-color" content="${ground}">`
    : `<meta name="theme-color" content="${PAGE_BACKGROUND.light}" media="(prefers-color-scheme: light)">\n    <meta name="theme-color" content="${PAGE_BACKGROUND.dark}" media="(prefers-color-scheme: dark)">`
  if (!key) return `<meta name="robots" content="noindex">\n    ${themeColor}`

  const content = CONTENT[lang]
  const url = SITE_ORIGIN + pathInLang(key, lang)
  const image = `${SITE_ORIGIN}/og/${appId ?? 'home'}.png`
  const storeId = appId && APPS[appId].appStore.match(/\/id(\d+)/)?.[1]
  const crumbs = [
    [content.ui.home, `${SITE_ORIGIN}/${lang}/`],
    ...(appId && route.view !== 'app' ? [[content.apps[appId].shortName, SITE_ORIGIN + pathInLang(appKey(appId), lang)]] : []),
    [route.view === 'app' ? content.apps[route.appId].shortName : title, url],
  ]
  const meta = (kind: 'name' | 'property', name: string, value: string) => `<meta ${kind}="${name}" content="${escapeHtml(value)}">`
  return [
    meta('name', 'description', description),
    alternateLinks(key, lang),
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', PERSON.name),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', image),
    meta('property', 'og:image:width', '1200'),
    meta('property', 'og:image:height', '630'),
    meta('property', 'og:image:alt', title),
    meta('property', 'og:locale', OG_LOCALES[lang]),
    ...LANGS.filter((l) => l !== lang).map((l) => meta('property', 'og:locale:alternate', OG_LOCALES[l])),
    meta('name', 'twitter:card', 'summary_large_image'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    meta('name', 'twitter:image', image),
    themeColor,
    storeId && `<meta name="apple-itunes-app" content="app-id=${storeId}">`,
    jsonLd(route, content, { url, title, description, lang, updated }, crumbs),
  ]
    .filter(Boolean)
    .join('\n    ')
}

/** An interactive page: { html, lang, title, head }. */
export function render(pathname: string, updated?: string) {
  const route = resolveRoute(pathname)
  const { title, description } = describe(route)
  const html = renderToString(
    <StrictMode>
      <App route={route} content={CONTENT[route.lang]} />
    </StrictMode>,
  )
  return { html, lang: route.lang, title: escapeHtml(title), head: head(route, title, description, updated) }
}

/** A legal page as static HTML; body is the text from src/content/legal. */
export function renderLegal(route: Extract<Route, { view: 'legal' }>, body: string, updated: string) {
  const { title, description } = describe(route)
  const { legal } = CONTENT[route.lang].ui
  const heading = route.type === 'imprint' ? legal.imprintTitle : route.type === 'terms' ? legal.termsTitle : route.appId ? legal.privacyTitle : legal.sitePrivacyTitle
  const html = renderToStaticMarkup(
    <App route={route} content={CONTENT[route.lang]}>
      <Legal appId={route.appId} type={route.type} title={heading} html={body.trim()} updated={updated} />
    </App>,
  )
  return { html, lang: route.lang, title: escapeHtml(title), head: head(route, title, description, updated) }
}
