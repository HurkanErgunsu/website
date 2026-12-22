import { AppFigure, AppIcon } from '../components/AppArt'
import Footer from '../components/Footer'
import Header from '../components/Header'
import Icon from '../components/Icon'
import { ScreenRow } from '../components/Screens'
import StoreBadges from '../components/StoreBadges'
import { APP_IDS } from '../config/apps'
import Demo from '../demos/Demo'
import { usePage, type AppId } from '../i18n'
import { appKey, pathInLang, supportKey } from '../routes'
import { appVars } from '../theme/tokens'

export default function AppPage({ id }: { id: AppId }) {
  const { apps, lang, ui } = usePage()
  const app = apps[id]
  const [first, second, ...rest] = app.features
  return (
    <div className="app-scope" style={appVars(id)}>
      <div className="on-ground">
        <Header />
        <div className="shell grid items-center gap-x-12 gap-y-10 pt-8 pb-16 lg:grid-cols-[1.2fr_1fr] lg:pt-12 lg:pb-24">
          <div className="lg:order-1">
            <p className="flex items-center gap-3 font-semibold">
              <AppIcon id={id} sizes="3rem" className="w-12" /> {app.name}
            </p>
            <h1 className="mt-7 text-display">{app.headline}</h1>
            <p className="mt-6 max-w-[46ch] text-lead">{app.slogan}</p>
            <div className="mt-9"><StoreBadges id={id} /></div>
          </div>
          <div className="settle order-first mx-auto w-44 sm:w-64 lg:order-2 lg:w-full lg:max-w-[27rem]">
            <AppFigure id={id} sizes="(min-width: 64rem) 27rem, (min-width: 40rem) 16rem, 11rem" priority className="w-full" />
          </div>
        </div>
      </div>

      <main id="main">
        <section aria-label={ui.app.screens} className="screens-field -mt-px">
          <ScreenRow id={id} />
        </section>

        <section className="shell py-section">
          <p className="max-w-[44rem] text-heading !font-normal">{app.whatIs}</p>
        </section>

        <section id="features" className="shell pb-section">
          <h2 className="text-title">{ui.app.standout}</h2>
          <div className="mt-10"><Demo id={id} /></div>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:mt-6 lg:gap-6">
            {[first, second].map((f) => (
              <li key={f.title} className="rounded-card bg-surface p-7 sm:p-10">
                <h3 className="text-heading text-accent">{f.title}</h3>
                <p className="mt-3 max-w-[48ch] text-lead">{f.text}</p>
              </li>
            ))}
          </ul>
          <h2 className="mt-section text-title">{ui.app.features}</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.map((f) => (
              <li key={f.title} className="rounded-field border border-line p-6">
                <h3 className="font-semibold">{f.title}</h3>
                <p className="mt-1.5 text-muted">{f.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how" className="shell pb-section">
          <h2 className="text-title">{ui.app.how}</h2>
          <ol className="mt-10 grid gap-10 md:grid-cols-3 md:gap-8">
            {app.steps.map((step, i) => (
              <li key={step.title}>
                <span aria-hidden="true" className="block text-display text-accent">{i + 1}</span>
                <h3 className="mt-3 text-heading">{step.title}</h3>
                <p className="mt-2 max-w-[38ch] text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="faq" className="shell grid gap-x-16 gap-y-8 pb-section lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-title">{ui.app.faq}</h2>
            <a href={pathInLang(supportKey(id), lang)} className="link mt-5 inline-block font-semibold">{ui.app.supportCta}</a>
          </div>
          <div>
            {app.faq.map(({ question, answer }) => (
              <details key={question} data-faq className="border-t border-line last:border-b">
                <summary className="flex items-center justify-between gap-6 py-5 text-lead font-semibold">
                  {question} <Icon name="plus" size={24} />
                </summary>
                <p className="max-w-[62ch] pb-7 text-muted">{answer}</p>
              </details>
            ))}
            {app.note && <p className="mt-8 max-w-[62ch] text-small text-muted">{app.note}</p>}
          </div>
        </section>

        <section className="shell pb-section">
          <h2 className="text-title">{ui.app.more}</h2>
          <ul className="mt-8 grid grid-cols-3 gap-x-4 gap-y-8 sm:grid-cols-6">
            {APP_IDS.filter((other) => other !== id).map((other) => (
              <li key={other}>
                <a href={pathInLang(appKey(other), lang)} className="group block">
                  <AppIcon id={other} sizes="9rem" className="w-full max-w-36 border border-line transition-transform duration-300 ease-settle group-hover:-translate-y-1" />
                  <span className="mt-3 block text-small font-semibold">{apps[other].shortName}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer appId={id} />
    </div>
  )
}
