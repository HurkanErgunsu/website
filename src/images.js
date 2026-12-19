// Responsive image sizes, shared by scripts/images.mjs (generation) and <Picture> (srcset).
// Widths are chosen for the largest rendered size at 2× density.
export const IMAGE_WIDTHS = {
  icons: [96, 192],
  portrait: [256, 512],
  screenshots: [240, 480],
}

export const widthsFor = (base) => IMAGE_WIDTHS[base.split('/')[2]]

/** Largest WebP variant of an image base, e.g. for JSON-LD or meta tags. */
export const largestImage = (base) => `${base}-${widthsFor(base).at(-1)}.webp`
