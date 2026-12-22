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

const { render, renderLegal, contentFor, ROUTES, LANGS, LEGAL_TYPES, APPS_DATA, legalKey, pathInLang } = await import(path.join(SSR_DIR, 'entry-server.js'))
const LEGAL_DIR = path.join(ROOT, 'src/content/legal')
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
assert.ok(template.includes('<div id="root"></div>'), 'index.html must contain an empty #root')

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const pages = [] // { lang, key, sources } for the sitemap

/** Fails the build if a page's title or description breaks the SEO length limits. */
function checkHead(urlPath, html) {
  const decode = (v) => v.replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
  assert.ok(title && [...title].length <= 60, `${urlPath}: title missing or over 60 chars (${[...title].length}): ${title}`)
  // Structured data must parse and only describe what is visible on the page.
  const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    const graph = JSON.parse(json)['@graph']
    for (const node of graph) {
      const texts = node['@type'] === 'FAQPage' ? node.mainEntity.flatMap((q) => [q.name, q.acceptedAnswer.text]) : node['@type'] === 'MobileApplication' ? [node.description] : []
      for (const t of texts) assert.ok(visible.includes(t), `${urlPath}: JSON-LD text not visible on page: ${t.slice(0, 60)}`)
    }
  }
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

// The client awaits its language chunk before hydrating; preload it so it doesn't wait for the main script.
const langChunk = Object.fromEntries(
  fs.readdirSync(path.join(DIST, 'assets')).filter((f) => /^(en|de|tr)-[\w-]+\.js$/.test(f)).map((f) => [f.split('-')[0], `/assets/${f}`]),
)

