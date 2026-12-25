import { useState, type ReactNode } from 'react'
import { fmt, usePage, type AppId } from '../i18n'
import { caffeineLeft, clock, drinkingWindows, longestRested, oakStage, platesPerSide } from './math'
import acorn from './art/acorn.svg'
import sprout from './art/sprout.svg'
import sapling from './art/sapling.svg'
import youngTree from './art/youngTree.svg'
import oak from './art/oak.svg'
import treehouse from './art/treehouse.svg'

/* One small working model per app: the thing it does, not a picture of it. All rules match the apps. */

/** Text and control on one side, the result on the other. */
function Stage({ title, text, note, control, children }: { title: string; text: string; note?: string; control: ReactNode; children: ReactNode }) {
  return (
    <div className="on-ground grid overflow-hidden rounded-card lg:grid-cols-2">
      <div className="flex flex-col p-7 sm:p-10 lg:p-14">
        <h3 className="text-title">{title}</h3>
        <p className="mt-4 max-w-[44ch] text-lead">{text}</p>
        <div className="mt-auto pt-10">{control}</div>
        {note && <p className="mt-3 text-small">{note}</p>}
      </div>
      <div className="flex min-h-80 flex-col items-center justify-center p-7 sm:p-10 lg:min-h-[30rem]">{children}</div>
    </div>
  )
}

function Slider(props: { label: string; value: number; valueText: string; min: number; max: number; step: number; onChange: (n: number) => void }) {
  const { label, valueText, onChange, ...range } = props
  return (
    <label className="block font-semibold">
      <span className="flex justify-between gap-4"><span>{label}</span><span>{valueText}</span></span>
      <input type="range" className="slider mt-2" aria-valuetext={valueText} onChange={(e) => onChange(Number(e.target.value))} {...range} />
    </label>
  )
}

const OAK_ART = { acorn, sprout, sapling, youngTree, oak, treehouse }

function OakDemo() {
  const { demo: t } = usePage().apps.planner
  const [days, setDays] = useState(7)
  const stage = oakStage(days)
  return (
    <Stage title={t.title} text={t.text} control={<Slider label={t.label} value={days} valueText={fmt(t.value, { n: days })} min={1} max={100} step={1} onChange={setDays} />}>
      <img src={OAK_ART[stage]} alt="" className="h-64 w-auto origin-bottom transition-transform duration-300 ease-settle" style={{ transform: `scale(${0.75 + days / 400})` }} />
      <p className="mt-4 text-heading" aria-live="polite">{t[stage]}</p>
    </Stage>
  )
}

const FORMATS = ['JPG', 'HEIC', 'DOCX', 'XLSX', 'PPTX', 'HTML']

function PdfDemo() {
  const { demo: t } = usePage().apps['pdf-converter']
  const [picked, setPicked] = useState(['JPG', 'DOCX', 'XLSX'])
  const n = picked.length
  const toggle = (f: string) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]))
  return (
    <Stage
      title={t.title}
      text={t.text}
      control={
        <div role="group" aria-label={t.label} className="flex flex-wrap gap-2.5">
          {FORMATS.map((f) => (
            <button key={f} type="button" aria-pressed={picked.includes(f)} onClick={() => toggle(f)} className="button button-line !min-h-11 !px-5 aria-pressed:bg-on-ground aria-pressed:text-ground">{f}</button>
          ))}
        </div>
      }
    >
      <div className="relative mt-24 h-56 w-44">
        {picked.map((f, i) => (
          <div
            key={f}
            className="absolute inset-0 rounded-field bg-white px-4 py-1 text-small font-bold text-on-ground shadow-float transition-transform duration-500 ease-settle"
            style={{ transform: `translateY(${(i - n + 1) * 1.35}rem) rotate(${(i - n + 1) * -1.5}deg)`, zIndex: i }}
          >
            {i === n - 1 ? <span className="grid h-full place-items-center text-title">PDF</span> : f}
          </div>
        ))}
      </div>
      <p className="mt-6 text-heading" aria-live="polite">{n === 0 ? t.none : n === 1 ? t.one : fmt(t.value, { n })}</p>
      <p>{t.upload}</p>
    </Stage>
  )
}

