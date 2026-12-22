import { APPS } from '../config/apps'
import { imageSize } from '../images'
import { usePage, type AppId, type Lang } from '../i18n'
import { AppIcon } from './AppArt'
import Picture from './Picture'

/** Screenshot n (from 1): the language's own file if there is one, else the shared one, else undefined. */
export function screenshot(id: AppId, n: number, lang: Lang) {
  return [`screenshots/${id}/${lang}/${n}`, `screenshots/${id}/${n}`].find(imageSize)
}

/** One screenshot, or a labelled phone placeholder until its file is added. */
export function Screen({ id, n, sizes, className = '', priority }: { id: AppId; n: number; sizes: string; className?: string; priority?: boolean }) {
  const { apps, ui, lang } = usePage()
  const label = apps[id].screenshotLabels[n - 1]
  const base = screenshot(id, n, lang)
  const phone = 'rounded-[2.25rem] border-[0.5rem] border-black bg-black'
  if (base) {
    const frame = APPS[id].rawScreens ? phone : 'rounded-shot'
    return <Picture base={base} sizes={sizes} alt={label} priority={priority} className={`${frame} ${className}`} />
  }
  return (
    <div className={`flex aspect-[9/19.5] flex-col justify-between border-[0.5rem] border-black on-ground p-5 ${phone} !bg-ground ${className}`}>
      <span className="mx-auto h-5 w-20 rounded-full bg-black" />
      <span className="flex flex-col items-center gap-4 text-center">
        <AppIcon id={id} sizes="4rem" className="w-16" />
        <span className="text-lead font-semibold">{label}</span>
      </span>
      <span className="pb-3 text-center text-small opacity-80">{ui.app.placeholder}</span>
    </div>
  )
}

/** All screenshots in a swipeable row. */
export function ScreenRow({ id }: { id: AppId }) {
  const { apps, ui } = usePage()
  return (
    <ul
      aria-label={ui.app.screens}
      tabIndex={0}
      className="flex snap-x snap-mandatory scroll-px-[max(var(--spacing-gutter),(100vw-88rem)/2+var(--spacing-gutter))] gap-4 overflow-x-auto px-[max(var(--spacing-gutter),(100vw-88rem)/2+var(--spacing-gutter))] pb-6 sm:gap-6"
    >
      {apps[id].screenshotLabels.map((label, i) => (
        <li key={label} className="shrink-0 snap-start">
          <Screen id={id} n={i + 1} sizes="(min-width: 40rem) 20rem, 16rem" priority={i < 2} className="h-[34rem] w-auto shadow-float sm:h-[42rem]" />
        </li>
      ))}
    </ul>
  )
}
