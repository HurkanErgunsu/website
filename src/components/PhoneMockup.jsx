import Picture from './Picture'

const SIZES = '(min-width: 768px) 224px, (min-width: 640px) 192px, 160px'

export default function PhoneMockup({ screenshot, theme }) {
  const label = screenshot.alt || screenshot.label
  const isMarketingFrame = screenshot.framed === true

  return (
    <figure className="w-full">
      {isMarketingFrame ? (
        <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.75rem] bg-transparent">
          {screenshot.src ? (
            <Picture
              base={screenshot.src}
              sizes={SIZES}
              width={920}
              height={2000}
              alt={label}
              className="h-full w-full object-contain object-center"
              draggable={false}
            />
          ) : (
            <div
              className={`h-full w-full bg-gradient-to-br ${screenshot.color}`}
              aria-label={screenshot.label}
            />
          )}
        </div>
      ) : (
        <div className="rounded-[2.25rem] border border-zinc-800/90 bg-zinc-900 p-[2px]">
          <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.9rem] bg-zinc-950">
            {screenshot.src ? (
              <Picture
                base={screenshot.src}
                sizes={SIZES}
                width={1284}
                height={2778}
                alt={label}
                className="h-full w-full object-cover"
                draggable={false}
              />
            ) : (
              <div
                className={`h-full w-full bg-gradient-to-br ${screenshot.color}`}
                aria-label={screenshot.label}
              />
            )}
          </div>
        </div>
      )}
      {/* Store-style images carry their own headline, so the label is only the alt text. */}
      {screenshot.label && !isMarketingFrame && (
        <figcaption
          className="mt-3 bg-transparent text-center text-sm font-medium"
          style={{ color: theme?.textMuted ?? '#6b7280' }}
        >
          {screenshot.label}
        </figcaption>
      )}
    </figure>
  )
}
