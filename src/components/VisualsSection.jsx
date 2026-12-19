import { m } from 'framer-motion'
import { fadeInUp, staggerContainer, viewportOnce } from '../utils/motion'
import { getSectionBackgrounds } from '../utils/theme'
import { sectionClass } from '../utils/layout'
import { sectionTitleClass, subtitleTextClass } from '../utils/typography'
import ScreenshotGallery from './ScreenshotGallery'
import { useContent } from '../i18n'

export default function VisualsSection({ currentApp }) {
  const { theme } = currentApp
  const { ui } = useContent()
  const { white } = getSectionBackgrounds(theme)

  return (
    <section
      id="visuals"
      className={sectionClass}
      style={{ backgroundColor: white }}
    >
      <m.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mx-auto max-w-6xl min-w-0"
      >
        <m.div variants={fadeInUp} className="px-6 text-center sm:px-8">
          <h2 className={sectionTitleClass} style={{ color: theme.text }}>
            {ui.app.visualsTitle}
          </h2>
          <p
            className={`mx-auto mt-3 max-w-2xl ${subtitleTextClass}`}
            style={{ color: theme.text }}
          >
            {currentApp.visualsDescription}
          </p>
        </m.div>

        <ScreenshotGallery currentApp={currentApp} />
      </m.div>
    </section>
  )
}