function LevelDemo() {
  const { apps, lang } = usePage()
  const t = apps['bubble-level'].demo
  const [tilt, setTilt] = useState(2.4)
  const level = Math.abs(tilt) <= 0.35
  const reading = `${tilt.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })}°`
  return (
    <Stage title={t.title} text={t.text} control={<Slider label={t.label} value={tilt} valueText={reading} min={-5} max={5} step={0.1} onChange={setTilt} />}>
      <p className={`text-display ${level ? 'text-[var(--accent-dark)]' : ''}`}>{reading}</p>
      <div className="relative mt-8 h-20 w-full max-w-md rounded-full border-2 border-current/40 transition-transform duration-150" style={{ transform: `rotate(${tilt}deg)` }}>
        <span className="absolute inset-y-3 left-1/2 w-20 -translate-x-1/2 border-x-2 border-current" />
        <span className={`absolute top-1/2 size-14 -translate-1/2 rounded-full ${level ? 'bg-[var(--accent-dark)]' : 'bg-current'}`} style={{ left: `${50 - tilt * 8}%` }} />
      </div>
      <p className="mt-8 text-heading" aria-live="polite">{level ? t.ok : t.off}</p>
    </Stage>
  )
}

const SITES = { l1: [30, 43], r1: [70, 43], l2: [43, 50], r2: [57, 50], l3: [42, 74], r3: [58, 74] } as const
type Site = keyof typeof SITES
const SITE_IDS = Object.keys(SITES) as Site[]

function SitesDemo() {
  const { demo: t } = usePage().apps['glp1-tracker']
  const [used, setUsed] = useState<Site[]>(['l2', 'r1', 'l3']) // most recent first
  const next = longestRested(SITE_IDS, used)
  return (
    <Stage title={t.title} text={t.text} note={t.note} control={<p className="text-heading" aria-live="polite">{fmt(t.next, { site: t[next] })}</p>}>
      <div role="group" aria-label={t.label} className="relative aspect-square w-full max-w-96">
        <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" fill="currentColor" aria-hidden="true">
          <circle cx="50" cy="11" r="8" />
          <rect x="34" y="22" width="32" height="40" rx="9" />
          <path d="M37 28 26 53M63 28l11 25" fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" />
          <path d="M42 58v34M58 58v34" fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round" />
        </svg>
        {SITE_IDS.map((site) => {
          const rank = used.indexOf(site)
          return (
            <button
              key={site}
              type="button"
              aria-label={t[site]}
              onClick={() => setUsed((u) => [site, ...u.filter((x) => x !== site)])}
              className={`absolute grid aspect-square w-[11%] -translate-1/2 place-items-center rounded-full border-[3px] transition-colors duration-300 ${site === next ? 'border-ground' : 'border-transparent'}`}
              style={{
                left: `${SITES[site][0]}%`,
                top: `${SITES[site][1]}%`,
                backgroundColor: `color-mix(in srgb, var(--ground) ${rank < 0 ? 12 : Math.max(20, 100 - rank * 18)}%, var(--ink-on-ground))`,
                outlineColor: 'var(--ink-on-ground)',
              }}
            >
              <span className={`size-2 rounded-full ${rank >= 0 && rank < 2 ? 'bg-on-ground' : 'bg-ground'}`} />
            </button>
          )
        })}
      </div>
    </Stage>
  )
}

