export type Day = 'A' | 'B' | 'C'

export interface Exercise {
  id: string
  day: Day
  name: string
  sets: number
  lo: number
  hi: number
  /** weekly kg increase when every set reaches `hi` */
  inc: number
  /** rounding step of the plates / dumbbells */
  step: number
  rpe: string
  /** show warm-up sets */
  warm: boolean
  /** 'w' = weighted (auto-progression), 'bw' = body weight (just log reps / seconds) */
  kind: 'w' | 'bw'
  unit: 'tekrar' | 'sn'
  perSide?: boolean
  startKg: number
  note: string
}

export const TOTAL_WEEKS = 32

export const DAYS: { id: Day; title: string }[] = [
  { id: 'A', title: 'İtiş + Çekiş + Tek Bacak' },
  { id: 'B', title: 'Bacak + Dikey Çekiş + İtiş' },
  { id: 'C', title: 'Omuz + Yatay Çekiş + Arka Zincir' },
]

const w = (
  id: string, day: Day, name: string, sets: number, lo: number, hi: number,
  inc: number, step: number, rpe: string, warm: boolean, startKg: number, note: string, perSide = false,
): Exercise => ({ id, day, name, sets, lo, hi, inc, step, rpe, warm, kind: 'w', unit: 'tekrar', perSide, startKg, note })

const bw = (
  id: string, day: Day, name: string, sets: number, lo: number, hi: number,
  unit: 'tekrar' | 'sn', note: string, perSide = false,
): Exercise => ({ id, day, name, sets, lo, hi, inc: 0, step: 0, rpe: '7', warm: false, kind: 'bw', unit, perSide, startKg: 0, note })

// Herniation-friendly: no barbell squat, deadlift/RDL, bent-over row, crunch or leg raise.
export const EXERCISES: Exercise[] = [
  // ---- GÜN A ----
  w('incline-bench', 'A', 'Incline Bench Press', 4, 6, 8, 2.5, 2.5, '8', true, 50,
    'Sehpa 30°. Sırtını sehpaya sabitle, aşırı köprü (arch) yapma, ayaklar yere sağlam bassın.'),
  w('db-row', 'A', 'Incline Bench DB Row (kg = her elde)', 4, 8, 10, 2, 1, '8', true, 18,
    'Sehpa 30–45°, göğsün sehpaya yaslı yüzüstü yat → bele yük binmez. Omuz bıçaklarını sıkarak çek, boynu nötr tut.'),
  w('bulgarian', 'A', 'Bulgarian Split Squat (kg = her elde)', 3, 8, 10, 2, 1, '8', false, 12,
    'Gövde dik, dumbbell\'lar yanda. Ön diz ayak ucunu çok geçmesin. Önce zayıf bacakla başla.', true),
  w('lateral', 'A', 'Lateral Raise (DB veya kablo)', 3, 12, 15, 1, 1, '9', false, 6,
    'Momentum yok, dirsek hafif bükük. Son sette zorlanabilirsin.'),
  w('incline-curl', 'A', 'Incline DB Curl (kg = her elde)', 3, 10, 12, 1, 1, '9', false, 10,
    'Sehpaya yaslan, bel savrulmasın.'),
  w('pallof', 'A', 'Pallof Press (kg = kablo)', 3, 10, 12, 2.5, 2.5, '8', false, 10,
    'Anti-rotasyon: gövde dönmesin. Fıtık için en güvenli karın hareketi.', true),
  // ---- GÜN B ----
  w('goblet', 'B', 'Goblet Squat (kg = tek DB)', 4, 8, 12, 2, 1, '8', true, 20,
    'DB\'yi göğüste tut → gövde dik kalır. Derinliği alt sırt kıvrılmadan inebildiğin yere kadar sınırla; topuklara bas.'),
  w('pulldown', 'B', 'Lat Pulldown', 4, 8, 10, 2.5, 2.5, '8', true, 55,
    'Geniş tutuş, gövde dik, momentum yok. Omurgayı uzatır.'),
  w('flat-bench', 'B', 'Flat Bench Press (halter veya DB)', 3, 8, 10, 2.5, 2.5, '8', true, 55,
    'Ayaklar yerde, aşırı köprü yok.'),
  w('face-pull', 'B', 'Face Pull', 3, 12, 15, 2.5, 2.5, '8', false, 20,
    'Arka omuz + duruş. Dirsekler yüksek, yavaş kontrollü.'),
  w('pushdown', 'B', 'Triceps Pushdown (kablo)', 3, 10, 12, 2.5, 2.5, '9', false, 25,
    'Dirsekler gövdeye sabit.'),
  bw('dead-bug', 'B', 'Dead Bug (vücut ağırlığı)', 3, 10, 10, 'tekrar',
    'Bel boşluğunu yere bastırarak yap; yavaş ve kontrollü. Her bacak için tekrarı gir.', true),
  // ---- GÜN C ----
  w('db-press', 'C', 'Seated DB Shoulder Press (kg = her elde)', 4, 6, 8, 2, 1, '8', true, 18,
    'Sehpa 75–80°, sırt tam yaslı, bel açılmasın.'),
  w('cable-row', 'C', 'Seated Cable Row / Machine Row', 4, 8, 10, 2.5, 2.5, '8', true, 50,
    'Dik otur, gövdeyi sallamadan sırtınla çek.'),
  w('hip-thrust', 'C', 'Hip Thrust (kg = toplam)', 3, 8, 10, 5, 2.5, '8', true, 60,
    'Tepe noktada kalçayı sık, kaburgayı aşağı tut (beli aşırı kavisleme). Yoksa glute bridge.'),
  w('leg-curl', 'C', 'Lying Leg Curl', 3, 10, 12, 2.5, 2.5, '8', false, 35,
    'Yüzüstü; kalça sehpadan kalkmasın. Bel korunur.'),
  w('hammer', 'C', 'Hammer Curl (kg = her elde)', 3, 10, 12, 1, 1, '9', false, 12,
    'Gövde sabit, belden güç alma.'),
  bw('plank', 'C', 'Plank (vücut ağırlığı)', 3, 30, 60, 'sn',
    'Kalça düşmesin, nötr omurga. Süreyi saniye olarak gir; hedef 45–60 sn.'),
]

export const MAIN_LIFTS = ['incline-bench', 'db-row', 'goblet', 'pulldown', 'db-press', 'hip-thrust']

export const exById = (id: string) => EXERCISES.find((e) => e.id === id)!
export const exOfDay = (d: Day) => EXERCISES.filter((e) => e.day === d)
