import { useMemo, useState } from 'react'
import LineChart from '../components/LineChart'
import NumField from '../components/NumField'
import { EXERCISES, MAIN_LIFTS, TOTAL_WEEKS, exById } from '../data/program'
import { clampWeek, fmtKg, weekOf } from '../lib/dates'
import { useStore } from '../store'

const weeksArr = Array.from({ length: TOTAL_WEEKS }, (_, i) => i + 1)

export default function Progress() {
  const { state, dispatch, weights } = useStore()
  const { settings } = state
  const current = clampWeek(weekOf(settings.startDate))
  const [exId, setExId] = useState(MAIN_LIFTS[0])

  const target = weeksArr.map((w) => Math.max(settings.goalKg, settings.bodyKg - settings.rate * (w - 1)))
  const actual = weeksArr.map((w) => state.body[String(w)] ?? null)

  const entries = weeksArr.filter((w) => state.body[String(w)] !== undefined)
  const first = entries.length ? { w: entries[0], kg: state.body[String(entries[0])] } : null
  const last = entries.length ? { w: entries[entries.length - 1], kg: state.body[String(entries[entries.length - 1])] } : null
  const perWeek = first && last && last.w > first.w ? (last.kg - first.kg) / (last.w - first.w) : null

  const shown = Math.min(TOTAL_WEEKS, current + 1)
  const strength = useMemo(
    () => ({
      labels: weeksArr.slice(0, shown).map(String),
      values: weights[exId].slice(1, shown + 1),
    }),
    [weights, exId, shown],
  )

  const weighted = EXERCISES.filter((e) => e.kind === 'w')

  return (
    <div className="screen">
      <h1 className="title">İlerleme</h1>

      <section className="card">
        <h2>Kilo</h2>
        <label className="inline">
          <span>Hafta {current} tartısı (kg)</span>
          <NumField
            className="wide"
            decimal
            ariaLabel="Bu haftaki kilo"
            value={state.body[String(current)]}
            placeholder="örn. 88.4"
            onCommit={(v) => dispatch({ t: 'body', week: current, kg: v !== null && v > 30 && v < 250 ? v : null })}
          />
        </label>
        <p className="hint">Her hafta aynı gün, sabah, tuvalet sonrası, aç karnına tart.</p>
        <LineChart
          labels={weeksArr.map(String)}
          unit="kg"
          series={[
            { name: 'Hedef', color: 'var(--muted)', values: target, dashed: true },
            { name: 'Gerçek', color: 'var(--accent)', values: actual },
          ]}
        />
        {last && (
          <p className="stats">
            Son: <b>{fmtKg(last.kg)} kg</b> (hafta {last.w})
            {first && last.w > first.w && (
              <>
                {' '}· Toplam: <b>{last.kg - first.kg > 0 ? '+' : ''}{(last.kg - first.kg).toFixed(1)} kg</b>
              </>
            )}
            {perWeek !== null && (
              <>
                {' '}· Ortalama: <b>{perWeek > 0 ? '+' : ''}{perWeek.toFixed(2)} kg/hafta</b>
              </>
            )}
          </p>
        )}
        {perWeek !== null && perWeek > -0.2 && last && last.w - first!.w >= 3 && (
          <p className="hint">Kayıp haftada 0,2 kg’ın altında: günlük ~150 kcal azaltmayı veya adımı artırmayı düşün.</p>
        )}
        {perWeek !== null && perWeek < -0.7 && (
          <p className="hint">Kayıp haftada 0,7 kg’dan hızlı: kas kaybı riski, günlük ~150–200 kcal artır.</p>
        )}
      </section>

      <section className="card">
        <h2>Güç</h2>
        <select value={exId} onChange={(e) => setExId(e.target.value)} aria-label="Hareket">
          {weighted.map((e) => (
            <option key={e.id} value={e.id}>
              {e.name}
            </option>
          ))}
        </select>
        <LineChart labels={strength.labels} unit="kg" series={[{ name: exById(exId).name.split(' (')[0], color: 'var(--accent)', values: strength.values }]} />
        <p className="hint">Deload haftalarındaki düşüş beklenen bir şeydir.</p>

        <table className="table">
          <thead>
            <tr>
              <th>Hareket</th>
              <th>Başlangıç</th>
              <th>Şimdi</th>
              <th>Fark</th>
            </tr>
          </thead>
          <tbody>
            {MAIN_LIFTS.map((id) => {
              const w = weights[id]
              const now = w[current]
              return (
                <tr key={id}>
                  <td>{exById(id).name.split(' (')[0]}</td>
                  <td>{fmtKg(w[1])}</td>
                  <td>{fmtKg(now)}</td>
                  <td className={now > w[1] ? 'up' : now < w[1] ? 'down' : ''}>
                    {now > w[1] ? '+' : ''}
                    {fmtKg(now - w[1])}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </section>
    </div>
  )
}
