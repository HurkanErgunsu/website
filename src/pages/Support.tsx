import { AppFigure } from '../components/AppArt'
import ContactForm from '../components/ContactForm'
import Footer from '../components/Footer'
import Header from '../components/Header'
import { PERSON } from '../config/site'
import { fmt, usePage, type AppId } from '../i18n'
import { appKey, legalKey, pathInLang } from '../routes'
import { appVars } from '../theme/tokens'

export default function Support({ id }: { id: AppId }) {
  const { apps, lang, ui } = usePage()
  const app = apps[id]
  const t = ui.support
  const path = (key: string) => pathInLang(key, lang)
  const links = [
    [app.shortName, path(appKey(id))],
    [t.faq, `${path(appKey(id))}#faq`],
    [ui.legal.privacyTitle, path(legalKey(id, 'privacy'))],
    [ui.legal.termsTitle, path(legalKey(id, 'terms'))],
  ]
  return (
    <div className="app-scope" style={appVars(id)}>
      <div className="on-ground">
        <Header />
        <div className="shell flex flex-wrap-reverse items-end justify-between gap-8 pt-8 pb-14 lg:pb-20">
          <div>
            <h1 className="text-display">{fmt(t.title, { app: app.shortName })}</h1>
            <p className="mt-6 max-w-[46ch] text-lead">{t.text}</p>
            <a href={`mailto:${PERSON.supportEmail}?subject=${encodeURIComponent(app.shortName)}`} className="button mt-8 bg-on-ground text-ground">{t.email}</a>
            <p className="mt-4"><a href={`mailto:${PERSON.supportEmail}`} className="link break-all">{PERSON.supportEmail}</a></p>
          </div>
          <AppFigure id={id} sizes="14rem" priority className="w-36 lg:w-56" />
        </div>
      </div>
      <main id="main" className="shell grid gap-14 py-section md:grid-cols-2">
        <section>
          <h2 className="text-heading">{t.include}</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5">{t.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
        <section>
          <h2 className="text-heading">{t.purchases}</h2>
          <p className="mt-4 max-w-[52ch]">{t.purchasesText}</p>
        </section>
        <ul className="flex flex-wrap gap-x-8 gap-y-3 border-t border-line pt-8 font-semibold text-accent md:col-span-2">
          {links.map(([label, href]) => <li key={href}><a href={href} className="link">{label}</a></li>)}
        </ul>
        <div className="md:col-span-2 md:max-w-3xl"><ContactForm source={app.shortName} email={PERSON.supportEmail} /></div>
      </main>
      <Footer appId={id} />
    </div>
  )
}