function CaffeineDemo() {
  const { demo: t } = usePage().apps['nap-schedule']
  const [hours, setHours] = useState(5)
  const y = (h: number) => 100 - caffeineLeft(95, h)
  const curve = Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'}${(i / 24) * 200} ${y(i / 2)}`).join('')
  const x = (hours / 12) * 200
  return (
    <Stage title={t.title} text={t.text} note={t.note} control={<Slider label={t.label} value={hours} valueText={fmt(t.value, { h: hours })} min={0} max={12} step={0.5} onChange={setHours} />}>
      <p className="text-heading" aria-live="polite">{fmt(t.unit, { n: Math.round(caffeineLeft(95, hours)) })}</p>
      <svg viewBox="-6 -2 212 106" className="mt-6 w-full max-w-lg" aria-hidden="true">
        <path d={`${curve}L200 100L0 100Z`} fill="currentColor" opacity="0.16" />
        <path d={curve} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <path d={`M${x} 100V${y(hours)}`} stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        <circle cx={x} cy={y(hours)} r="5.5" fill="currentColor" />
      </svg>
    </Stage>
  )
}

const BAR_KG = 20
const PLATE_HEIGHT: Record<number, number> = { 25: 100, 20: 92, 15: 80, 10: 66, 5: 52, 2.5: 42, 1.25: 34 }

function PlatesDemo() {
  const { apps, lang } = usePage()
  const t = apps['strength-tracker'].demo
  const [kg, setKg] = useState(82.5)
  const plates = platesPerSide(kg, BAR_KG)
  const num = (n: number) => n.toLocaleString(lang)
  const stack = (side: 'left' | 'right') => (
    <div className={`flex h-48 items-center gap-1 ${side === 'left' ? 'flex-row-reverse' : ''}`}>
      {plates.map((p, i) => (
        <span key={i} className="grid w-7 place-items-center rounded-md bg-on-ground text-xs font-bold text-ground sm:w-8" style={{ height: `${PLATE_HEIGHT[p]}%` }}>
          <span className="-rotate-90 whitespace-nowrap">{num(p)}</span>
        </span>
      ))}
      <span className="h-3 w-5 bg-on-ground" />
    </div>
  )
  return (
    <Stage title={t.title} text={t.text} note={t.note} control={<Slider label={t.label} value={kg} valueText={fmt(t.value, { n: num(kg) })} min={20} max={180} step={2.5} onChange={setKg} />}>
      <div className="flex w-full items-center justify-center" aria-hidden="true">
        {stack('left')}
        <span className="h-2 min-w-6 max-w-44 flex-1 bg-on-ground" />
        {stack('right')}
      </div>
      <p className="mt-6 text-center text-heading" aria-live="polite">{plates.length ? fmt(t.side, { plates: plates.map(num).join(' + ') }) : t.bar}</p>
    </Stage>
  )
}

function WindowsDemo() {
  const { demo: t } = usePage().apps['water-tracker']
  const [wake, setWake] = useState(7)
  const windows = drinkingWindows(wake, 23)
  const names = [t.morning, t.afternoon, t.evening]
  return (
    <Stage title={t.title} text={t.text} note={t.note} control={<Slider label={t.label} value={wake} valueText={clock(wake)} min={5} max={12} step={0.25} onChange={setWake} />}>
      <ol className="flex h-96 w-full max-w-sm flex-col gap-2">
        {windows.map(([from, to], i) => (
          <li key={names[i]} className="flex items-center justify-between rounded-3xl bg-on-ground px-6 text-ground" style={{ flexGrow: to - from, opacity: 1 - i * 0.08 }}>
            <span className="text-heading">{names[i]}</span>
            <span className="font-semibold">{clock(from)}–{clock(to)}</span>
          </li>
        ))}
      </ol>
    </Stage>
  )
}

const DEMOS: Record<AppId, () => ReactNode> = {
  planner: OakDemo,
  'pdf-converter': PdfDemo,
  'bubble-level': LevelDemo,
  'glp1-tracker': SitesDemo,
  'nap-schedule': CaffeineDemo,
  'strength-tracker': PlatesDemo,
  'water-tracker': WindowsDemo,
}

export default function Demo({ id }: { id: AppId }) {
  const Component = DEMOS[id]
  return <Component />
}
