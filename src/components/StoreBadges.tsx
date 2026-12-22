import { APPS } from '../config/apps'
import { fmt, usePage, type AppId } from '../i18n'

const STORES = [
  { key: 'appStore', name: 'App Store', image: '/badges/app-store.svg' },
  { key: 'googlePlay', name: 'Google Play', image: '/badges/google-play.png' },
] as const

/** Store badges that link to the live listing, or a plain label for a store the app is not in yet. */
export default function StoreBadges({ id }: { id: AppId }) {
  const { badges } = usePage().ui
  const links = { appStore: APPS[id].appStore, googlePlay: APPS[id].playStore }
  return (
    <ul className="flex flex-wrap items-center gap-3">
      {STORES.map(({ key, name, image }) => (
        <li key={key}>
          {links[key] ? (
            <a href={links[key]} target="_blank" rel="noopener noreferrer" className="inline-block rounded-lg transition-transform duration-200 active:scale-97">
              <img src={image} alt={badges[key]} className="h-[3.25rem] w-auto" draggable={false} />
            </a>
          ) : (
            <span className="inline-flex min-h-[3.25rem] items-center rounded-full border-[1.5px] border-dashed border-current px-5 text-small font-semibold">{fmt(badges.soon, { store: name })}</span>
          )}
        </li>
      ))}
    </ul>
  )
}
