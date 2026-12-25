// The rules behind the demos, copied from the apps so the page never shows something the app would not.

/** planner: streak-stage-id.ts */
export const oakStage = (days: number) =>
  days >= 100 ? 'treehouse' : days >= 30 ? 'oak' : days >= 14 ? 'youngTree' : days >= 7 ? 'sapling' : days >= 3 ? 'sprout' : 'acorn'

/** nap-schedule: caffeine.ts, with its default half-life of 5 hours */
export const caffeineLeft = (mg: number, hours: number) => mg * 0.5 ** (hours / 5)

const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]

/** strength-tracker: heaviest first for one side of the bar. Greedy is exact for this standard set. */
export function platesPerSide(total: number, bar: number) {
  let rest = (total - bar) / 2
  const out: number[] = []
  for (const plate of PLATES) {
    while (rest >= plate) {
      out.push(plate)
      rest -= plate
    }
  }
  return out
}

/** water-tracker: circadian-phases.ts, 35% morning, 40% afternoon, 25% evening of the waking hours */
export function drinkingWindows(wake: number, sleep: number): [number, number][] {
  const at = (share: number) => wake + (sleep - wake) * share
  return [[wake, at(0.35)], [at(0.35), at(0.75)], [at(0.75), sleep]]
}

/** Hours as HH:MM. */
export function clock(hours: number) {
  const min = Math.floor(hours * 60 + 1e-6)
  return `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`
}

/** glp1-tracker: a site that was never used, else the one used longest ago. used: most recent first. */
export const longestRested = <T,>(sites: T[], used: T[]): T => sites.find((s) => !used.includes(s)) ?? used.at(-1)!
