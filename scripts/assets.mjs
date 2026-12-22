// Build-time images: Open Graph cards (1200×630), favicon.ico and web-manifest icons, written into dist/.
// OG cards carry only language-neutral text (names), so one card per page serves all languages.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const { APP_IDS, APP_THEMES, CONTENT, PERSON } = await import(path.join(ROOT, 'dist-ssr/entry-server.js'))

/** Source file of an image base such as icons/planner, or undefined. */
const source = (base) => {
  const dir = path.join(ROOT, 'src/images', path.dirname(base))
  const file = fs.readdirSync(dir).find((f) => f.replace(/\.\w+$/, '') === path.basename(base))
  return file && path.join(dir, file)
}

const W = 1200
const H = 630
const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// shortcut: librsvg uses installed fonts, so the cards show Mona Sans only where it is installed
const text = (color, lines) =>
  Buffer.from(`<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">${lines
    .map(({ y, size, weight = 700, value }) => `<text x="80" y="${y}" font-family="'Mona Sans', 'Helvetica Neue', Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" letter-spacing="${size > 40 ? -1.5 : 0}" fill="${color}">${xml(value)}</text>`)
    .join('')}</svg>`)

/** Image as a square tile with the icon's corner radius. */
async function tile(file, size) {
  const r = Math.round(size * 0.23)
  const mask = Buffer.from(`<svg width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}"/></svg>`)
  return sharp(file).resize(size, size).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer()
}

async function card(name, background, layers) {
  const out = path.join(DIST, 'og', `${name}.png`)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  await sharp({ create: { width: W, height: H, channels: 3, background } }).composite(layers).png({ compressionLevel: 9 }).toFile(out)
}

// Home: name and the row of app icons
const icons = await Promise.all(APP_IDS.map((id) => tile(source(`icons/${id}`), 132)))
await card('home', '#f3f3f5', [
  { input: text('#0c0c0e', [{ y: 190, size: 76, value: PERSON.name }, { y: 252, size: 34, weight: 500, value: 'ergunsu.com' }]), left: 0, top: 0 },
  ...icons.map((input, i) => ({ input, left: 80 + i * 151, top: 380 })),
])

// One card per app: its own ground, its mascot (or icon) on the right
for (const id of APP_IDS) {
  const { ground, ink } = APP_THEMES[id]
  const { shortName, tag } = CONTENT.en.apps[id]
  const mascot = source(`mascots/${id}`)
  const art = mascot ? await sharp(mascot).resize(420, 420, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer() : await tile(source(`icons/${id}`), 360)
  await card(id, ground, [
    { input: art, left: mascot ? 710 : 740, top: mascot ? 105 : 135 },
    { input: text(ink, [{ y: 310, size: shortName.length > 12 ? 72 : 96, value: shortName }, { y: 372, size: 36, weight: 500, value: tag }, { y: 550, size: 26, weight: 500, value: `${PERSON.name} · ergunsu.com` }]), left: 0, top: 0 },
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

console.log(`assets: ${APP_IDS.length + 1} OG cards, favicon.ico, manifest icons`)
