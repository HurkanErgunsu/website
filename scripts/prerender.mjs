// Writes full static HTML for every route, the 404 page and redirect stubs for old URLs, then checks the result.
// Runs after `vite build` (client, dist/) and `vite build --ssr` (dist-ssr/).
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SSR_DIR = path.join(ROOT, 'dist-ssr')
const LEGAL_DIR = 'src/content/legal'

const { render, renderLegal, CONTENT, ROUTES, LANGS, LEGAL_TYPES, APPS, APP_IDS, APP_THEMES, PAGE_BACKGROUND, PERSON, SITE_ORIGIN, appKey, isReleased, legalKey, pathInLang, supportKey } =
  await import(path.join(SSR_DIR, 'entry-server.js'))
const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8')
assert.ok(template.includes('<div id="root"></div>'), 'index.html must contain an empty #root')

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const decode = (s) => s.replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

const pages = [] // { lang, key, updated } for the sitemap

/** Fails the build if a page's title, description or structured data breaks the rules. */
function checkPage(urlPath, html) {
  const title = decode(html.match(/<title>(.*?)<\/title>/)?.[1] ?? '')
  assert.ok(title && [...title].length <= 65, `${urlPath}: title missing or over 65 chars (${[...title].length}): ${title}`)
  if (!html.includes('name="robots" content="noindex"')) {
    const description = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '')
    assert.ok(description && [...description].length <= 160, `${urlPath}: description missing or over 160 chars (${[...description].length}): ${description}`)
  }
  assert.equal(html.match(/<h1[ >]/g)?.length ?? 0, html.includes('class="legal"') && !html.includes('<h1') ? 0 : 1, `${urlPath}: needs exactly one h1`)
  const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ')
  assert.ok(!/\{\w+\}/.test(visible), `${urlPath}: unfilled placeholder ${visible.match(/\{\w+\}/)}`)
  // Structured data must parse and only describe what is visible on the page.
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    for (const node of JSON.parse(json)['@graph']) {
      const texts = node['@type'] === 'FAQPage' ? node.mainEntity.flatMap((q) => [q.name, q.acceptedAnswer.text]) : node['@type'] === 'MobileApplication' ? [node.description] : []
      for (const t of texts) assert.ok(visible.includes(t), `${urlPath}: JSON-LD text not visible on page: ${t.slice(0, 60)}`)
    }
  }
}

/** Last commit date (YYYY-MM-DD) of the files a page is built from; today if any has uncommitted changes. */
const dates = new Map()
function lastModified(files) {
  const id = files.join()
  if (!dates.has(id)) {
    const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
    const today = new Date().toISOString().slice(0, 10)
    dates.set(id, git('status', '--porcelain', '--', ...files) ? today : git('log', '-1', '--format=%cs', '--', ...files) || today)
  }
  return dates.get(id)
}

const fileFor = (urlPath) => (urlPath.endsWith('.html') ? path.join(DIST, urlPath) : path.join(DIST, urlPath, 'index.html'))
function write(urlPath, html) {
  const file = fileFor(urlPath)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, html)
}

// The client awaits its language chunk before hydrating; preload it so it doesn't wait for the main script.
const langChunk = Object.fromEntries(
  fs.readdirSync(path.join(DIST, 'assets')).flatMap((f) => LANGS.filter((l) => new RegExp(`^${l}-[\\w-]+\\.js$`).test(f)).map((l) => [l, `/assets/${f}`])),
)

/** interactive: hydrate it in the browser. Legal pages ship no app script. */
function page(urlPath, { html, lang, title, head }, interactive) {
  assert.ok(langChunk[lang], `no JS chunk found for language ${lang}`)
  let out = template
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`)
    .replace(/<title>.*?<\/title>/, () => `<title>${title}</title>\n    ${head}`)
  if (interactive) out = out.replace('</head>', `  <link rel="modulepreload" crossorigin href="${langChunk[lang]}">\n  </head>`)
  else out = out.replace(/\s*<script type="module"[^>]*><\/script>/, '').replace(/\s*<link rel="modulepreload"[^>]*>/g, '')
  checkPage(urlPath, out)
  write(urlPath, out)
}

/** GitHub Pages has no server redirects: canonical + instant meta refresh + JS, with a visible link. */
function redirect(from, to, script = `location.replace(${JSON.stringify(to)} + location.hash)`) {
  write(
    from,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Redirecting…</title>
<link rel="canonical" href="${escapeHtml(SITE_ORIGIN + to)}">
<script>${script}</script>
<meta http-equiv="refresh" content="0; url=${escapeHtml(to)}">
</head>
<body>
<p>This page has moved to <a href="${escapeHtml(to)}">${escapeHtml(SITE_ORIGIN + to)}</a>.</p>
</body>
</html>
`,
  )
}

