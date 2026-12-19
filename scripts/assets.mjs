// Build-time images: Open Graph cards (1200×630), favicon.ico and web-manifest icons, written into dist/.
// OG cards carry only language-neutral text (names), so one card per page serves all languages.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const { contentFor } = await import(path.join(ROOT, 'dist-ssr/entry-server.js'))
const { portfolio, apps } = contentFor('en')
/** Original source file of an image base, e.g. /img/icons/planner → src/images/icons/planner.png */
const source = (base) => {
  const dir = path.join(ROOT, 'src/images', path.dirname(base.replace('/img/', '')))
  const name = path.basename(base)
  return path.join(dir, fs.readdirSync(dir).find((f) => f.replace(/\.\w+$/, '') === name))
}

const NAME = portfolio.name
const APPS = Object.fromEntries(
  Object.entries(apps).map(([slug, a]) => [
    slug,
    {
      name: a.name,
      icon: source(a.logo),
      platforms: a.status === 'coming-soon' ? 'Coming soon' : [a.stores.ios && 'iOS', a.stores.android && 'Android'].filter(Boolean).join(' · '),
    },
  ]),
)
const W = 1200
const H = 630
const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif"

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const background = `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="g" cx="0.15" cy="0.1" r="0.9"><stop offset="0" stop-color="#1d3a6e"/><stop offset="1" stop-color="#0b0f14"/></radialGradient></defs>
  <rect width="100%" height="100%" fill="url(#g)"/>
</svg>`

const text = (lines) => `<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  ${lines.map(({ y, size, weight = 700, color = '#f4f7fb', value, x = 80 }) => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${color}">${xml(value)}</text>`).join('\n  ')}
</svg>`

/** Image resized to size×size and clipped to a rounded square (radius) or a circle (radius = size / 2). */
async function rounded(file, size, radius) {
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" ry="${radius}"/></svg>`)
  return sharp(file).resize(size, size, { fit: 'cover', position: 'top' }).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
}

async function card(name, layers) {
  const out = path.join(DIST, 'og', `${name}.png`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp(Buffer.from(background)).composite(layers).png({ compressionLevel: 9 }).toFile(out)
  const meta = await sharp(out).metadata()
  assert.equal(`${meta.width}x${meta.height}`, `${W}x${H}`, `${name}.png has the wrong size`)
}

// Home: name + domain, portrait on the right
await card('home', [
  { input: await rounded(source(portfolio.portrait), 340, 170), left: 780, top: 145 },
  { input: Buffer.from(text([
    { y: 300, size: 68, value: NAME },
    { y: 370, size: 34, weight: 500, color: '#9aa4b2', value: 'ergunsu.com' },
  ])) },
])

// Projects: name + row of app icons
const iconRow = await Promise.all(Object.values(APPS).map((a) => rounded(a.icon, 150, 34)))
await card('projects', [
  ...iconRow.map((input, i) => ({ input, left: 80 + i * 180, top: 330 })),
  { input: Buffer.from(text([
    { y: 190, size: 68, value: NAME },
    { y: 255, size: 34, weight: 500, color: '#9aa4b2', value: 'ergunsu.com' },
  ])) },
])

// One card per app
for (const [slug, app] of Object.entries(APPS)) {
  await card(slug, [
    { input: await rounded(app.icon, 200, 46), left: 80, top: 90 },
    { input: Buffer.from(text([
      { y: 400, size: 64, value: app.name },
      { y: 460, size: 32, weight: 500, color: '#9aa4b2', value: app.platforms },
      { y: 550, size: 28, weight: 500, color: '#9aa4b2', value: `${NAME} · ergunsu.com` },
    ])) },
  ])
}

// favicon.ico: PNG entries (supported by every current browser) at 16, 32 and 48 px
const svgIcon = fs.readFileSync(path.join(ROOT, 'public/favicon.svg'))
const sizes = [16, 32, 48]
const pngs = await Promise.all(sizes.map((s) => sharp(svgIcon, { density: 300 }).resize(s, s).png().toBuffer()))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type: icon
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((s, i) => {
  const e = 6 + i * 16
  header.writeUInt8(s, e) // width
  header.writeUInt8(s, e + 1) // height
  header.writeUInt16LE(1, e + 4) // colour planes
  header.writeUInt16LE(32, e + 6) // bits per pixel
  header.writeUInt32LE(pngs[i].length, e + 8)
  header.writeUInt32LE(offset, e + 12)
  offset += pngs[i].length
})
fs.writeFileSync(path.join(DIST, 'favicon.ico'), Buffer.concat([header, ...pngs]))

// Web manifest icons
for (const s of [192, 512]) {
  await sharp(svgIcon, { density: 600 }).resize(s, s).png().toFile(path.join(DIST, `icon-${s}.png`))
}

console.log(`assets: ${Object.keys(APPS).length + 2} OG cards, favicon.ico, manifest icons`)
