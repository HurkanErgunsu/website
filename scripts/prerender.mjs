// Writes full static HTML for every route, the 404 page and redirect stubs for old URLs.
// Runs after `vite build` (client, dist/) and `vite build --ssr` (dist-ssr/).
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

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

function write(urlPath, html) {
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
for (const pathname of Object.keys(ROUTES)) write(pathname, page(pathname))
write('404.html', page('/404/'))

// 2. Legal pages: every app × type × language (translations are required, not optional)
for (const lang of LANGS) {
  for (const slug of Object.keys(APPS_DATA)) {
    for (const type of LEGAL_TYPES) {
      const src = path.join(LEGAL_DIR, lang, slug, `${type}.html`)
      // The REVIEW REQUIRED marker is for the owner, not for visitors.
      const body = fs.readFileSync(src, 'utf8').replace(/<!--\s*REVIEW REQUIRED[\s\S]*?-->\s*/, '')
      write(`/${lang}/projects/${slug}/${type}/`, renderLegal(lang, slug, type, body))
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

fs.rmSync(SSR_DIR, { recursive: true, force: true })
console.log(`prerendered ${Object.keys(ROUTES).length} pages + 404, ${LANGS.length * Object.keys(APPS_DATA).length * LEGAL_TYPES.length} legal pages, ${Object.keys(OLD_SLUGS).length * 2} legal redirects, root redirect`)
