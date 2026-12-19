import { PortfolioThemeProvider, usePortfolioTheme } from '../context/PortfolioThemeContext'
import HomeNavbar from '../components/home/HomeNavbar'
import HomeFooter from '../components/home/HomeFooter'
import PortfolioHero from '../components/home/PortfolioHero'
import ExperienceSection from '../components/home/ExperienceSection'
import SkillsSection from '../components/home/SkillsSection'
import EducationSection from '../components/home/EducationSection'
import ProjectsSection from '../components/home/ProjectsSection'
import { LANG_NAMES, LANGS, useContent } from '../i18n'
import { pageShellClass, sectionClass } from '../utils/layout'
import { buttonTextClass, contentDescriptionClass, sectionTitleClass } from '../utils/typography'

function NotFound({ theme }) {
  const { ui } = useContent()
  const linkClass = `glass-button glass-button-hover rounded-xl px-5 py-2.5 ${buttonTextClass}`

  return (
    <section className={`${sectionClass} min-h-[50svh]`}>
      <div className={pageShellClass}>
        <h1 className={sectionTitleClass} style={{ color: theme.text }}>
          {ui.pages.notFoundTitle}
        </h1>
        <p className={`mt-3 ${contentDescriptionClass}`} style={{ color: theme.textMuted }}>
          {ui.pages.notFoundText}
        </p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {LANGS.map((lang) => (
            <li key={lang}>
              <a href={`/${lang}/`} hrefLang={lang} lang={lang} className={linkClass}>
                {LANG_NAMES[lang]}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function HomeContent({ view }) {
  const { mode, theme } = usePortfolioTheme()

  const cssVars =
    mode === 'dark'
      ? {
          '--home-glass-bg': 'rgba(255, 255, 255, 0.06)',
          '--home-glass-border': 'rgba(255, 255, 255, 0.12)',
          '--home-glass-hover': 'rgba(255, 255, 255, 0.14)',
          '--home-glass-border-hover': 'rgba(255, 255, 255, 0.28)',
          '--home-glass-shadow': '0 18px 50px -28px rgba(0, 0, 0, 0.65)',
          '--home-grid-line': 'rgba(255, 255, 255, 0.03)',
          '--home-text': theme.text,
        }
      : {
          '--home-glass-bg': 'rgba(255, 255, 255, 0.72)',
          '--home-glass-border': 'rgba(15, 23, 42, 0.1)',
          '--home-glass-hover': 'rgba(255, 255, 255, 0.92)',
          '--home-glass-border-hover': 'rgba(15, 23, 42, 0.16)',
          '--home-glass-shadow': '0 18px 50px -28px rgba(15, 23, 42, 0.18)',
          '--home-grid-line': 'rgba(15, 23, 42, 0.05)',
          '--home-text': theme.text,
        }

  return (
    <div
      className="min-h-svh transition-colors duration-300"
      data-theme={mode}
      style={{
        ...cssVars,
        backgroundColor: theme.background,
        color: theme.text,
      }}
    >
      <HomeNavbar onHome={view === 'home'} />

      <main>
        {view === 'home' && (
          <>
            <PortfolioHero />
            <ExperienceSection />
            <SkillsSection />
            <EducationSection />
          </>
        )}
        {view === 'notfound' ? <NotFound theme={theme} /> : <ProjectsSection asPage={view === 'projects'} />}
      </main>

      <HomeFooter />
    </div>
  )
}

export default function HomeView({ view }) {
  return (
    <PortfolioThemeProvider>
      <HomeContent view={view} />
    </PortfolioThemeProvider>
  )
}
