import { useState } from 'react'
import { motion } from 'framer-motion'
import { PORTFOLIO } from '../config/appConfig'
import { useContent } from '../i18n'
import { fadeInUp, staggerContainer, viewportOnce } from '../utils/motion'
import { getSectionBackgrounds } from '../utils/theme'
import { sectionPaddedClass } from '../utils/layout'
import {
  contentDescriptionClass,
  formLabelClass,
  sectionTitleClass,
  subtitleTextClass,
} from '../utils/typography'

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'
// Public client-side key by Web3Forms design; set in .env.production (VITE_WEB3FORMS_KEY).
const WEB3FORMS_KEY = import.meta.env.VITE_WEB3FORMS_KEY

const initialForm = {
  firstName: '',
  lastName: '',
  email: '',
  subject: '',
  message: '',
}

/** The form itself, reused by app pages and the home Contact section. */
export function ContactFields({ source, accent, textColor, successMessage }) {
  const [form, setForm] = useState(initialForm)
  const [status, setStatus] = useState('idle')
  const { ui } = useContent()
  const t = ui.form
  const mailto = `mailto:${PORTFOLIO.email}`
  const emailLink = (
    <a href={mailto} className="underline underline-offset-2">
      {PORTFOLIO.email}
    </a>
  )
  // Strings like "Email me at {email}" become text + link.
  const withEmail = (str) => {
    const [before, after = ''] = str.split('{email}')
    return (
      <>
        {before}
        {emailLink}
        {after}
      </>
    )
  }

  if (!WEB3FORMS_KEY) {
    // No key configured: never show a form that cannot deliver.
    return (
      <p className={contentDescriptionClass} style={{ color: textColor }}>
        {withEmail(t.noForm)}
      </p>
    )
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (e.currentTarget.elements.botcheck.checked) return // honeypot ticked: bot, drop silently
    setStatus('sending')
    try {
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `[${source}] ${form.subject}`,
          from_name: 'ergunsu.com',
          name: `${form.firstName} ${form.lastName}`,
          email: form.email,
          message: form.message,
          source,
          botcheck: false,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) throw new Error(data.message || 'Failed to send')
      setStatus('success')
      setForm(initialForm)
    } catch {
      setStatus('error')
    }
  }

  const inputClass = `w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-zinc-900 outline-none transition-shadow focus:ring-2 leading-normal ${contentDescriptionClass}`
  const ringStyle = { '--tw-ring-color': `${accent}66` }
  const labelProps = { className: `mb-1.5 block ${formLabelClass}`, style: { color: textColor } }

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={`${source}-${name}`} {...labelProps}>
        {label}
      </label>
      {props.as === 'textarea' ? (
        <textarea
          id={`${source}-${name}`}
          name={name}
          required
          rows={5}
          value={form[name]}
          onChange={handleChange}
          className={`${inputClass} resize-none`}
          style={ringStyle}
          placeholder={props.placeholder}
        />
      ) : (
        <input
          id={`${source}-${name}`}
          name={name}
          type={props.type ?? 'text'}
          autoComplete={props.autoComplete}
          required
          value={form[name]}
          onChange={handleChange}
          className={inputClass}
          style={ringStyle}
          placeholder={props.placeholder}
        />
      )}
    </div>
  )

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {field('firstName', t.firstName, { placeholder: t.firstNamePlaceholder, autoComplete: 'given-name' })}
        {field('lastName', t.lastName, { placeholder: t.lastNamePlaceholder, autoComplete: 'family-name' })}
      </div>
      {field('email', t.email, { type: 'email', placeholder: t.emailPlaceholder, autoComplete: 'email' })}
      {field('subject', t.subject, { placeholder: t.subjectPlaceholder })}
      {field('message', t.message, { as: 'textarea', placeholder: t.messagePlaceholder })}

      {/* Honeypot: hidden from people and assistive tech; bots tick it. */}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" />

      <motion.button
        type="submit"
        disabled={status === 'sending'}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-shadow hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-60"
        style={{ backgroundColor: accent, boxShadow: `0 8px 24px ${accent}40`, outlineColor: accent }}
      >
        {status === 'sending' ? t.sending : t.send}
      </motion.button>

      <p role="status" aria-live="polite" className="text-center text-sm">
        {status === 'success' && (
          <span className="text-emerald-600">{successMessage ?? t.success}</span>
        )}
        {status === 'error' && <span className="text-red-600">{withEmail(t.error)}</span>}
      </p>
    </form>
  )
}

export default function ContactForm({ currentApp }) {
  const { theme, contact } = currentApp
  const { ui } = useContent()
  const { white } = getSectionBackgrounds(theme)

  return (
    <section id="contact" className={sectionPaddedClass} style={{ backgroundColor: white }}>
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={viewportOnce}
        className="mx-auto max-w-xl"
      >
        <motion.div variants={fadeInUp} className="mb-8 text-center">
          <h2 className={sectionTitleClass} style={{ color: theme.text }}>
            {ui.app.getInTouch}
          </h2>
          <p className={`mt-3 ${subtitleTextClass}`} style={{ color: theme.text }}>
            {ui.app.getInTouchIntro}
          </p>
        </motion.div>

        <motion.div variants={fadeInUp}>
          <ContactFields
            source={currentApp.shortName ?? currentApp.name}
            accent={theme.primary}
            textColor={theme.text}
            successMessage={contact?.successMessage}
          />
        </motion.div>
      </motion.div>
    </section>
  )
}
