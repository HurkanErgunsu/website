// Writes full static HTML for every route, the 404 page and redirect stubs for old URLs.
// Runs after `vite build` (client, dist/) and `vite build --ssr` (dist-ssr/).
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SSR_DIR = path.join(ROOT, 'dist-ssr')
const ORIGIN = 'https://ergunsu.com'

const { render, ROUTES, NOT_FOUND } = await import(path.join(SSR_DIR, 'entry-server.js'))
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
assert.ok(template.includes('<div id="root"></div>'), 'index.html must contain an empty #root')

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function write(urlPath, html) {
  const file = urlPath.endsWith('.html') ? path.join(DIST, urlPath) : path.join(DIST, urlPath, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

function page(pathname, title) {
  const body = render(pathname)
  assert.ok(body.length > 1000, `prerender of ${pathname} looks empty`)
  return template
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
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
for (const [pathname, route] of Object.entries(ROUTES)) write(pathname, page(pathname, route.title))
write('404.html', page('/404/', NOT_FOUND.title))

// 2. Old legal URLs (may be linked from store listings)
const OLD_SLUGS = { 'bubble-level': 'bubble-level', 'pdf-converter': 'pdf-converter', planner: 'planner', 'water-tracker': 'water-sync' }
for (const [oldSlug, newSlug] of Object.entries(OLD_SLUGS)) {
  for (const type of ['privacy', 'terms']) {
    const target = `/en/projects/${newSlug}/${type}/`
    assert.ok(fs.existsSync(path.join(DIST, target, 'index.html')), `missing legal page ${target}`)
    write(`/apps/${oldSlug}/${type}/`, redirectPage(target))
  }
}

// 3. "/" → /en/, and old /?app={slug} links → the app page (or the project index if it has none)
const appPages = Object.keys(ROUTES).filter((p) => p.startsWith('/en/projects/') && p !== '/en/projects/')
const rootScript = `var a=new URLSearchParams(location.search).get('app');var al=${JSON.stringify({ 'water-tracker': 'water-sync' })};var pages=${JSON.stringify(appPages)};
if(a){a=al[a]||a;var p='/en/projects/'+a+'/';location.replace(pages.indexOf(p)>-1?p:'/en/projects/')}else{location.replace('/en/'+location.hash)}`
write('/', redirectPage('/en/', rootScript))

fs.rmSync(SSR_DIR, { recursive: true, force: true })
console.log(`prerendered ${Object.keys(ROUTES).length} pages + 404, ${Object.keys(OLD_SLUGS).length * 2} legal redirects, root redirect`)
