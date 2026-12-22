import { AppFigure, AppIcon } from '../components/AppArt'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Icon from '../components/Icon'
import Picture from '../components/Picture'
import { Screen, screenshot } from '../components/Screens'
import ContactForm from '../components/ContactForm'
import { APP_IDS, isReleased } from '../config/apps'
import { PERSON, PROFILES } from '../config/site'
import { usePage, type AppId } from '../i18n'
import { appKey, pathInLang } from '../routes'
import { appVars } from '../theme/tokens'

function Hero() {
  const { apps, lang, ui } = usePage()
  return (
    <section className="shell pt-6 pb-section sm:pt-10">
      <div className="grid items-end gap-x-12 gap-y-8 lg:grid-cols-[1.35fr_1fr]">
        <h1 className="text-display">{ui.hero.title}</h1>
        <div>
          <p className="max-w-xl text-lead text-muted">{ui.hero.text}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#apps" className="button button-solid">{ui.hero.explore}</a>
            <a href={PERSON.links.x} target="_blank" rel="noopener noreferrer" className="button button-line">
              {ui.hero.follow} <Icon name="out" size={18} />
            </a>
          </div>
        </div>
      </div>
      <ul aria-label={ui.hero.shelf} className="doors mt-12">
        {APP_IDS.map((id, i) => (
          <li key={id} className="settle" style={{ '--i': i } as React.CSSProperties}>
            <a href={pathInLang(appKey(id), lang)} style={appVars(id)} className="door block h-[21rem] sm:h-[24rem]">
              <span className="absolute inset-x-6 top-6 block xl:inset-x-4 xl:top-5">
                <span className="block text-lead font-bold xl:text-base">{apps[id].shortName}</span>
                <span className="door-text block text-small xl:whitespace-nowrap">{apps[id].tag}</span>
              </span>
              <span className="absolute bottom-6 left-1/2 block w-[min(100%-1.5rem,11rem)] -translate-x-1/2">
                <AppFigure id={id} sizes="11rem" priority={i < 3} className="w-full" />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** Column spans on large screens: 7+5, 5+7, 4+4+4. */
const SPANS: Record<AppId, string> = {
  planner: 'lg:col-span-7',
  'pdf-converter': 'lg:col-span-5',
  'bubble-level': 'lg:col-span-5',
  'glp1-tracker': 'lg:col-span-7',
  'nap-schedule': 'lg:col-span-4',
  'strength-tracker': 'lg:col-span-4',
  'water-tracker': 'lg:col-span-4',
}

function AppCard({ id }: { id: AppId }) {
  const { apps, lang, ui } = usePage()
  const app = apps[id]
  return (
    <li style={appVars(id)} className={`on-ground relative flex min-h-[36rem] flex-col overflow-hidden rounded-card md:col-span-6 ${SPANS[id]}`}>
      <div className="flex flex-1 flex-col p-7 sm:p-9">
        <div className="flex items-center gap-3">
          <AppIcon id={id} sizes="3.5rem" className="w-14" />
          <div className="text-small">
            <p className="font-semibold">{app.tag}</p>
            <p>{isReleased(id) ? ui.apps.live : ui.apps.soon}</p>
          </div>
        </div>
        <h3 className="mt-6 text-title">{app.shortName}</h3>
        <p className="mt-3 max-w-[38ch] text-lead">{app.slogan}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          {/* The link covers the card, so the whole card is one target. */}
          <a href={pathInLang(appKey(id), lang)} className="button button-line after:absolute after:inset-0 after:content-['']">
            {ui.apps.visit}<span className="sr-only">: {app.name}</span> <Icon name="arrow" size={18} />
          </a>
          <p className="text-small font-semibold">iOS · Android</p>
        </div>
      </div>
      <div className="flex h-64 items-start justify-center gap-5 overflow-hidden px-7 sm:h-72" aria-hidden="true">
        {screenshot(id, 1, lang) ? (
          [1, 2].map((n) => (
            <div key={n} className={n === 2 ? 'mt-10 hidden sm:block' : ''}>
              <Screen id={id} n={n} sizes="15rem" className="h-auto w-56 shadow-float sm:w-60" />
            </div>
          ))
        ) : (
          <AppFigure id={id} sizes="15rem" className="w-56 sm:w-60" />
        )}
      </div>
    </li>
  )
}

function About() {
  const { portfolio, ui } = usePage()
  return (
    <section id="about" className="shell grid gap-x-16 gap-y-12 py-section lg:grid-cols-[5fr_7fr]">
      <Picture base="portrait/hurkan" sizes="(min-width: 64rem) 34rem, 90vw" alt={portfolio.portraitAlt} className="aspect-[4/5] h-auto w-full rounded-card object-cover object-top" />
      <div>
        <h2 className="text-title">{ui.about.title}</h2>
        <p className="mt-6 max-w-[58ch] text-lead text-muted">{portfolio.bio}</p>
        <h3 className="mt-14 text-heading">{ui.about.principlesTitle}</h3>
        <dl className="mt-5 grid gap-x-10 sm:grid-cols-2">
          {ui.about.principles.map(({ title, text }) => (
            <div key={title} className="border-t border-line py-6">
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-1.5 text-muted">{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

type Entry = { title: string; place: string; period: string; text: string; details?: string[] }

function Entries({ title, items }: { title: string; items: Entry[] }) {
  const { cv } = usePage().ui
  return (
    <div>
      <h3 className="text-heading">{title}</h3>
      <ul className="mt-5">
        {items.map((x) => (
          <li key={x.title} className="border-t border-line py-6">
            <p className="font-semibold">{x.title}</p>
            <p className="text-small text-muted">{x.place}, {x.period}</p>
            <p className="mt-2.5 max-w-[60ch]">{x.text}</p>
            {x.details && (
              <details data-faq className="mt-2">
                <summary className="inline-flex min-h-11 items-center gap-1.5 font-semibold">
                  {cv.details}<span className="sr-only">: {x.title}</span> <Icon name="plus" size={16} />
                </summary>
                <ul className="mt-1 max-w-[60ch] list-disc space-y-1.5 pl-5">
                  {x.details.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

function Background() {
  const { portfolio: p, ui } = usePage()
  const school = ({ title, place, period, detail }: (typeof p.education)[number]): Entry => ({ title, place, period, text: detail })
  return (
    <section className="shell pb-section">
      <h2 className="text-title">{ui.cv.title}</h2>
      <div className="mt-10 grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <Entries
          title={ui.cv.experience}
          items={p.experience.map((x) => ({ title: x.role, place: `${x.company}, ${x.city}`, period: x.period, text: x.description, details: x.details }))}
        />
        <Entries title={ui.cv.education} items={p.education.map(school)} />
        <div>
          <h3 className="text-heading">{ui.cv.skills}</h3>
          <dl className="mt-5">
            {[...p.skills.groups.map((g) => [g.title, g.items.join(', ')]), [ui.cv.languages, p.skills.languages.map((l) => `${l.name} (${l.level})`).join(', ')]].map(([title, text]) => (
              <div key={title} className="grid gap-x-6 border-t border-line py-4 sm:grid-cols-[10rem_1fr]">
                <dt className="font-semibold">{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Entries title={ui.cv.courses} items={p.furtherEducation.map(school)} />
      </div>
    </section>
  )
}

function Contact() {
  const { ui } = usePage()
  return (
    <section id="contact" className="shell pb-section">
      <div className="on-ground grid gap-10 rounded-card p-8 sm:p-14 lg:grid-cols-[2fr_1fr] lg:p-20">
        <div>
          <h2 className="text-display">{ui.contact.title}</h2>
          <p className="mt-6 max-w-[46ch] text-lead">{ui.contact.text}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href={`mailto:${PERSON.email}`} className="button bg-on-ground text-ground">{ui.contact.email}</a>
            <a href={`mailto:${PERSON.email}?subject=${encodeURIComponent(ui.cv.subject)}`} className="button button-line">{ui.cv.request}</a>
          </div>
          <p className="mt-6"><a href={`mailto:${PERSON.email}`} className="link break-all">{PERSON.email}</a></p>
        </div>
        <ul className="self-end text-heading">
          {PROFILES.map(([label, href]) => (
            <li key={href} className="border-t border-current/25">
              <a href={href} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between py-3">
                {label} <Icon name="out" className="transition-transform duration-300 ease-settle group-hover:translate-x-1 group-hover:-translate-y-1" />
              </a>
            </li>
          ))}
        </ul>
        <div className="empty:hidden lg:col-span-2"><ContactForm source="Portfolio" email={PERSON.email} /></div>
      </div>
    </section>
  )
}

export default function Home() {
  const { ui } = usePage()
  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <section id="apps" className="shell">
          <h2 className="text-title">{ui.apps.title}</h2>
          <p className="mt-3 text-lead text-muted">{ui.apps.intro}</p>
          <ul className="mt-10 grid gap-4 md:grid-cols-12 lg:gap-6">
            {APP_IDS.map((id) => <AppCard key={id} id={id} />)}
          </ul>
        </section>
        <About />
        <Background />
        <Contact />
      </main>
      <Footer />
    </>
  )
}
