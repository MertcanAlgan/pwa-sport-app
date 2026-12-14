import { createContext, useContext, useEffect, useMemo, useReducer, type Dispatch, type ReactNode } from 'react'
import { EXERCISES } from './data/program'
import type { Macro } from './lib/nutrition'
import { allWeights, key, type Reps, type Tweak } from './lib/progression'
import { todayISO } from './lib/dates'

export interface Settings {
  startDate: string
  /** body weight at the start of the program */
  bodyKg: number
  goalKg: number
  /** planned kg lost per week (target line) */
  rate: number
  heightCm: number
  age: number
  activity: number
  deficit: number
  cheatKcal: number
  kefir: Macro
  snack: Macro
}

export interface State {
  v: 1
  settings: Settings
  startKg: Record<string, number>
  tweaks: Record<string, Tweak>
  /** `${week}:${exerciseId}` -> reps (or seconds) per set */
  logs: Record<string, Reps>
  /** `${week}:${exerciseId}` -> kg chosen by hand */
  overrides: Record<string, number>
  /** week -> body weight */
  body: Record<string, number>
}

export const defaultState = (): State => ({
  v: 1,
  settings: {
    startDate: todayISO(),
    bodyKg: 89,
    goalKg: 83,
    rate: 0.35,
    heightCm: 184,
    age: 26,
    activity: 1.35,
    deficit: 400,
    cheatKcal: 1200,
    kefir: { kcal: 120, p: 8, c: 9, f: 7 },
    snack: { kcal: 250, p: 35, c: 15, f: 6 },
  },
  startKg: Object.fromEntries(EXERCISES.filter((e) => e.kind === 'w').map((e) => [e.id, e.startKg])),
  tweaks: {},
  logs: {},
  overrides: {},
  body: {},
})

export type Action =
  | { t: 'settings'; patch: Partial<Settings> }
  | { t: 'startKg'; id: string; kg: number }
  | { t: 'tweak'; id: string; patch: Tweak }
  | { t: 'reps'; week: number; id: string; idx: number; value: number | null }
  | { t: 'override'; week: number; id: string; kg: number | null }
  | { t: 'body'; week: number; kg: number | null }
  | { t: 'import'; state: State }
  | { t: 'reset' }

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'settings':
      return { ...s, settings: { ...s.settings, ...a.patch } }
    case 'startKg':
      return { ...s, startKg: { ...s.startKg, [a.id]: a.kg } }
    case 'tweak':
      return { ...s, tweaks: { ...s.tweaks, [a.id]: { ...s.tweaks[a.id], ...a.patch } } }
    case 'reps': {
      const k = key(a.week, a.id)
      const reps = [...(s.logs[k] ?? [])]
      while (reps.length <= a.idx) reps.push(null)
      reps[a.idx] = a.value
      return { ...s, logs: { ...s.logs, [k]: reps } }
    }
    case 'override': {
      const k = key(a.week, a.id)
      const next = { ...s.overrides }
      if (a.kg === null) delete next[k]
      else next[k] = a.kg
      return { ...s, overrides: next }
    }
    case 'body': {
      const next = { ...s.body }
      if (a.kg === null) delete next[String(a.week)]
      else next[String(a.week)] = a.kg
      return { ...s, body: next }
    }
    case 'import':
      return a.state
    case 'reset':
      return defaultState()
  }
}

const KEY = 'fitik-dostu-program/v1'

export function normalize(raw: unknown): State {
  const def = defaultState()
  if (!raw || typeof raw !== 'object') return def
  const r = raw as Partial<State>
  return {
    ...def,
    ...r,
    v: 1,
    settings: { ...def.settings, ...r.settings },
    startKg: { ...def.startKg, ...r.startKg },
    tweaks: r.tweaks ?? {},
    logs: r.logs ?? {},
    overrides: r.overrides ?? {},
    body: r.body ?? {},
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? normalize(JSON.parse(raw)) : defaultState()
  } catch {
    return defaultState()
  }
}

interface Ctx {
  state: State
  dispatch: Dispatch<Action>
  weights: Record<string, number[]>
}

const StoreCtx = createContext<Ctx | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage full or blocked: the app keeps working in memory */
    }
  }, [state])

  const weights = useMemo(
    () => allWeights({ startKg: state.startKg, tweaks: state.tweaks, logs: state.logs, overrides: state.overrides }),
    [state.startKg, state.tweaks, state.logs, state.overrides],
  )

  return <StoreCtx.Provider value={{ state, dispatch, weights }}>{children}</StoreCtx.Provider>
}

export function useStore() {
  const c = useContext(StoreCtx)
  if (!c) throw new Error('StoreProvider missing')
  return c
}
