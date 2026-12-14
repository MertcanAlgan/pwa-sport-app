import { mround } from './progression'

export interface Macro {
  kcal: number
  p: number
  c: number
  f: number
}

export interface NutritionInput {
  kg: number
  goalKg: number
  heightCm: number
  age: number
  activity: number
  deficit: number
  cheatKcal: number
  kefir: Macro
  snack: Macro
}

/** Mifflin-St Jeor (male). */
export const bmr = (kg: number, heightCm: number, age: number) => 10 * kg + 6.25 * heightCm - 5 * age + 5

export function calcNutrition(i: NutritionInput) {
  const b = bmr(i.kg, i.heightCm, i.age)
  const tdee = b * i.activity

  const kcal = mround(tdee - i.deficit, 50)
  const p = mround(1.9 * i.kg, 5)
  const f = mround(0.8 * i.kg, 5)
  const c = mround((kcal - p * 4 - f * 9) / 4, 5)

  const kcalM = mround(bmr(i.goalKg, i.heightCm, i.age) * i.activity, 50)
  const pM = mround(1.9 * i.goalKg, 5)
  const fM = mround(0.9 * i.goalKg, 5)
  const cM = mround((kcalM - pM * 4 - fM * 9) / 4, 5)

  const fixed = (k: 'kcal' | 'p' | 'c' | 'f') => i.kefir[k] + i.snack[k]
  const perMeal: Macro = {
    kcal: mround((kcal - fixed('kcal')) / 2, 5),
    p: Math.round((p - fixed('p')) / 2),
    c: Math.round((c - fixed('c')) / 2),
    f: Math.round((f - fixed('f')) / 2),
  }

  const cheatLunch = Math.max(0, kcal - fixed('kcal') - i.cheatKcal)
  const cheatLimit = kcal - fixed('kcal') - 500
  const compensate = Math.round(Math.max(0, i.cheatKcal - cheatLimit) / 6)

  return {
    bmr: b,
    tdee,
    cut: { kcal, p, c, f },
    maintain: { kcal: kcalM, p: pM, c: cM, f: fM },
    perMeal,
    cheat: { lunch: cheatLunch, limit: cheatLimit, compensate, minProtein: Math.round(0.8 * p) },
  }
}
