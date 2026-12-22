import { APP_IDS } from '../config/apps'
import { PERSON, PROFILES } from '../config/site'
import { usePage, type AppId } from '../i18n'
import { appKey, legalKey, pathInLang, supportKey } from '../routes'

function Column({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 text-muted">
        {links.map(([label, href]) => (
          <li key={href}>
            <a href={href} {...(href.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })} className="inline-block py-1.5 hover:text-ink hover:underline">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** appId: also lists that app's support and legal pages. */
export default function Footer({ appId }: { appId?: AppId }) {
  const { apps, lang, ui } = usePage()
  const path = (key: string) => pathInLang(key, lang)
  return (
    <footer className="border-t border-line text-small">
      <div className={`shell grid grid-cols-2 gap-x-6 gap-y-10 py-14 ${appId ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
        {appId && (
          <Column
            title={apps[appId].shortName}
            links={[
              [ui.app.support, path(supportKey(appId))],
              [ui.app.privacy, path(legalKey(appId, 'privacy'))],
              [ui.app.terms, path(legalKey(appId, 'terms'))],
            ]}
          />
        )}
        <Column title={ui.nav.apps} links={APP_IDS.map((id) => [apps[id].shortName, path(appKey(id))])} />
        <Column title={ui.contact.elsewhere} links={PROFILES} />
        <Column title={ui.contact.legal} links={[[ui.legal.imprintTitle, `/${lang}/imprint/`], [ui.app.privacy, `/${lang}/privacy/`]]} />
      </div>
      <p className="shell pb-10 text-muted">© {PERSON.name}. {ui.contact.rights}</p>
    </footer>
  )
}
