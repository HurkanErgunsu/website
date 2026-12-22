import { useEffect, useRef } from 'react'
import { LANG_NAMES, LANG_STORAGE_KEY, LANGS, useContent } from '../i18n'
import { pathInLang } from '../routes'

/** Button that opens a menu linking to the same page in each language; remembers the choice for "/". */
export default function LanguageSwitcher({ color, activeColor, menuBg = '#ffffff', up = false, className = '' }) {
  const { lang: current, route, ui } = useContent()
  const ref = useRef(null)

  // <details> opens by itself; it only lacks closing on outside click and Escape.
  useEffect(() => {
    const onPointer = (e) => {
      if (!ref.current.contains(e.target)) ref.current.open = false
    }
    const onKey = (e) => {
      if (e.key !== 'Escape' || !ref.current.open) return
      ref.current.open = false
      ref.current.firstElementChild.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <details ref={ref} className={`group relative shrink-0 ${className}`}>
      <summary
        className="flex h-10 list-none items-center gap-1.5 rounded-full border border-current/25 px-3 text-xs font-semibold tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden"
        style={{ color, outlineColor: activeColor }}
      >
        <span className="sr-only">{ui.languageLabel}: </span>
        {current.toUpperCase()}
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="transition-transform group-open:rotate-180">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <ul
        className={`absolute right-0 z-50 min-w-32 rounded-xl border border-current/20 p-1 shadow-lg ${up ? 'bottom-full mb-2' : 'top-full mt-2'}`}
        style={{ backgroundColor: menuBg, color: activeColor }}
      >
        {LANGS.map((lang) => (
          <li key={lang}>
            <a
              href={pathInLang(route.key, lang)}
              hrefLang={lang}
              lang={lang}
              aria-current={lang === current ? 'page' : undefined}
              onClick={() => window.localStorage.setItem(LANG_STORAGE_KEY, lang)}
              className="block rounded-lg px-3 py-2.5 text-sm hover:bg-current/10 focus-visible:outline-2 aria-[current=page]:font-bold"
            >
              {LANG_NAMES[lang]}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}
