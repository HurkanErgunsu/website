import { imageSize } from '../images'
import type { AppId } from '../i18n'
import Picture from './Picture'

/** The app icon as a rounded tile. Decorative: the app's name always stands next to it. */
export function AppIcon({ id, sizes, className = '', priority }: { id: AppId; sizes: string; className?: string; priority?: boolean }) {
  return <Picture base={`icons/${id}`} sizes={sizes} alt="" priority={priority} className={`aspect-square rounded-[23%] ${className}`} />
}

/** The app's mascot, or its icon while src/images/mascots/{id}.png does not exist. */
export function AppFigure({ id, sizes, className = '', priority }: { id: AppId; sizes: string; className?: string; priority?: boolean }) {
  const mascot = `mascots/${id}`
  if (!imageSize(mascot)) return <AppIcon id={id} sizes={sizes} priority={priority} className={`shadow-float ${className}`} />
  return <Picture base={mascot} sizes={sizes} alt="" priority={priority} className={`aspect-square object-contain ${className}`} />
}
