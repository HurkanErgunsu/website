// Builds AVIF + WebP variants of every file in src/images/ into public/img/ (gitignored).
// Skips outputs that are newer than their source, so `npm run dev` stays fast after the first run.
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { widthsFor } from '../src/images.js'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'src/images')
const OUT = path.join(ROOT, 'public/img')

let made = 0
for (const file of fs.readdirSync(SRC, { recursive: true })) {
  const src = path.join(SRC, file)
  if (!fs.statSync(src).isFile()) continue
  const base = `/img/${file.replace(/\.\w+$/, '')}` // e.g. /img/icons/planner
  const widths = widthsFor(base)
  if (!widths) throw new Error(`No widths configured for ${file} in src/images.js`)
  for (const w of widths) {
    for (const format of ['avif', 'webp']) {
      const out = path.join(ROOT, 'public', `${base}-${w}.${format}`)
      if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) continue
      fs.mkdirSync(path.dirname(out), { recursive: true })
      await sharp(src).resize({ width: w, withoutEnlargement: true })[format]({ quality: format === 'avif' ? 55 : 78 }).toFile(out)
      made++
    }
  }
}
console.log(`images: ${made} variants written to public/img`)
