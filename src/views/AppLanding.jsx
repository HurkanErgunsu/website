import { themeToCssVars } from '../utils/theme'
import Navbar from '../components/Navbar'
import Hero from '../components/Hero'
import VisualsSection from '../components/VisualsSection'
import TldrSection from '../components/TldrSection'
import FaqSection from '../components/FaqSection'
import ContactForm from '../components/ContactForm'
import Footer from '../components/Footer'
import Breadcrumbs from '../components/Breadcrumbs'
import { useContent } from '../i18n'
import { pageShellClass } from '../utils/layout'

export default function AppLanding({ currentApp }) {
  const { lang, ui } = useContent()
  return (
    <div
      className="min-h-svh"
      style={{
        ...themeToCssVars(currentApp.theme),
        backgroundColor: 'var(--section-white)',
        color: 'var(--color-text)',
      }}
    >
      <Navbar currentApp={currentApp} />
      <main>
        <Breadcrumbs
          className={`${pageShellClass} pt-5`}
          color={currentApp.theme.textMuted}
          currentColor={currentApp.theme.text}
          items={[
            { label: ui.pages.home, href: `/${lang}/` },
            { label: ui.pages.projectsTitle, href: `/${lang}/projects/` },
            { label: currentApp.shortName ?? currentApp.name },
          ]}
        />
        <Hero currentApp={currentApp} />
        <VisualsSection currentApp={currentApp} />
        <TldrSection currentApp={currentApp} />
        <FaqSection currentApp={currentApp} />
        <ContactForm currentApp={currentApp} />
      </main>
      <Footer currentApp={currentApp} />
    </div>
  )
}
