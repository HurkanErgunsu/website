import { useContent } from '../i18n'

/** items: [{ label, href? }]; the last item is the current page. */
export default function Breadcrumbs({ items, color, currentColor, className = '' }) {
  const { ui } = useContent()

  return (
    <nav aria-label={ui.meta.breadcrumb} className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-sm">
        {items.map(({ label, href }, i) => {
          const last = i === items.length - 1
          return (
            <li key={label} className="flex items-center gap-1.5">
              {last ? (
                <span aria-current="page" style={{ color: currentColor }}>
                  {label}
                </span>
              ) : (
                <>
                  <a href={href} className="rounded hover:underline focus-visible:outline-2 focus-visible:outline-offset-2" style={{ color, outlineColor: currentColor }}>
                    {label}
                  </a>
                  <span aria-hidden="true" style={{ color }}>
                    /
                  </span>
                </>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
