import { imageSize, imageUrl, widthsFor } from '../images'

type Props = {
  /** Path under src/images without extension, e.g. "icons/planner". */
  base: string
  /** How wide it renders, as in <img sizes>. */
  sizes: string
  alt: string
  className?: string
  /** The page's main image: loaded first. Everything else is lazy. */
  priority?: boolean
}

export default function Picture({ base, sizes, alt, className, priority = false }: Props) {
  const { w, h } = imageSize(base)
  const widths = widthsFor(base)
  const srcSet = (format: 'avif' | 'webp') => widths.map((width) => `${imageUrl(base, width, format)} ${width}w`).join(', ')
  return (
    <picture className="contents">
      <source className="hidden" type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <img
        src={imageUrl(base, widths.at(-1)!, 'webp')}
        srcSet={srcSet('webp')}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
        decoding={priority ? undefined : "async"}
        draggable={false}
        className={className}
      />
    </picture>
  )
}
