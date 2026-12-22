import { useState, type FormEvent } from 'react'
import { usePage } from '../i18n'

// Public client-side key by Web3Forms design; set VITE_WEB3FORMS_KEY in .env.production.local.
const KEY = import.meta.env.VITE_WEB3FORMS_KEY

/** Message form. Renders nothing without a key: never show a form that cannot deliver. */
export default function ContactForm({ source, email }: { source: string; email: string }) {
  const { form: t } = usePage().ui
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')
  if (!KEY) return null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data.botcheck) return // honeypot ticked: bot, drop silently
    setStatus('sending')
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...data, access_key: KEY, subject: `[${source}] ${data.subject}`, from_name: 'ergunsu.com', source }),
      })
      if (!res.ok || !(await res.json()).success) throw new Error('not delivered')
      form.reset()
      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  const field = 'mt-1.5 w-full rounded-field border border-muted bg-page px-4 py-3 text-ink'
  const [before, after] = t.error.split('{email}')
  return (
    <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <label className="font-semibold">
        {t.name}
        <input name="name" required autoComplete="name" className={field} />
      </label>
      <label className="font-semibold">
        {t.email}
        <input name="email" type="email" required autoComplete="email" className={field} />
      </label>
      <label className="font-semibold sm:col-span-2">
        {t.subject}
        <input name="subject" required className={field} />
      </label>
      <label className="font-semibold sm:col-span-2">
        {t.message}
        <textarea name="message" required rows={5} className={field} />
      </label>
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" />
      <button type="submit" disabled={status === 'sending'} className="button button-line justify-self-start disabled:opacity-60">
        {status === 'sending' ? t.sending : t.send}
      </button>
      <p role="status" className="self-center">
        {status === 'success' && t.success}
        {status === 'error' && <>{before}<a href={`mailto:${email}`} className="link">{email}</a>{after}</>}
      </p>
    </form>
  )
}
