/* eslint-disable react-refresh/only-export-components -- build-time server entry, never hot-reloaded */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { APPS_DATA } from './config/appConfig'
import { legalJsonLd, pageJsonLd } from './structuredData'
import { buildContent, fmt, formatDate, LANG_NAMES, LANGS, pageDescription, pageTitle } from './i18n'
import { alternateLinks, LEGAL_TYPES, legalKey, pathInLang, releasedApps, resolveRoute, ROUTES, SITE_ORIGIN } from './routes'
import en from './content/en.json'
import de from './content/de.json'
import tr from './content/tr.json'

const RAW = { en, de, tr }
export { ROUTES, LANGS, LEGAL_TYPES, APPS_DATA, legalKey, pathInLang }
export const contentFor = (lang) => buildContent(lang, RAW[lang])

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const OG_LOCALES = { en: 'en_US', de: 'de_DE', tr: 'tr_TR' }
const HOME_THEME_COLOR = '#0b0f14'

/** App Store numeric id from a store URL, for the iOS Smart App Banner. */
const appStoreId = (app) => app?.links.appStore?.match(/\/id(\d+)/)?.[1]

/** Every <head> tag that differs per page. ogImage is a file name under /og/. */
function headTags({ lang, key, title, description, ogImage, themeColor, app }) {
  const url = SITE_ORIGIN + pathInLang(key, lang)
  const image = `${SITE_ORIGIN}/og/${ogImage}.png`
  const e = escapeHtml
  const siteName = buildContent(lang, RAW[lang]).portfolio.name
  const storeId = appStoreId(app)
  return [
    `<meta name="description" content="${e(description)}">`,
    alternateLinks(key, lang),
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="${e(siteName)}">`,
    `<meta property="og:title" content="${e(title)}">`,
    `<meta property="og:description" content="${e(description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${image}">`,
    `<meta property="og:image:width" content="1200">`,
    `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${e(title)}">`,
    `<meta property="og:locale" content="${OG_LOCALES[lang]}">`,
    ...LANGS.filter((l) => l !== lang).map((l) => `<meta property="og:locale:alternate" content="${OG_LOCALES[l]}">`),
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${e(title)}">`,
    `<meta name="twitter:description" content="${e(description)}">`,
    `<meta name="twitter:image" content="${image}">`,
    `<meta name="theme-color" content="${themeColor}">`,
    storeId && `<meta name="apple-itunes-app" content="app-id=${storeId}">`,
  ]
    .filter(Boolean)
    .join('\n    ')
}

/** { html, lang, title, description, head } for a React page. */
export function render(pathname, updated) {
  const route = resolveRoute(pathname)
  const raw = RAW[route.lang]
  const html = renderToString(
    <StrictMode>
      <App pathname={pathname} rawContent={raw} updated={updated} />
    </StrictMode>,
  )
  const content = buildContent(route.lang, raw)
  const title = pageTitle(route, content)
  const description = pageDescription(route, content)
  const app = route.appId && content.apps[route.appId]
  const head = route.key
    ? headTags({
        lang: route.lang,
        key: route.key,
        title,
        description,
        ogImage: route.view === 'app' ? route.appId : route.view,
        themeColor: app ? app.theme.background : HOME_THEME_COLOR,
        app,
      }) +
      '\n    ' +
      pageJsonLd(route, content, {
        url: SITE_ORIGIN + pathInLang(route.key, route.lang),
        title,
        description,
        lang: route.lang,
        updated,
      })
    : `<meta name="robots" content="noindex">\n    <meta name="theme-color" content="${HOME_THEME_COLOR}">`
  return { html, lang: route.lang, title: escapeHtml(title), description, head }
}

