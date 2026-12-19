// Writes full static HTML for every route, the 404 page and redirect stubs for old URLs.
// Runs after `vite build` (client, dist/) and `vite build --ssr` (dist-ssr/).
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SSR_DIR = path.join(ROOT, 'dist-ssr')
const ORIGIN = 'https://ergunsu.com'

const { render, renderLegal, ROUTES, LANGS, LEGAL_TYPES, APPS_DATA } = await import(path.join(SSR_DIR, 'entry-server.js'))
const LEGAL_DIR = path.join(ROOT, 'src/content/legal')
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
assert.ok(template.includes('<div id="root"></div>'), 'index.html must contain an empty #root')

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const pages = [] // { lang, key, sources } for the sitemap

/** Fails the build if a page's title or description breaks the SEO length limits. */
function checkHead(urlPath, html) {
  const decode = (v) => v.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
  assert.ok(title && [...title].length <= 60, `${urlPath}: title missing or over 60 chars (${[...title].length}): ${title}`)
  if (!html.includes('name="robots" content="noindex"')) {
    assert.ok(description && [...description].length <= 155, `${urlPath}: description missing or over 155 chars: ${description}`)
  }
}

/** Last commit date (YYYY-MM-DD) of the files a page is built from; today if any has uncommitted changes. */
function lastModified(files) {
  const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
  if (git('status', '--porcelain', '--', ...files)) return new Date().toISOString().slice(0, 10)
  return git('log', '-1', '--format=%cs', '--', ...files) || new Date().toISOString().slice(0, 10)
}

function write(urlPath, html) {
  if (html.includes('<title>') && !html.includes('<title>Redirecting')) checkHead(urlPath, html)
  const file = urlPath.endsWith('.html') ? path.join(DIST, urlPath) : path.join(DIST, urlPath, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

function page(pathname) {
  const { html, lang, title, head } = render(pathname)
  assert.ok(html.length > 1000, `prerender of ${pathname} looks empty`)
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<div id="root"></div>', `<div id="root">${html}</div>`)
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>\n    ${head}`)
}

/** GitHub Pages has no server redirects: canonical + instant meta refresh + JS, with a visible link. */
function redirectPage(to, script = `location.replace(${JSON.stringify(to)} + location.hash)`) {
  const url = escapeHtml(ORIGIN + to)
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${url}">
<script>${script}</script>
<meta http-equiv="refresh" content="0; url=${escapeHtml(to)}">
</head>
<body>
<p>This page has moved to <a href="${escapeHtml(to)}">${url}</a>.</p>
</body>
</html>
`
}

// 1. Real pages
for (const [pathname, route] of Object.entries(ROUTES)) {
  write(pathname, page(pathname))
  pages.push({ lang: route.lang, key: route.key, sources: [`src/content/${route.lang}.json`, 'src/config/appConfig.js'] })
}
write('404.html', page('/404/'))

// 2. Legal pages: every app × type × language (translations are required, not optional)
for (const lang of LANGS) {
  for (const slug of Object.keys(APPS_DATA)) {
    for (const type of LEGAL_TYPES) {
      const src = path.join(LEGAL_DIR, lang, slug, `${type}.html`)
      // The REVIEW REQUIRED marker is for the owner, not for visitors.
      const body = fs.readFileSync(src, 'utf8').replace(/<!--\s*REVIEW REQUIRED[\s\S]*?-->\s*/, '')
      write(`/${lang}/projects/${slug}/${type}/`, renderLegal(lang, slug, type, body))
      pages.push({ lang, key: `/projects/${slug}/${type}/`, sources: [path.relative(ROOT, src)] })
    }
  }
}

// 3. Old legal URLs (may be linked from store listings)
const OLD_SLUGS = { 'bubble-level': 'bubble-level', 'pdf-converter': 'pdf-converter', planner: 'planner', 'water-tracker': 'water-sync' }
for (const [oldSlug, newSlug] of Object.entries(OLD_SLUGS)) {
  for (const type of ['privacy', 'terms']) {
    const target = `/en/projects/${newSlug}/${type}/`
    assert.ok(fs.existsSync(path.join(DIST, target, 'index.html')), `missing legal page ${target}`)
    write(`/apps/${oldSlug}/${type}/`, redirectPage(target))
  }
}

// 4. "/" → saved language (or /en/), and old /?app={slug} links → the app page (or the project index if it has none)
const appPages = Object.keys(ROUTES).filter((p) => p.startsWith('/en/projects/') && p !== '/en/projects/')
const rootScript = `var a=new URLSearchParams(location.search).get('app');var al=${JSON.stringify({ 'water-tracker': 'water-sync' })};var pages=${JSON.stringify(appPages)};var langs=${JSON.stringify(LANGS)};
if(a){a=al[a]||a;var p='/en/projects/'+a+'/';location.replace(pages.indexOf(p)>-1?p:'/en/projects/')}else{var l=null;try{l=localStorage.getItem('lang')}catch(e){}location.replace('/'+(langs.indexOf(l)>-1?l:'en')+'/'+location.hash)}`
write('/', redirectPage('/en/', rootScript))

// 5. sitemap.xml: every page with its language alternates
const urlOf = (lang, key) => `${ORIGIN}/${lang}${key}`
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages
  .map(
    ({ lang, key, sources }) => `  <url>
    <loc>${urlOf(lang, key)}</loc>
    <lastmod>${lastModified(sources)}</lastmod>
${[...LANGS.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${urlOf(l, key)}"/>`), `    <xhtml:link rel="alternate" hreflang="x-default" href="${urlOf('en', key)}"/>`].join('\n')}
  </url>`,
  )
  .join('\n')}
</urlset>
`
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap)

fs.rmSync(SSR_DIR, { recursive: true, force: true })
console.log(`prerendered ${Object.keys(ROUTES).length} pages + 404, ${LANGS.length * Object.keys(APPS_DATA).length * LEGAL_TYPES.length} legal pages, ${Object.keys(OLD_SLUGS).length * 2} legal redirects, root redirect`)
