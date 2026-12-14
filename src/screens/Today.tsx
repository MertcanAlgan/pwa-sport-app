import { useState } from 'react'
import { DAYS, TOTAL_WEEKS, exOfDay, type Day, type Exercise } from '../data/program'
import NumField from '../components/NumField'
import { blockOf, filledCount, isDeload, key, nextWeight, prevLoaded, setsFor, tuned, warmups } from '../lib/progression'
import { clampWeek, fmtDate, fmtKg, weekOf, weekRange } from '../lib/dates'
import { useStore } from '../store'

export default function Today({ onRest }: { onRest: (seconds: number) => void }) {
  const { state } = useStore()
  const rawWeek = weekOf(state.settings.startDate)
  const current = clampWeek(rawWeek)
  const [week, setWeek] = useState(current)

  const dayDone = (d: Day, wk = week) =>
    exOfDay(d).every((e) => filledCount(state.logs[key(wk, e.id)], setsFor(e, wk)) >= setsFor(e, wk))

  const [day, setDay] = useState<Day>(() => (['A', 'B', 'C'] as Day[]).find((d) => !dayDone(d, current)) ?? 'A')

  const deload = isDeload(week)
  const [from, to] = weekRange(state.settings.startDate, week)
  const pos = ((week - 1) % 4) + 1
  const title = DAYS.find((d) => d.id === day)!.title

  return (
    <div className="screen">
      {rawWeek < 1 && (
        <div className="banner">Program {fmtDate(weekRange(state.settings.startDate, 1)[0])} tarihinde başlıyor.</div>
      )}

      <header className="weekbar">
        <button onClick={() => setWeek((w) => Math.max(1, w - 1))} disabled={week <= 1} aria-label="Önceki hafta">‹</button>
        <div>
          <h1>Hafta {week}</h1>
          <p>
            {fmtDate(from)} – {fmtDate(to)} · Blok {blockOf(week)}/{TOTAL_WEEKS / 4}
          </p>
        </div>
        <button onClick={() => setWeek((w) => Math.min(TOTAL_WEEKS, w + 1))} disabled={week >= TOTAL_WEEKS} aria-label="Sonraki hafta">›</button>
      </header>

      <div className="pills">
        <span className={`pill ${deload ? 'warn' : 'ok'}`}>{deload ? 'DELOAD · hafif hafta' : `Yükleme ${pos}/3`}</span>
        {week !== current && (
          <button className="pill link" onClick={() => setWeek(current)}>
            Bu haftaya dön
          </button>
        )}
      </div>

      <nav className="tabs" aria-label="Gün">
        {DAYS.map((d) => (
          <button key={d.id} className={day === d.id ? 'on' : ''} onClick={() => setDay(d.id)}>
            Gün {d.id} {dayDone(d.id) && '✓'}
          </button>
        ))}
      </nav>
      <p className="sub">{title}</p>

      {deload && (
        <p className="hint">
          Deload: kg ≈ %70, 2 set. Amaç toparlanmak; bol tekrar rezervi bırak. Gelecek hafta kaldığın yerden devam.
        </p>
      )}

      {exOfDay(day).map((ex) => (
        <ExerciseCard key={ex.id} ex={ex} week={week} onRest={onRest} />
      ))}
    </div>
  )
}

function ExerciseCard({ ex: base, week, onRest }: { ex: Exercise; week: number; onRest: (s: number) => void }) {
  const { state, dispatch, weights } = useStore()
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState(false)

  const ex = tuned(base, state.tweaks)
  const sets = setsFor(ex, week)
  const k = key(week, ex.id)
  const reps = state.logs[k] ?? []
  const kg = weights[ex.id][week]
  const overridden = state.overrides[k] !== undefined
  const weighted = ex.kind === 'w'
  const unit = ex.unit === 'sn' ? 'sn' : 'tekrar'

  const prevWeek = week > 1 ? prevLoaded(week) : 0
  const prevReps = prevWeek ? state.logs[key(prevWeek, ex.id)] : undefined
  const prevHas = !!prevReps && prevReps.some((r) => typeof r === 'number')

  const allDone = filledCount(reps, sets) >= sets
  const preview = weighted && !isDeload(week) && allDone ? nextWeight(kg, reps, ex, sets) : null
  const [w1, w2] = weighted && ex.warm ? warmups(kg, ex.step) : ['', '']

  return (
    <section className={`card ${allDone ? 'done' : ''}`}>
      <div className="card-head">
        <div>
          <h2>{ex.name}</h2>
          <p className="meta">
            {sets} × {ex.lo === ex.hi ? ex.lo : `${ex.lo}–${ex.hi}`}
            {ex.perSide && ' (her yön)'}
            {ex.unit === 'sn' && ' sn'} · RPE {isDeload(week) ? '6' : ex.rpe}
          </p>
        </div>
        {weighted && (
          <div className="kg">
            {editing ? (
              <NumField
                className="kg-input"
                decimal
                ariaLabel={`${ex.name} kg`}
                value={kg}
                onCommit={() => undefined}
                onBlurValue={(v) => {
                  if (v !== null && v > 0 && v !== kg) dispatch({ t: 'override', week, id: ex.id, kg: v })
                  setEditing(false)
                }}
              />
            ) : (
              <button className="kg-btn" onClick={() => setEditing(true)} aria-label="Ağırlığı değiştir">
                <b>{fmtKg(kg)}</b> kg {overridden && '✎'}
              </button>
            )}
            {overridden && (
              <button className="reset" onClick={() => dispatch({ t: 'override', week, id: ex.id, kg: null })}>
                ↺ otomatik
              </button>
            )}
          </div>
        )}
      </div>

      {weighted && ex.warm && <p className="warm">Isınma: {w1} → {w2}</p>}

      <div className="sets" style={{ gridTemplateColumns: `repeat(${sets}, 1fr)` }}>
        {Array.from({ length: sets }, (_, i) => {
          const v = reps[i]
          const cls = typeof v === 'number' ? (v >= ex.hi ? 'hit' : v < ex.lo ? 'low' : '') : ''
          return (
            <label key={i} className={`set ${cls}`}>
              <span>Set {i + 1}</span>
              <NumField
                ariaLabel={`${ex.name} set ${i + 1}`}
                value={v}
                placeholder={String(ex.hi)}
                onCommit={(val) => dispatch({ t: 'reps', week, id: ex.id, idx: i, value: val })}
                onBlurValue={(val) => val !== null && onRest(ex.warm ? 120 : 75)}
              />
              <small>{unit}</small>
            </label>
          )
        })}
      </div>

      {prevHas && (
        <p className="prev">
          Geçen: {weighted && `${fmtKg(weights[ex.id][prevWeek])} kg · `}
          {prevReps!.filter((r) => r !== null).join('-')}
        </p>
      )}

      {preview !== null && (
        <p className={`next ${preview > kg ? 'up' : preview < kg ? 'down' : ''}`}>
          {preview > kg ? '↑' : preview < kg ? '↓' : '='} Sonraki yükleme haftası: <b>{fmtKg(preview)} kg</b>
        </p>
      )}

      <button className="note-toggle" onClick={() => setOpen((o) => !o)}>
        {open ? 'Teknik notu gizle' : 'Teknik / fıtık notu'}
      </button>
      {open && <p className="note">{ex.note}</p>}
    </section>
  )
}
