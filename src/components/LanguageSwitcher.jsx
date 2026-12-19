import { LANG_NAMES, LANG_STORAGE_KEY, LANGS, useContent } from '../i18n'
import { pathInLang } from '../routes'

/** Links to the same page in each language; remembers the choice for "/". */
export default function LanguageSwitcher({ color, activeColor, className = '' }) {
  const { lang: current, route, ui } = useContent()

  return (
    <nav aria-label={ui.languageLabel} className={className}>
      <ul className="flex items-center gap-1">
        {LANGS.map((lang) => {
          const active = lang === current
          return (
            <li key={lang}>
              <a
                href={pathInLang(route.key, lang)}
                hrefLang={lang}
                lang={lang}
                aria-current={active ? 'page' : undefined}
                onClick={() => window.localStorage.setItem(LANG_STORAGE_KEY, lang)}
                className={`block rounded-md px-2 py-1 text-xs font-semibold tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${active ? 'underline underline-offset-4' : 'hover:underline'}`}
                style={{ color: active ? activeColor : color, outlineColor: activeColor }}
              >
                <span aria-hidden="true">{lang.toUpperCase()}</span>
                <span className="sr-only">{LANG_NAMES[lang]}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
