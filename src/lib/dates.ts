import { TOTAL_WEEKS } from '../data/program'

const DAY = 86_400_000

export const parseISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const todayISO = () => toISO(new Date())

export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n)

/** 1-based week number of `today` in a program that starts on `startISO` (unclamped). */
export const weekOf = (startISO: string, today = new Date()) => {
  const a = parseISO(startISO)
  const b = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  return Math.floor(Math.round((b.getTime() - a.getTime()) / DAY) / 7) + 1
}

export const clampWeek = (w: number) => Math.min(TOTAL_WEEKS, Math.max(1, w))

export const weekRange = (startISO: string, week: number) => {
  const s = addDays(parseISO(startISO), (week - 1) * 7)
  return [s, addDays(s, 6)] as const
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })

export const fmtKg = (n: number) => (Number.isInteger(n) ? n.toString() : n.toFixed(2).replace(/0+$/, '').replace(/\.$/, ''))
