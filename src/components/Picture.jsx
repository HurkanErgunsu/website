import { widthsFor } from '../images'

/**
 * AVIF/WebP image from a base path (see src/images.js). width/height set the intrinsic
 * aspect ratio to avoid layout shift; sizes says how wide it renders.
 * priority: the LCP image — loaded eagerly with high fetch priority. Everything else is lazy.
 */
export default function Picture({ base, sizes, width, height, alt, className, style, priority = false, ...rest }) {
  const widths = widthsFor(base)
  const srcSet = (format) => widths.map((w) => `${base}-${w}.${format} ${w}w`).join(', ')
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <img
        src={`${base}-${widths.at(-1)}.webp`}
        srcSet={srcSet('webp')}
        sizes={sizes}
        width={width}
        height={height}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding="async"
        className={className}
        style={style}
        {...rest}
      />
    </picture>
  )
}
