import { describe, expect, it } from 'vitest'
import { EXERCISES, exById } from '../data/program'
import { isDeload, key, nextWeight, prevLoaded, setsFor, weightsOf, type ProgressionInput } from './progression'
import { calcNutrition } from './nutrition'
import { weekOf } from './dates'

const empty = (): ProgressionInput => ({ startKg: {}, tweaks: {}, logs: {}, overrides: {} })

describe('weeks', () => {
  it('deloads every 4th week and skips it when looking back', () => {
    expect([4, 8, 32].every(isDeload)).toBe(true)
    expect([1, 2, 3, 5].some(isDeload)).toBe(false)
    expect(prevLoaded(2)).toBe(1)
    expect(prevLoaded(5)).toBe(3)
    expect(prevLoaded(9)).toBe(7)
  })
  it('deload has at most 2 sets', () => {
    expect(setsFor(exById('incline-bench'), 4)).toBe(2)
    expect(setsFor(exById('incline-bench'), 3)).toBe(4)
    expect(setsFor(exById('lateral'), 3)).toBe(3)
  })
  it('computes week number from start date', () => {
    expect(weekOf('2026-11-02', new Date(2026, 10, 2))).toBe(1)
    expect(weekOf('2026-11-02', new Date(2026, 10, 8))).toBe(1)
    expect(weekOf('2026-11-02', new Date(2026, 10, 9))).toBe(2)
    expect(weekOf('2026-11-02', new Date(2026, 11, 14))).toBe(7)
  })
})

describe('nextWeight (same rules as the spreadsheet)', () => {
  const bench = exById('incline-bench') // 4 x 6-8, +2.5
  it('adds the increment when every set hits the top', () => {
    expect(nextWeight(50, [8, 8, 8, 8], bench, 4)).toBe(52.5)
  })
  it('keeps the weight when between bottom and top', () => {
    expect(nextWeight(50, [8, 7, 7, 6], bench, 4)).toBe(50)
  })
  it('drops 5% when the average is below the bottom', () => {
    const row = exById('db-row') // 8-10, step 1
    expect(nextWeight(18, [7, 7, 6, 6], row, 4)).toBe(17)
    expect(nextWeight(40, [7, 7, 6, 6], { ...row, step: 2.5 }, 4)).toBe(37.5)
  })
  it('keeps the weight when a set is missing', () => {
    expect(nextWeight(50, [8, 8, 8], bench, 4)).toBe(50)
  })
})

describe('weightsOf', () => {
  it('follows the spreadsheet simulation (W1 50 kg incline)', () => {
    const input = empty()
    input.logs[key(1, 'incline-bench')] = [8, 8, 8, 8]
    input.logs[key(2, 'incline-bench')] = [8, 8, 8, 8]
    input.logs[key(3, 'incline-bench')] = [8, 8, 8, 8]
    const w = weightsOf(exById('incline-bench'), input)
    expect(w.slice(1, 6)).toEqual([50, 52.5, 55, 37.5, 57.5]) // deload = 55*0.7 rounded, W5 continues from W3
  })
  it('holds weight when nothing is logged', () => {
    const w = weightsOf(exById('pulldown'), empty())
    expect(new Set(w.slice(1, 4)).size).toBe(1)
  })
  it('manual overrides become the new base', () => {
    const input = empty()
    input.overrides[key(2, 'pulldown')] = 60
    const w = weightsOf(exById('pulldown'), input)
    expect(w[2]).toBe(60)
    expect(w[3]).toBe(60)
  })
  it('body weight exercises have no kg', () => {
    expect(weightsOf(exById('plank'), empty()).every((x) => x === 0)).toBe(true)
  })
  it('has 18 exercises, 6 per day', () => {
    expect(EXERCISES).toHaveLength(18)
    for (const d of ['A', 'B', 'C']) expect(EXERCISES.filter((e) => e.day === d)).toHaveLength(6)
  })
})

describe('nutrition (matches the spreadsheet)', () => {
  const base = {
    kg: 89, goalKg: 83, heightCm: 184, age: 26, activity: 1.35, deficit: 400, cheatKcal: 1200,
    kefir: { kcal: 120, p: 8, c: 9, f: 7 }, snack: { kcal: 250, p: 35, c: 15, f: 6 },
  }
  const n = calcNutrition(base)
  it('cut phase', () => expect(n.cut).toEqual({ kcal: 2200, p: 170, c: 225, f: 70 }))
  it('maintenance phase', () => expect(n.maintain).toEqual({ kcal: 2500, p: 160, c: 295, f: 75 }))
  it('meal split', () => expect(n.perMeal).toEqual({ kcal: 915, p: 64, c: 101, f: 29 }))
  it('cheat day', () => {
    expect(n.cheat.lunch).toBe(630)
    expect(n.cheat.limit).toBe(1330)
    expect(n.cheat.compensate).toBe(0)
    expect(n.cheat.minProtein).toBe(136)
    expect(calcNutrition({ ...base, cheatKcal: 1630 }).cheat.compensate).toBe(50)
  })
})
