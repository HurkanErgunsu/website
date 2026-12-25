// Builds AVIF + WebP variants of every file in src/images/ into public/img/ (gitignored) and writes
// src/images.gen.json, the list of images that exist. A page shows a placeholder for anything not listed,
// so adding a picture means dropping the file in place. Outputs newer than their source are skipped.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'src/images')
const MANIFEST = path.join(ROOT, 'src/images.gen.json')

const manifest = {}
const sources = {}
for (const file of fs.readdirSync(SRC, { recursive: true }).sort()) {
  if (!/\.(png|jpe?g|webp|avif)$/i.test(file)) continue
  const base = file.replace(/\.\w+$/, '').split(path.sep).join('/') // e.g. icons/planner
  if (sources[base]) throw new Error(`Two files for ${base}: keep one of ${file} and ${sources[base]}`)
  const source = fs.readFileSync(path.join(SRC, file))
  const { width, height } = await sharp(source).metadata()
  manifest[base] = { w: width, h: height, v: createHash('sha256').update(source).digest('hex').slice(0, 8) }
  sources[base] = file
}
fs.writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')

const { widthsFor, imageUrl } = await import('../src/images.ts') // reads the manifest written above
const jobs = []
for (const [base, file] of Object.entries(sources)) {
  const src = path.join(SRC, file)
  for (const w of widthsFor(base)) {
    for (const format of ['avif', 'webp']) {
      const out = path.join(ROOT, 'public', imageUrl(base, w, format).split('?')[0])
      if (fs.existsSync(out) && fs.statSync(out).mtimeMs > fs.statSync(src).mtimeMs) continue
      jobs.push(async () => {
        fs.mkdirSync(path.dirname(out), { recursive: true })
        await sharp(src).resize({ width: w, withoutEnlargement: true })[format]({ quality: format === 'avif' ? 58 : 80, effort: format === 'avif' ? 2 : 4 }).toFile(out)
      })
    }
  }
}
for (let i = 0; i < jobs.length; i += 4) await Promise.all(jobs.slice(i, i + 4).map((job) => job()))
console.log(`images: ${Object.keys(manifest).length} sources, ${jobs.length} variants written to public/img`)