/** Static legal page: an app's privacy/terms (slug = app id) or the site's imprint/privacy (slug = null). */
export function renderLegal(lang, slug, type, body, updated) {
  const content = buildContent(lang, RAW[lang])
  const { ui, apps, portfolio } = content
  const t = ui.legal
  const home = `/${lang}/`
  let key, title, typeTitle, back, description, other, otherTitle, crumbs, notice, owner
  if (slug) {
    const released = releasedApps.includes(slug)
    key = legalKey(slug, type)
    typeTitle = type === 'privacy' ? t.privacyTitle : t.termsTitle
    title = `${typeTitle} — ${apps[slug].name}`
    back = released ? `/${lang}/projects/${slug}/` : `/${lang}/projects/`
    description = fmt(type === 'privacy' ? ui.meta.privacyDescription : ui.meta.termsDescription, { app: apps[slug].name })
    other = type === 'privacy' ? 'terms' : 'privacy'
    otherTitle = other === 'privacy' ? t.privacyTitle : t.termsTitle
    crumbs = [
      [ui.pages.home, home],
      [ui.pages.projectsTitle, `/${lang}/projects/`],
      [apps[slug].shortName, released ? `/${lang}/projects/${slug}/` : null],
    ]
    notice = t.translationNotice
    owner = 'SH Production'
  } else {
    key = `/${type}/`
    typeTitle = type === 'imprint' ? t.imprintTitle : t.sitePrivacyTitle
    title = `${typeTitle} — ${portfolio.name}`
    back = home
    description = type === 'imprint' ? ui.meta.imprintDescription : ui.meta.sitePrivacyDescription
    other = type === 'imprint' ? 'privacy' : 'imprint'
    otherTitle = other === 'imprint' ? t.imprintTitle : t.sitePrivacyTitle
    crumbs = [[ui.pages.home, home]]
    notice = t.siteTranslationNotice
    owner = portfolio.name
  }
  const url = SITE_ORIGIN + pathInLang(key, lang)
  const switcher = LANGS.map(
    (l) =>
      `<li><a href="${pathInLang(key, l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${LANG_NAMES[l]}</a></li>`,
  ).join('')
  const noticeHtml = notice ? `<p class="legal-notice">${escapeHtml(notice)}</p>\n` : ''
  const crumbHtml = crumbs
    .map(([name, href]) => `<li>${href ? `<a href="${href}">${escapeHtml(name)}</a>` : escapeHtml(name)}</li>`)
    .join('\n      ')

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  ${headTags({ lang, key, title, description, ogImage: slug ?? 'home', themeColor: '#ffffff', app: slug && releasedApps.includes(slug) ? apps[slug] : null })}
  ${legalJsonLd({ ...content, lang }, { url, title, description, lang, updated }, [
    ...crumbs.filter(([, href]) => href).map(([name, href]) => [name, SITE_ORIGIN + href]),
    [typeTitle, url],
  ])}
  <link rel="icon" type="image/svg+xml" href="/favicon.svg">
  <link rel="icon" href="/favicon.ico" sizes="32x32">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <link rel="preload" href="/fonts/inter-latin.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/apps/legal.css">
</head>
<body>
  <header class="legal-header">
    <div class="legal-shell legal-header-inner">
      <a class="legal-back" href="${back}" aria-label="${escapeHtml(t.back)}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>
      </a>
      <details class="legal-langs">
        <summary><span class="sr-only">${escapeHtml(ui.languageLabel)}: </span>${lang.toUpperCase()}<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"></path></svg></summary>
        <ul>${switcher}</ul>
      </details>
    </div>
  </header>
  <main class="legal-shell legal-main">
    <nav class="legal-breadcrumbs" aria-label="${escapeHtml(ui.meta.breadcrumb)}"><ol>
      ${crumbHtml}
      <li aria-current="page">${escapeHtml(typeTitle)}</li>
    </ol></nav>
    <p class="legal-updated"><time datetime="${updated}">${escapeHtml(fmt(ui.meta.lastUpdated, { date: formatDate(lang, updated) }))}</time></p>
    <article class="legal-content">
${noticeHtml}${body.trim()}
    </article>
    <footer class="legal-footer">
      <a class="legal-footer-link" href="../${other}/">${escapeHtml(otherTitle)}</a>
      ${slug ? `<a class="legal-footer-link" href="/${lang}/imprint/">${escapeHtml(t.imprintTitle)}</a>` : ''}
      <p class="legal-footer-copy">© ${escapeHtml(owner)}. ${escapeHtml(ui.contact.rights)}</p>
    </footer>
  </main>
  <script>
    const langs = document.querySelector('.legal-langs')
    document.addEventListener('pointerdown', (e) => { if (!langs.contains(e.target)) langs.open = false })
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && langs.open) { langs.open = false; langs.firstElementChild.focus() } })
  </script>
</body>
</html>
`
}
