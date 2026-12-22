import type { AppId } from '../i18n'

/**
 * Store data per app, in the order the site shows them. Texts live in src/content/{lang}.json, colours in
 * src/theme/tokens.ts, pictures in src/images/. An app counts as released once it has a store link.
 */
export type AppConfig = {
  /** schema.org applicationCategory */
  category: string
  appStore: string
  playStore: string
  /** The screenshots are bare screens, so the page draws a phone around them. */
  rawScreens?: boolean
}

export const APPS: Record<AppId, AppConfig> = {
  planner: {
    category: 'BusinessApplication',
    appStore: 'https://apps.apple.com/app/planly-planner-shared-lists/id6761867070',
    playStore: 'https://play.google.com/store/apps/details?id=com.ergunsu.planner',
  },
  'pdf-converter': {
    category: 'BusinessApplication',
    appStore: 'https://apps.apple.com/de/app/pdf-converter-docs-images/id6761284464',
    playStore: 'https://play.google.com/store/apps/details?id=com.ergunsu.pdfconverter',
  },
  'bubble-level': {
    category: 'UtilitiesApplication',
    appStore: 'https://apps.apple.com/de/app/bubble-level-angle-finder/id6762563537',
    playStore: 'https://play.google.com/store/apps/details?id=com.ergunsu.bubblelevel',
    rawScreens: true,
  },
  // TODO(owner): add the store links below when each app goes live; its badges switch on by themselves.
  'glp1-tracker': { category: 'HealthApplication', appStore: '', playStore: '' },
  'nap-schedule': { category: 'HealthApplication', appStore: '', playStore: '', rawScreens: true },
  'strength-tracker': { category: 'SportsApplication', appStore: '', playStore: '', rawScreens: true },
  'water-tracker': { category: 'HealthApplication', appStore: '', playStore: '' },
}

export const APP_IDS = Object.keys(APPS) as AppId[]
export const isReleased = (id: AppId) => Boolean(APPS[id].appStore || APPS[id].playStore)
