import Footer from '../components/Footer'
import Header from '../components/Header'
import { fmt, formatDate, usePage, type AppId } from '../i18n'
import { appKey, legalKey, pathInLang, supportKey, type LegalType } from '../routes'
import { appVars } from '../theme/tokens'

type Props = { appId?: AppId; type: LegalType; title: string; html: string; updated: string }

/** Privacy policy, terms or imprint. Rendered to static HTML only, so it needs no script. */
export default function Legal({ appId, type, title, html, updated }: Props) {
  const { apps, lang, ui } = usePage()
  const path = (key: string) => pathInLang(key, lang)
  const notice = appId ? ui.legal.translationNotice : ui.legal.siteTranslationNotice
  const crumbs = [[ui.home, `/${lang}/`], ...(appId ? [[apps[appId].shortName, path(appKey(appId))]] : [])]
  const others = appId
    ? [type === 'privacy' ? [ui.legal.termsTitle, path(legalKey(appId, 'terms'))] : [ui.legal.privacyTitle, path(legalKey(appId, 'privacy'))], [ui.app.support, path(supportKey(appId))]]
    : [type === 'privacy' ? [ui.legal.imprintTitle, `/${lang}/imprint/`] : [ui.legal.sitePrivacyTitle, `/${lang}/privacy/`]]
  return (
    <div className={appId && 'app-scope'} style={appId && appVars(appId)}>
      <Header />
      <main id="main" className="shell pt-8 pb-section">
        <nav aria-label={ui.meta.breadcrumb} className="text-small text-muted">
          <ol className="flex flex-wrap gap-2">
            {crumbs.map(([label, href]) => <li key={href}><a href={href} className="link">{label}</a> /</li>)}
            <li aria-current="page">{title}</li>
          </ol>
        </nav>
        <p className="mt-10 mb-5 text-small text-muted">
          <time dateTime={updated}>{fmt(ui.meta.lastUpdated, { date: formatDate(lang, updated) })}</time>
        </p>
        {notice && <p className="mb-8 max-w-[46rem] rounded-field bg-surface p-5 text-small">{notice}</p>}
        <article className="legal" dangerouslySetInnerHTML={{ __html: html }} />
        <ul className="mt-14 flex flex-wrap gap-x-8 gap-y-3 font-semibold text-accent">
          {others.map(([label, href]) => <li key={href}><a href={href} className="link">{label}</a></li>)}
        </ul>
      </main>
      <Footer appId={appId} />
    </div>
  )
}
