import { useMemo, useState } from 'react'
import NumField from '../components/NumField'
import { TOTAL_WEEKS } from '../data/program'
import { calcNutrition, type Macro } from '../lib/nutrition'
import { fmtKg } from '../lib/dates'
import { useStore, type Settings } from '../store'

const ACTIVITY = [
  { v: 1.2, t: '1.20 · masa başı, spor yok' },
  { v: 1.35, t: '1.35 · masa başı + 3 gün ağırlık + 5–6 bin adım' },
  { v: 1.45, t: '1.45 · 8–10 bin adım' },
  { v: 1.55, t: '1.55 · çok hareketli' },
]

export default function Nutrition() {
  const { state, dispatch } = useStore()
  const s = state.settings
  const [open, setOpen] = useState(false)
  const set = (patch: Partial<Settings>) => dispatch({ t: 'settings', patch })

  // latest logged weight, else the program's starting weight
  const lastWeek = Math.max(0, ...Object.keys(state.body).map(Number).filter((w) => w >= 1 && w <= TOTAL_WEEKS))
  const kg = lastWeek ? state.body[String(lastWeek)] : s.bodyKg

  const n = useMemo(
    () =>
      calcNutrition({
        kg, goalKg: s.goalKg, heightCm: s.heightCm, age: s.age, activity: s.activity,
        deficit: s.deficit, cheatKcal: s.cheatKcal, kefir: s.kefir, snack: s.snack,
      }),
    [kg, s],
  )

  const macroRow = (m: Macro, unit = '') => (
    <div className="macros">
      <div><b>{m.kcal}</b><span>kcal{unit}</span></div>
      <div><b>{m.p}</b><span>protein g</span></div>
      <div><b>{m.c}</b><span>karb g</span></div>
      <div><b>{m.f}</b><span>yağ g</span></div>
    </div>
  )

  const macroInputs = (label: string, key: 'kefir' | 'snack') => (
    <fieldset>
      <legend>{label}</legend>
      <div className="grid4">
        {(['kcal', 'p', 'c', 'f'] as const).map((f) => (
          <label key={f}>
            <span>{f === 'kcal' ? 'kcal' : f === 'p' ? 'P' : f === 'c' ? 'K' : 'Y'}</span>
            <NumField
              ariaLabel={`${label} ${f}`}
              value={s[key][f]}
              onCommit={(v) => set({ [key]: { ...s[key], [f]: v ?? 0 } } as Partial<Settings>)}
            />
          </label>
        ))}
      </div>
    </fieldset>
  )

  return (
    <div className="screen">
      <h1 className="title">Beslenme</h1>
      <p className="hint">
        Mifflin-St Jeor + aktivite çarpanı ile TAHMİNDİR. 2–3 hafta sonra haftalık ortalama tartıya göre ayarla.
        Güncel kilo: <b>{fmtKg(kg)} kg</b>{lastWeek ? ` (hafta ${lastWeek} tartısı)` : ' (başlangıç kilosu)'}.
      </p>

      <section className="card">
        <h2>Kilo verme fazı <small>→ uygulamaya gir</small></h2>
        {macroRow(n.cut, '/gün')}
        <p className="hint">
          Harcama ≈ {Math.round(n.tdee)} kcal (BMR {Math.round(n.bmr)}). Açık: {s.deficit} kcal/gün ≈ haftada 0,35–0,4 kg.
          Lif 30–35 g, su ~3 L.
        </p>
      </section>

      <section className="card">
        <h2>Bakım / kas kazanımı <small>({fmtKg(s.goalKg)} kg’a ulaşınca)</small></h2>
        {macroRow(n.maintain, '/gün')}
      </section>

      <section className="card">
        <h2>Öğün dağılımı</h2>
        <table className="table">
          <thead>
            <tr><th>Öğün</th><th>kcal</th><th>P</th><th>K</th><th>Y</th></tr>
          </thead>
          <tbody>
            <tr><td>Sabah kefir</td><td>{s.kefir.kcal}</td><td>{s.kefir.p}</td><td>{s.kefir.c}</td><td>{s.kefir.f}</td></tr>
            <tr><td>Protein ara öğün</td><td>{s.snack.kcal}</td><td>{s.snack.p}</td><td>{s.snack.c}</td><td>{s.snack.f}</td></tr>
            <tr><td>Öğle yemeği</td><td>{n.perMeal.kcal}</td><td>{n.perMeal.p}</td><td>{n.perMeal.c}</td><td>{n.perMeal.f}</td></tr>
            <tr><td>Akşam yemeği</td><td>{n.perMeal.kcal}</td><td>{n.perMeal.p}</td><td>{n.perMeal.c}</td><td>{n.perMeal.f}</td></tr>
          </tbody>
        </table>
        <p className="hint">
          İki öğünde 80 g protein zor; ara öğünle ana öğün başı ~60 g’a iner. Ara öğünü antrenman sonrasına koy.
        </p>
      </section>

      <section className="card">
        <h2>Haftalık cheat meal</h2>
        <label className="inline">
          <span>Cheat meal tahmini (kcal)</span>
          <NumField className="wide" ariaLabel="Cheat meal kcal" value={s.cheatKcal} onCommit={(v) => set({ cheatKcal: v ?? 0 })} />
        </label>
        <ul className="list">
          <li>Cheat günü öğle yemeği: <b>{n.cheat.lunch} kcal</b> (hafif, 50–60 g protein). Günlük hedefin içinde kalır.</li>
          <li>Cheat meal üst limiti: <b>{n.cheat.limit} kcal</b></li>
          <li>
            Limiti aşarsan diğer 6 günden düş: <b>{n.cheat.compensate} kcal/gün</b>
          </li>
          <li>Cheat günü protein en az: <b>{n.cheat.minProtein} g</b></li>
        </ul>
      </section>

      <button className="note-toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Varsayımları gizle' : 'Varsayımları düzenle'}
      </button>
      {open && (
        <section className="card">
          <div className="grid2">
            <label><span>Boy (cm)</span><NumField ariaLabel="Boy" value={s.heightCm} onCommit={(v) => set({ heightCm: v ?? 0 })} /></label>
            <label><span>Yaş</span><NumField ariaLabel="Yaş" value={s.age} onCommit={(v) => set({ age: v ?? 0 })} /></label>
            <label><span>Kalori açığı (kcal/gün)</span><NumField ariaLabel="Kalori açığı" value={s.deficit} onCommit={(v) => set({ deficit: v ?? 0 })} /></label>
          </div>
          <label className="block">
            <span>Aktivite çarpanı</span>
            <select value={s.activity} onChange={(e) => set({ activity: Number(e.target.value) })}>
              {ACTIVITY.map((a) => (
                <option key={a.v} value={a.v}>{a.t}</option>
              ))}
            </select>
          </label>
          {macroInputs('Sabah kefir (200 ml)', 'kefir')}
          {macroInputs('Protein ara öğün', 'snack')}
        </section>
      )}
    </div>
  )
}
