import { m } from 'framer-motion'
import { fadeInUp, staggerContainer, viewportOnce } from '../utils/motion'
import { getSectionBackgrounds } from '../utils/theme'
import { sectionClass } from '../utils/layout'
import { sectionTitleClass, subtitleTextClass } from '../utils/typography'
import BentoGrid from './BentoGrid'
import { fmt, useContent } from '../i18n'

export default function TldrSection({ currentApp }) {
  const { theme } = currentApp
  const { ui } = useContent()
  const cards = currentApp.tldrCards ?? []
  const { white } = getSectionBackgrounds(theme)

  if (cards.length === 0) return null

  return (
    <section
      id="features"
      className={sectionClass}
      style={{ backgroundColor: white }}
    >
      <m.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mx-auto max-w-5xl min-w-0 px-6 sm:px-8"
      >
        <m.div variants={fadeInUp} className="mb-8 text-center">
          <h2 className={sectionTitleClass} style={{ color: theme.text }}>
            {fmt(ui.app.whyTitle, { name: currentApp.name })}
          </h2>
          <p
            className={`mx-auto mt-3 max-w-2xl ${subtitleTextClass}`}
            style={{ color: theme.text }}
          >
            {ui.app.whyIntro}
          </p>
        </m.div>

        <BentoGrid currentApp={currentApp} cards={cards} />
      </m.div>
    </section>
  )
}
