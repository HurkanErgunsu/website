import { AppFigure } from '../components/AppArt'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { LANG_NAMES, LANGS, usePage } from '../i18n'

export default function NotFound() {
  const { ui } = usePage()
  return (
    <>
      <Header />
      <main id="main" className="shell flex flex-wrap items-center justify-between gap-12 pt-8 pb-section">
        <div>
          <h1 className="text-display">{ui.notFound.title}</h1>
          <p className="mt-5 text-lead text-muted">{ui.notFound.text}</p>
          <ul className="mt-8 flex flex-wrap gap-3">
            {LANGS.map((lang) => (
              <li key={lang}><a href={`/${lang}/`} hrefLang={lang} lang={lang} data-set-lang className="button button-line">{LANG_NAMES[lang]}</a></li>
            ))}
          </ul>
        </div>
        <AppFigure id="nap-schedule" sizes="20rem" priority className="w-56 lg:w-80" />
      </main>
      <Footer />
    </>
  )
}