function page(pathname, updated) {
  const { html, lang, title, head } = render(pathname, updated)
  assert.ok(langChunk[lang], `no JS chunk found for language ${lang}`)
  assert.ok(html.length > 1000, `prerender of ${pathname} looks empty`)
  return template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<div id="root"></div>', `<div id="root"${updated ? ` data-updated="${updated}"` : ''}>${html}</div>`)
    .replace(/<title>.*?<\/title>/, `<title>${title}</title>\n    ${head}\n    <link rel="modulepreload" crossorigin href="${langChunk[lang]}">`)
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

// 0. Every configured image must have its generated variants (a missing source would ship broken <img>s)
for (const app of Object.values(APPS_DATA)) {
  for (const base of [app.logo, ...app.screenshots.map((s) => s.src)].filter(Boolean)) {
    const file = `${base}-${base.includes('/icons/') ? 192 : 480}.webp`
    assert.ok(fs.existsSync(path.join(DIST, file)), `missing image ${file}: add its source to src/images/`)
  }
}

// 1. Real pages
for (const [pathname, route] of Object.entries(ROUTES)) {
  const sources = [`src/content/${route.lang}.json`, 'src/config/appConfig.js']
  write(pathname, page(pathname, lastModified(sources)))
  pages.push({ lang: route.lang, key: route.key, sources })
}
write('404.html', page('/404/'))

// 2. Legal pages: every app × type × language (translations are required, not optional)
for (const lang of LANGS) {
  for (const slug of Object.keys(APPS_DATA)) {
    for (const type of LEGAL_TYPES) {
      const src = path.join(LEGAL_DIR, lang, slug, `${type}.html`)
      // The REVIEW REQUIRED marker is for the owner, not for visitors.
      const body = fs.readFileSync(src, 'utf8').replace(/<!--\s*REVIEW REQUIRED[\s\S]*?-->\s*/, '')
      const key = legalKey(slug, type)
      write(pathInLang(key, lang), renderLegal(lang, slug, type, body, lastModified([path.relative(ROOT, src)])))
      pages.push({ lang, key, sources: [path.relative(ROOT, src)] })
    }
  }
}

// 2b. Site-wide Impressum and privacy policy (German is the binding original)
const SITE_LEGAL_TYPES = ['imprint', 'privacy']
const ownerTodos = new Set()
for (const lang of LANGS) {
  for (const type of SITE_LEGAL_TYPES) {
    const src = path.relative(ROOT, path.join(LEGAL_DIR, lang, 'site', `${type}.html`))
    const body = fs.readFileSync(path.join(ROOT, src), 'utf8').replace(/<!--\s*REVIEW REQUIRED[\s\S]*?-->\s*/, '')
    if (body.includes('TODO(owner)')) ownerTodos.add(src)
    write(`/${lang}/${type}/`, renderLegal(lang, null, type, body, lastModified([src])))
    pages.push({ lang, key: `/${type}/`, sources: [src] })
  }
}

// The store listings and the apps link to these; they must stay real pages.
for (const slug of ['glp1-tracker', 'water-tracker', 'planner', 'pdf-converter', 'bubble-level']) {
  for (const type of LEGAL_TYPES) assert.ok(fs.existsSync(path.join(DIST, 'apps', slug, type, 'index.html')), `missing /apps/${slug}/${type}/`)
}

// 3. The legal pages were at /{lang}/projects/{id}/{type}/ for a short time
for (const lang of LANGS) {
  for (const slug of Object.keys(APPS_DATA)) {
    for (const type of LEGAL_TYPES) write(`/${lang}/projects/${slug}/${type}/`, redirectPage(pathInLang(legalKey(slug, type), lang)))
  }
}

// 4. "/" → saved language (or /en/), and old /?app={slug} links → the app page (or the project index if it has none)
const appPages = Object.keys(ROUTES).filter((p) => p.startsWith('/en/projects/') && p !== '/en/projects/')
const rootScript = `var a=new URLSearchParams(location.search).get('app');var al=${JSON.stringify({ 'water-tracker': 'water-sync' })};var pages=${JSON.stringify(appPages)};var langs=${JSON.stringify(LANGS)};
if(a){a=al[a]||a;var p='/en/projects/'+a+'/';location.replace(pages.indexOf(p)>-1?p:'/en/projects/')}else{var l=null;try{l=localStorage.getItem('lang')}catch(e){}location.replace('/'+(langs.indexOf(l)>-1?l:'en')+'/'+location.hash)}`
write('/', redirectPage('/en/', rootScript))

// 5. sitemap.xml: every page with its language alternates
const urlOf = (lang, key) => ORIGIN + pathInLang(key, lang)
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

// 6. llms.txt (llmstxt.org) and llms-full.txt, from the same content files as the pages
const en = contentFor('en')
const released = Object.keys(ROUTES).filter((p) => /^\/en\/projects\/[^/]+\/$/.test(p)).map((p) => p.split('/')[3])
const LANG_LABELS = { en: 'English', de: 'Deutsch (German)', tr: 'Türkçe (Turkish)' }
const llms = [
  `# ${en.portfolio.name}`,
  '',
  `> ${en.portfolio.bio}`,
  '',
  `The site is available in English, German and Turkish; every page exists under /en/, /de/ and /tr/ (English app legal pages: /apps/). Contact: ${en.portfolio.email}.`,
  '',
  ...LANGS.flatMap((lang) => {
    const c = contentFor(lang)
    return [
      `## ${LANG_LABELS[lang]}`,
      '',
      `- [${c.ui.pages.home} / CV](${urlOf(lang, '/')}): ${c.ui.meta.homeDescription}`,
      `- [${c.ui.pages.projectsTitle}](${urlOf(lang, '/projects/')}): ${c.ui.meta.projectsDescription}`,
      ...released.map((id) => `- [${c.apps[id].name}](${urlOf(lang, `/projects/${id}/`)}): ${c.apps[id].slogan}`),
      '',
    ]
  }),
  '## Optional',
  '',
  `- [Full text of the English site](${ORIGIN}/llms-full.txt): CV, every app page and FAQ as plain text`,
  `- [${en.ui.legal.imprintTitle}](${urlOf('de', '/imprint/')}): provider and contact details (German original)`,
  `- [${en.ui.legal.sitePrivacyTitle}](${urlOf('de', '/privacy/')}): how this website handles personal data (German original)`,
  ...Object.keys(APPS_DATA).flatMap((id) =>
    LEGAL_TYPES.map((type) => `- [${en.apps[id].name} — ${type === 'privacy' ? en.ui.legal.privacyTitle : en.ui.legal.termsTitle}](${urlOf('en', legalKey(id, type))})`),
  ),
  '',
].join('\n')
fs.writeFileSync(path.join(DIST, 'llms.txt'), llms)

const p = en.portfolio
const llmsFull = [
  `# ${p.name}`,
  '',
  p.bio,
  '',
  p.tagline,
  '',
  `Location: ${p.location}. Email: ${p.email}. GitHub: ${p.links.github}. LinkedIn: ${p.links.linkedin}.`,
  `Page: ${urlOf('en', '/')}`,
  '',
  `## ${en.ui.sections.experience}`,
  '',
  ...p.experience.flatMap((x) => [`### ${x.role} — ${x.company} (${x.period}, ${x.city}, ${x.country}, ${x.employmentType})`, '', x.description, ...x.details.map((d) => `- ${d}`), '']),
  `## ${en.ui.sections.education}`,
  '',
  ...[...p.education, ...p.furtherEducation].flatMap((x) => [`### ${x.title} — ${x.place} (${x.period})`, '', x.detail, '']),
  `## ${en.ui.sections.skills}`,
  '',
  ...p.skills.groups.map((g) => `- ${g.title}: ${g.items.join(', ')}`),
  `- Languages: ${p.skills.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
  '',
  ...Object.entries(en.apps).flatMap(([id, a]) => [
    `## ${a.name}${released.includes(id) ? '' : ` (${en.ui.sections.comingSoon})`}`,
    '',
    a.whatIs,
    '',
    ...(released.includes(id) ? [`Page: ${urlOf('en', `/projects/${id}/`)}`] : []),
    ...[a.stores.ios && a.links.appStore && `App Store: ${a.links.appStore}`, a.stores.android && a.links.playStore && `Google Play: ${a.links.playStore}`].filter(Boolean),
    `Privacy policy: ${urlOf('en', legalKey(id, 'privacy'))}`,
    '',
    '### Features',
    '',
    ...a.tldrCards.map((c) => `- ${c.title}: ${c.description}`),
    '',
    '### FAQ',
    '',
    ...a.faq.flatMap((f) => [`Q: ${f.question}`, `A: ${f.answer}`, '']),
  ]),
].join('\n')
fs.writeFileSync(path.join(DIST, 'llms-full.txt'), llmsFull)

fs.rmSync(SSR_DIR, { recursive: true, force: true })
if (ownerTodos.size) console.warn(`⚠ owner TODOs still visible in:\n  ${[...ownerTodos].join('\n  ')}`)
console.log(`prerendered ${Object.keys(ROUTES).length} pages + 404, ${LANGS.length * SITE_LEGAL_TYPES.length} site legal pages, ${LANGS.length * Object.keys(APPS_DATA).length * LEGAL_TYPES.length} legal pages, as many legal redirects, root redirect`)
