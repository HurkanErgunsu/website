import manifest from './images.gen.json' with { type: 'json' }

/**
 * Widths generated per source folder (src/images/<folder>), largest rendered size at 2x density.
 * Shared by scripts/images.mjs (generation) and <Picture> (srcset).
 */
export const IMAGE_WIDTHS: Record<string, number[]> = {
  icons: [96, 192, 384],
  mascots: [320, 640, 960],
  portrait: [384, 768],
  screenshots: [320, 640, 920],
}

const files: Record<string, { w: number; h: number; v: string }> = manifest

/** Intrinsic size of an image base such as "icons/planner", or undefined while the file is missing. */
export const imageSize = (base: string) => files[base]

export const widthsFor = (base: string) => {
  const max = files[base].w
  const widths = IMAGE_WIDTHS[base.split('/')[0]]
  return widths.filter((w, i) => w <= max || i === 0)
}

/** ?v= changes with the picture, so browsers never show a cached old one after a replacement. */
export const imageUrl = (base: string, width: number, format: 'avif' | 'webp') => `/img/${base}-${width}.${format}?v=${files[base].v}`

/** Largest WebP variant of an image base, e.g. for JSON-LD. */
export const largestImage = (base: string) => imageUrl(base, widthsFor(base).at(-1)!, 'webp')