// 0. Checks on the sources: translations have the same shape, app colours have enough contrast
const shape = (x) => (Array.isArray(x) ? x.map(shape) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, shape(v)])) : 0)
for (const lang of LANGS) assert.deepEqual(shape(CONTENT[lang]), shape(CONTENT.en), `${lang}.json does not have the same structure as en.json`)

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
const css = fs.readFileSync(path.join(ROOT, 'src/theme/tokens.css'), 'utf8')
const [surfaceLight, surfaceDark] = [...css.matchAll(/--surface: (#\w{6})/g)].map((m) => m[1])
for (const [id, t] of Object.entries(APP_THEMES)) {
  for (const [name, a, b] of [['ink on ground', t.ink, t.ground], ['accent', t.accent, PAGE_BACKGROUND.light], ['accent on surface', t.accent, surfaceLight], ['dark accent', t.accentDark, PAGE_BACKGROUND.dark], ['dark accent on surface', t.accentDark, surfaceDark]]) {
    assert.ok(contrast(a, b) >= 4.5, `${id}: ${name} has contrast ${contrast(a, b).toFixed(2)}, needs 4.5`)
  }
}

// 1. Interactive pages
for (const [pathname, route] of Object.entries(ROUTES)) {
  const updated = lastModified([`src/content/${route.lang}.json`, 'src/config'])
  page(pathname, render(pathname, updated), true)
  pages.push({ lang: route.lang, key: route.key, updated })
}
page('404.html', render('/404/'), true)

// 2. Legal pages: privacy and terms per app, imprint and privacy policy of the site
const ownerTodos = []
for (const lang of LANGS) {
  const legal = (folder, type, key, appId) => {
    const src = `${LEGAL_DIR}/${lang}/${folder}/${type}.html`
    // The REVIEW REQUIRED marker is for the owner, not for visitors.
    const body = fs.readFileSync(path.join(ROOT, src), 'utf8').replace(/<!--\s*REVIEW REQUIRED[\s\S]*?-->\s*/, '')
    if (body.includes('TODO(owner)')) ownerTodos.push(src)
    const updated = lastModified([src])
    page(pathInLang(key, lang), renderLegal({ lang, key, view: 'legal', type, appId }, toHeadings(body), updated), false)
    pages.push({ lang, key, updated })
  }
  for (const id of APP_IDS) for (const type of LEGAL_TYPES) legal(id, type, legalKey(id, type), id)
  for (const type of ['imprint', 'privacy']) legal('site', type, `/${type}/`)
}
/** The app texts mark their headings with <strong>; screen readers need real ones. */
function toHeadings(body) {
  let n = 0
  return body.replace(/^<strong>(.*?)<\/strong>/gm, (_, text) => (n++ ? `<h2>${text}</h2>` : `<h1>${text}</h1>`))
}

// 3. Addresses that existed before the redesign
const OLD_IDS = { 'glp1-tracker': 'pandi', 'water-tracker': 'water-sync' }
for (const lang of LANGS) {
  redirect(`/${lang}/projects/`, `/${lang}/#apps`)
  for (const id of APP_IDS) {
    const old = `/${lang}/projects/${OLD_IDS[id] ?? id}/`
    redirect(old, pathInLang(appKey(id), lang))
    for (const type of LEGAL_TYPES) redirect(`${old}${type}/`, pathInLang(legalKey(id, type), lang))
  }
}
redirect('/apps/', '/en/#apps')
// English app pages have no /en prefix; send people who type it to the real page
for (const id of APP_IDS) for (const key of [appKey(id), supportKey(id), ...LEGAL_TYPES.map((t) => legalKey(id, t))]) redirect(`/en${key}`, key)

// 4. "/" → saved language (or /en/), and old /?app={slug} links → the app page
redirect(
  '/',
  '/en/',
  `var a=new URLSearchParams(location.search).get('app');a=${JSON.stringify({ pandi: 'glp1-tracker', 'water-sync': 'water-tracker' })}[a]||a;
if(a){location.replace(${JSON.stringify(APP_IDS)}.indexOf(a)>-1?'/apps/'+a+'/':'/en/#apps')}else{var l=null;try{l=localStorage.getItem('lang')}catch(e){}location.replace('/'+(${JSON.stringify(LANGS)}.indexOf(l)>-1?l:'en')+'/'+location.hash)}`,
)

// 5. sitemap.xml: every page with its language alternates
const urlOf = (lang, key) => SITE_ORIGIN + pathInLang(key, lang)
fs.writeFileSync(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages
  .map(
    ({ lang, key, updated }) => `  <url>
    <loc>${urlOf(lang, key)}</loc>
    <lastmod>${updated}</lastmod>
${[...LANGS.map((l) => [l, l]), ['x-default', 'en']].map(([hreflang, l]) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${urlOf(l, key)}"/>`).join('\n')}
  </url>`,
  )
  .join('\n')}
</urlset>
`,
)

// 6. llms.txt (llmstxt.org) and llms-full.txt, from the same content files as the pages
const { ui, portfolio: p, apps } = CONTENT.en
const LANG_LABELS = { en: 'English', de: 'Deutsch (German)', tr: 'Türkçe (Turkish)' }
fs.writeFileSync(
  path.join(DIST, 'llms.txt'),
  [
    `# ${PERSON.name}`,
    '',
    `> ${p.bio}`,
    '',
    `The site is available in English, German and Turkish. App pages are at /apps/{app}/ in English and under /de/apps/ and /tr/apps/ otherwise. Contact: ${PERSON.email}.`,
    '',
    ...LANGS.flatMap((lang) => {
      const c = CONTENT[lang]
      return [
        `## ${LANG_LABELS[lang]}`,
        '',
        `- [${c.ui.home}](${urlOf(lang, '/')}): ${c.ui.meta.homeDescription}`,
        ...APP_IDS.map((id) => `- [${c.apps[id].name}](${urlOf(lang, appKey(id))}): ${c.apps[id].slogan}${isReleased(id) ? '' : ` (${c.ui.apps.soon})`}`),
        '',
      ]
    }),
    '## Optional',
    '',
    `- [Full text of the English site](${SITE_ORIGIN}/llms-full.txt): CV, every app page and FAQ as plain text`,
    `- [${ui.legal.imprintTitle}](${urlOf('de', '/imprint/')}): provider and contact details (German original)`,
    `- [${ui.legal.sitePrivacyTitle}](${urlOf('de', '/privacy/')}): how this website handles personal data (German original)`,
    ...APP_IDS.flatMap((id) => [
      `- [${apps[id].name}: ${ui.app.support}](${urlOf('en', supportKey(id))})`,
      `- [${apps[id].name}: ${ui.legal.privacyTitle}](${urlOf('en', legalKey(id, 'privacy'))})`,
      `- [${apps[id].name}: ${ui.legal.termsTitle}](${urlOf('en', legalKey(id, 'terms'))})`,
    ]),
    '',
  ].join('\n'),
)
fs.writeFileSync(
  path.join(DIST, 'llms-full.txt'),
  [
    `# ${PERSON.name}`,
    '',
    p.bio,
    '',
    `Location: ${p.location}. Email: ${PERSON.email}. GitHub: ${PERSON.links.github}. LinkedIn: ${PERSON.links.linkedin}. X: ${PERSON.links.x}.`,
    '',
    `## ${ui.cv.experience}`,
    '',
    ...p.experience.flatMap((x) => [`### ${x.role}, ${x.company} (${x.period}, ${x.city}, ${x.country}, ${x.employmentType})`, '', x.description, ...x.details.map((d) => `- ${d}`), '']),
    `## ${ui.cv.education}`,
    '',
    ...[...p.education, ...p.furtherEducation].flatMap((x) => [`### ${x.title}, ${x.place} (${x.period})`, '', x.detail, '']),
    `## ${ui.cv.skills}`,
    '',
    ...p.skills.groups.map((g) => `- ${g.title}: ${g.items.join(', ')}`),
    `- ${ui.cv.languages}: ${p.skills.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    '',
    ...APP_IDS.flatMap((id) => {
      const a = apps[id]
      return [
        `## ${a.name}${isReleased(id) ? '' : ` (${ui.apps.soon})`}`,
        '',
        a.whatIs,
        '',
        `Page: ${urlOf('en', appKey(id))}`,
        ...[APPS[id].appStore && `App Store: ${APPS[id].appStore}`, APPS[id].playStore && `Google Play: ${APPS[id].playStore}`].filter(Boolean),
        '',
        '### Features',
        '',
        ...a.features.map((f) => `- ${f.title}: ${f.text}`),
        '',
        `### ${ui.app.faq}`,
        '',
        ...a.faq.flatMap((f) => [`Q: ${f.question}`, `A: ${f.answer}`, '']),
      ]
    }),
  ].join('\n'),
)

