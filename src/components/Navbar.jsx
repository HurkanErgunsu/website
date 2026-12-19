import { motion } from 'framer-motion'
import { pageShellClass } from '../utils/layout'
import AppLogo from './AppLogo'
import { APP_SECTION_IDS, scrollToSection } from '../utils/scroll'
import { useContent } from '../i18n'
import LanguageSwitcher from './LanguageSwitcher'

function scrollToHero() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

export default function Navbar({ currentApp }) {
  const { theme } = currentApp
  const { ui } = useContent()

  return (
    <motion.nav
      className="sticky top-0 z-50 w-full border-b border-white/50 bg-white/55 shadow-sm shadow-black/[0.04] backdrop-blur-2xl backdrop-saturate-200 supports-[backdrop-filter]:bg-white/45"
    >
      <div className={`${pageShellClass} flex h-[80px] items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] md:gap-4`}>
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault()
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="flex min-w-0 items-center gap-2.5 justify-self-start transition-opacity hover:opacity-80 sm:gap-3"
        >
          <AppLogo currentApp={currentApp} size="nav" className="rounded-xl" />
          <span
            className="truncate text-lg font-extrabold leading-none tracking-tight sm:text-xl"
            style={{ color: theme.text }}
          >
            {currentApp.shortName ?? currentApp.name}
          </span>
        </a>

        <nav
          className="hidden items-center gap-8 justify-self-center md:flex lg:gap-10"
          aria-label={ui.app.navLabel}
        >
          {APP_SECTION_IDS.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => scrollToSection(id)}
              className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-600 transition-colors hover:text-slate-900"
            >
              {ui.app.nav[id]}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 justify-self-end">
        <LanguageSwitcher className="hidden md:block" color="#475569" activeColor={theme.text} />
        <motion.button
          type="button"
          onClick={scrollToHero}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 sm:h-12 sm:px-6 text-xs font-bold uppercase tracking-[0.06em] text-white transition-shadow hover:shadow-md"
          style={{
            backgroundColor: theme.text,
          }}
        >
          {ui.app.download}
        </motion.button>
        </div>
      </div>
    </motion.nav>
  )
}
