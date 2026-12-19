/* eslint-disable react-refresh/only-export-components -- build-time server entry, never hot-reloaded */
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.jsx'
import { APPS_DATA } from './config/appConfig'
import { buildContent, LANG_NAMES, LANGS, pageTitle } from './i18n'
import { alternateLinks, LEGAL_TYPES, pathInLang, releasedApps, resolveRoute, ROUTES } from './routes'
import en from './content/en.json'
import de from './content/de.json'
import tr from './content/tr.json'

const RAW = { en, de, tr }
export { ROUTES, LANGS, LEGAL_TYPES, APPS_DATA }

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** { html, lang, title, head } for a React page. */
export function render(pathname) {
  const route = resolveRoute(pathname)
  const raw = RAW[route.lang]
  const html = renderToString(
    <StrictMode>
      <App pathname={pathname} rawContent={raw} />
    </StrictMode>,
  )
  const title = pageTitle(route, buildContent(route.lang, raw))
  const head = route.key ? alternateLinks(route.key, route.lang) : '<meta name="robots" content="noindex">'
  return { html, lang: route.lang, title: escapeHtml(title), head }
}

/** Full static HTML for a legal page; body is the translated article HTML. */
export function renderLegal(lang, slug, type, body) {
  const { ui, apps } = buildContent(lang, RAW[lang])
  const t = ui.legal
  const key = `/projects/${slug}/${type}/`
  const title = `${type === 'privacy' ? t.privacyTitle : t.termsTitle} — ${apps[slug].name}`
  const back = releasedApps.includes(slug) ? `/${lang}/projects/${slug}/` : `/${lang}/projects/`
  const other = type === 'privacy' ? 'terms' : 'privacy'
  const otherTitle = other === 'privacy' ? t.privacyTitle : t.termsTitle
  const switcher = LANGS.map(
    (l) =>
      `<a class="legal-lang" href="${pathInLang(key, l)}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="page"' : ''}>${l.toUpperCase()}<span class="sr-only"> ${LANG_NAMES[l]}</span></a>`,
  ).join('')
  const notice = t.translationNotice ? `<p class="legal-notice">${escapeHtml(t.translationNotice)}</p>\n` : ''

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  ${alternateLinks(key, lang)}
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/apps/legal.css">
</head>
<body>
  <header class="legal-header">
    <div class="legal-shell legal-header-inner">
      <a class="legal-back" href="${back}" aria-label="${escapeHtml(t.back)}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"></path><path d="M12 19l-7-7 7-7"></path></svg>
      </a>
      <nav class="legal-langs" aria-label="${escapeHtml(ui.languageLabel)}">${switcher}</nav>
    </div>
  </header>
  <main class="legal-shell legal-main">
    <article class="legal-content">
${notice}${body.trim()}
    </article>
    <footer class="legal-footer">
      <a class="legal-footer-link" href="../${other}/">${escapeHtml(otherTitle)}</a>
      <p class="legal-footer-copy">© SH Production. ${escapeHtml(ui.contact.rights)}</p>
    </footer>
  </main>
</body>
</html>
`
}
