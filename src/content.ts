import type { Content, Lang } from './i18n'
import en from './content/en.json'
import tr from './content/tr.json'
import de from './content/de.json'

/** All languages at once, for the build only; the browser loads one language at a time (main.tsx). */
export const CONTENT: Record<Lang, Content> = { en, tr, de }
