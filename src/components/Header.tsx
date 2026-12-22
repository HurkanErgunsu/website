import { PERSON } from '../config/site'
import { LANG_NAMES, LANGS, usePage } from '../i18n'
import { pathInLang } from '../routes'
import Icon from './Icon'

const menu = 'absolute top-full right-0 z-20 mt-2 min-w-40 rounded-field border border-line bg-page p-1.5 text-ink shadow-float'

/** Same page in the other languages. The choice is stored by the script in index.html. */
function LanguageMenu() {
  const { lang, route, ui } = usePage()
  return (
    <details data-menu className="group relative">
      <summary className="flex h-11 items-center gap-1 rounded-full px-3 text-small font-semibold hover:bg-current/10">
        <span className="sr-only">{ui.languageLabel}: </span>
        {lang.toUpperCase()}
        <Icon name="chevron" size={16} className="transition-transform group-open:rotate-180" />
      </summary>
      <ul className={menu}>
        {LANGS.map((l) => (
          <li key={l}>
            <a
              href={pathInLang(route.key, l)}
              hrefLang={l}
              lang={l}
              data-set-lang
              aria-current={l === lang ? 'page' : undefined}
              className="block rounded-xl px-3 py-2.5 text-small hover:bg-surface aria-[current=page]:font-bold"
            >
              {LANG_NAMES[l]}
            </a>
          </li>
        ))}
      </ul>
    </details>
  )
}

/** Takes the text colour of whatever it sits on, so it works on the page and on every app's ground. */
export default function Header() {
  const { lang, ui } = usePage()
  const home = `/${lang}/`
  const sections = [[ui.nav.apps, 'apps'], [ui.nav.about, 'about'], [ui.nav.contact, 'contact']]
  const link = 'inline-flex h-11 items-center rounded-full px-3.5 text-small font-semibold hover:bg-current/10'
  return (
    <header className="shell relative z-10 flex h-20 items-center justify-between gap-2">
      <a href="#main" className="sr-only z-30 rounded-full bg-ink px-5 py-3 font-semibold text-page focus:not-sr-only focus:absolute focus:top-3">
        {ui.skip}
      </a>
      <a href={home} className="-ml-1 rounded-lg px-1 py-2 font-bold tracking-tight">
        <span className="hidden sm:inline">{PERSON.name}</span>
        <span className="sm:hidden">Hürkan Ergünsu</span>
      </a>
      <div className="flex items-center">
        <nav aria-label={ui.nav.label} className="hidden md:block">
          <ul className="flex">
            {sections.map(([label, hash]) => <li key={hash}><a href={`${home}#${hash}`} className={link}>{label}</a></li>)}
          </ul>
        </nav>
        <LanguageMenu />
        <button type="button" data-theme-toggle aria-label={ui.themeLabel} className="grid size-11 place-items-center rounded-full hover:bg-current/10 md:-mr-2.5">
          <Icon name="moon" className="icon-moon" />
          <Icon name="sun" className="icon-sun" />
        </button>
        <details data-menu className="relative -mr-2.5 md:hidden">
          <summary aria-label={ui.nav.label} className="grid size-11 place-items-center rounded-full"><Icon name="menu" /></summary>
          <ul className={menu}>
            {sections.map(([label, hash]) => <li key={hash}><a href={`${home}#${hash}`} className="block rounded-xl px-3 py-2.5 hover:bg-surface">{label}</a></li>)}
          </ul>
        </details>
      </div>
    </header>
  )
}
