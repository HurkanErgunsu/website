import { motion } from 'framer-motion'
import { fadeInUp, staggerContainer, viewportOnce } from '../../utils/motion'
import { pageShellClass, sectionClass } from '../../utils/layout'
import {
  buttonTextClass,
  contentDescriptionClass,
  contentTitleClass,
  metaTextClass,
  sectionTitleClass,
} from '../../utils/typography'
import { usePortfolioTheme } from '../../context/PortfolioThemeContext'
import { useContent } from '../../i18n'
import Breadcrumbs from '../Breadcrumbs'

export default function ProjectsSection({ asPage = false }) {
  const Heading = asPage ? 'h1' : 'h2'
  const { lang, ui, apps: appsById } = useContent()
  const apps = Object.entries(appsById)
  const { theme } = usePortfolioTheme()

  return (
    <section id="projects" className={sectionClass}>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className={pageShellClass}
      >
        {asPage && (
          <Breadcrumbs
            className="mb-6"
            color={theme.textMuted}
            currentColor={theme.text}
            items={[{ label: ui.pages.home, href: `/${lang}/` }, { label: ui.pages.projectsTitle }]}
          />
        )}
        <motion.div variants={fadeInUp} className="mb-5 max-w-2xl text-left sm:mb-6">
          <Heading className={sectionTitleClass} style={{ color: theme.text }}>
            {ui.sections.projects}
          </Heading>
          <p className={`mt-2.5 ${contentDescriptionClass}`} style={{ color: theme.textMuted }}>
            {ui.sections.projectsIntro}
          </p>
        </motion.div>

        <div className="grid items-start gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {apps.map(([key, app]) => {
            const comingSoon = app.status === 'coming-soon'
            const Card = comingSoon ? motion.article : motion.a
            return (
              <Card
                key={key}
                {...(comingSoon
                  ? {}
                  : {
                      href: `/${lang}/projects/${key}/`,
                      whileHover: { y: -5, scale: 1.015 },
                    })}
                variants={fadeInUp}
                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                className={`glass-panel flex w-full flex-col overflow-hidden rounded-2xl p-5 text-left shadow-none transition-[border-color,background-color,box-shadow] duration-200 ${comingSoon ? '' : 'glass-button-hover hover:shadow-lg hover:shadow-black/20 focus-visible:outline-2 focus-visible:outline-offset-2'}`}
                style={{ outlineColor: theme.accent }}
              >
                <div className="flex items-start justify-between gap-3">
                  <img
                    src={app.logo}
                    alt={app.logoAlt}
                    className="h-12 w-12 rounded-xl object-cover shadow-md"
                    style={{ boxShadow: `0 0 0 1px ${theme.border}` }}
                    draggable={false}
                  />
                  {comingSoon && (
                    <span
                      className={`rounded-full border px-2.5 py-1 ${metaTextClass}`}
                      style={{ color: theme.text, borderColor: theme.chipBorder, backgroundColor: theme.chipBg }}
                    >
                      {ui.sections.comingSoon}
                    </span>
                  )}
                </div>
                <h3 className={`mt-4 ${contentTitleClass}`} style={{ color: theme.text }}>
                  {app.name}
                </h3>
                <p className={`mt-1.5 flex-1 ${contentDescriptionClass}`} style={{ color: theme.textMuted }}>
                  {app.slogan}
                </p>
                <span
                  className={`glass-button mt-7 w-full rounded-xl px-4 py-2.5 text-center ${buttonTextClass} ${comingSoon ? 'opacity-60' : ''}`}
                  aria-hidden={comingSoon || undefined}
                >
                  {comingSoon ? ui.sections.detailsSoon : ui.sections.viewDetails}
                </span>
              </Card>
            )
          })}
        </div>
      </motion.div>
    </section>
  )
}
