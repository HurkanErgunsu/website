import type { AppId } from '../i18n'

/**
 * One colour world per app. Everything else (neutrals, type, spacing, radii, motion) is in tokens.css.
 * ground/ink: the app's own field and the text on it, the same in light and dark mode.
 * accent/accentDark: links and highlights on the page background, in light and dark mode.
 * All pairs meet WCAG AA (4.5:1); scripts/prerender.mjs checks them on every build.
 */
export type AppTheme = { ground: string; ink: string; accent: string; accentDark: string }

export const APP_THEMES: Record<AppId, AppTheme> = {
  planner: { ground: '#dcc8fb', ink: '#35205c', accent: '#7142b8', accentDark: '#c3a8ff' },
  'pdf-converter': { ground: '#2be5a3', ink: '#0b1a2b', accent: '#0a7350', accentDark: '#2be5a3' },
  'bubble-level': { ground: '#16191f', ink: '#f1f5f2', accent: '#177f3d', accentDark: '#4ade80' },
  'glp1-tracker': { ground: '#b83c24', ink: '#fff6ec', accent: '#b0381f', accentDark: '#ff9a7d' },
  'nap-schedule': { ground: '#2b3467', ink: '#eeeaff', accent: '#4450a0', accentDark: '#aab4ff' },
  'strength-tracker': { ground: '#f4b04a', ink: '#2b1a0f', accent: '#8d4f0a', accentDark: '#f4b04a' },
  'water-tracker': { ground: '#1463d2', ink: '#ffffff', accent: '#1463d2', accentDark: '#7db4ff' },
}

/** Page background per mode, for <meta name="theme-color"> and the link-preview images. */
export const PAGE_BACKGROUND = { light: '#ffffff', dark: '#0c0c0e' }

/** Inline style that puts an element and its children in an app's colour world (see .app-scope). */
export const appVars = (id: AppId) => {
  const t = APP_THEMES[id]
  return { '--ground': t.ground, '--ink-on-ground': t.ink, '--accent-light': t.accent, '--accent-dark': t.accentDark } as React.CSSProperties
}
