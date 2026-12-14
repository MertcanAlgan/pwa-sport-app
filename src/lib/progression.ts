import { EXERCISES, TOTAL_WEEKS, type Exercise } from '../data/program'

/** Every 4th week is a deload week. */
export const isDeload = (week: number) => week % 4 === 0

/** The last *loading* week before `week` (skips a deload week). */
export const prevLoaded = (week: number) => {
  const p = week - 1
  return p % 4 === 0 ? p - 1 : p
}

export const blockOf = (week: number) => Math.floor((week - 1) / 4) + 1

export const mround = (x: number, step: number) => (step > 0 ? Math.round(x / step) * step : x)

/** Sets planned for a week (deload = max 2 sets). */
export const setsFor = (ex: Pick<Exercise, 'sets'>, week: number) => (isDeload(week) ? Math.min(2, ex.sets) : ex.sets)

export type Reps = (number | null | undefined)[]

export interface Tweak {
  inc?: number
  step?: number
}

/** Exercise with the user's own increment / rounding step applied. */
export const tuned = (ex: Exercise, tweaks: Record<string, Tweak>): Exercise => ({
  ...ex,
  inc: tweaks[ex.id]?.inc ?? ex.inc,
  step: tweaks[ex.id]?.step ?? ex.step,
})

export interface ProgressionInput {
  startKg: Record<string, number>
  tweaks: Record<string, Tweak>
  logs: Record<string, Reps>
  overrides: Record<string, number>
}

export const key = (week: number, id: string) => `${week}:${id}`

/**
 * Next loading week's kg (mirrors the spreadsheet):
 *  - any set missing            -> same kg
 *  - every set >= top reps      -> + weekly increment
 *  - average below bottom reps  -> -5 %
 *  - otherwise                  -> same kg
 */
export function nextWeight(prevKg: number, reps: Reps, ex: Exercise, sets: number): number {
  const done = reps.slice(0, sets).filter((r): r is number => typeof r === 'number')
  if (done.length < sets) return prevKg
  if (Math.min(...done) >= ex.hi) return prevKg + ex.inc
  const avg = done.reduce((a, b) => a + b, 0) / done.length
  if (avg < ex.lo) return mround(prevKg * 0.95, ex.step)
  return prevKg
}

/** kg for weeks 1..TOTAL_WEEKS (index = week, index 0 unused). */
export function weightsOf(base: Exercise, input: ProgressionInput): number[] {
  const ex = tuned(base, input.tweaks)
  const out: number[] = new Array(TOTAL_WEEKS + 1).fill(0)
  if (ex.kind === 'bw') return out
  out[1] = input.overrides[key(1, ex.id)] ?? input.startKg[ex.id] ?? ex.startKg
  for (let wk = 2; wk <= TOTAL_WEEKS; wk++) {
    const manual = input.overrides[key(wk, ex.id)]
    if (manual !== undefined) {
      out[wk] = manual
    } else if (isDeload(wk)) {
      out[wk] = mround(out[wk - 1] * 0.7, ex.step)
    } else {
      const p = prevLoaded(wk)
      out[wk] = nextWeight(out[p], input.logs[key(p, ex.id)] ?? [], ex, setsFor(ex, p))
    }
  }
  return out
}

export function allWeights(input: ProgressionInput): Record<string, number[]> {
  const res: Record<string, number[]> = {}
  for (const ex of EXERCISES) res[ex.id] = weightsOf(ex, input)
  return res
}

export const filledCount = (reps: Reps | undefined, sets: number) =>
  (reps ?? []).slice(0, sets).filter((r) => typeof r === 'number').length

export const warmups = (kg: number, step: number): [string, string] => [
  `${mround(kg * 0.6, step)}×8`,
  `${mround(kg * 0.8, step)}×4`,
]