// 7. Every internal link and image on every page must exist (this also covers the store-listed legal addresses)
const broken = new Set()
let checked = 0
for (const { lang, key } of [...pages, { lang: 'en', key: null }]) {
  const urlPath = key ? pathInLang(key, lang) : '404.html'
  const html = fs.readFileSync(fileFor(urlPath), 'utf8')
  const urls = [...html.matchAll(/(?:href|src)="(\/[^"]*)"/g)].map((m) => m[1]).concat([...html.matchAll(/srcSet="([^"]*)"/gi)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(' ')[0])))
  for (const url of urls) {
    const [target, hash] = decode(url).replace(/\?v=\w+$/, '').split('#')
    const file = /\.\w+$/.test(target) ? path.join(DIST, target) : fileFor(target)
    checked++
    if (!fs.existsSync(file)) broken.add(`${urlPath} → ${url}`)
    else if (hash && !fs.readFileSync(file, 'utf8').includes(`id="${hash}"`)) broken.add(`${urlPath} → ${url} (no such anchor)`)
  }
}
assert.equal(broken.size, 0, `broken links:\n  ${[...broken].join('\n  ')}`)

fs.rmSync(SSR_DIR, { recursive: true, force: true })
if (ownerTodos.length) console.warn(`⚠ owner TODOs still visible in:\n  ${ownerTodos.join('\n  ')}`)
console.log(`prerendered ${pages.length} pages + 404, checked ${checked} internal links`)
