export interface Series {
  name: string
  color: string
  values: (number | null)[]
  dashed?: boolean
}

interface Props {
  labels: string[]
  series: Series[]
  height?: number
  unit?: string
}

const W = 340
const PAD = { l: 34, r: 10, t: 10, b: 22 }

/** Tiny dependency-free SVG line chart. Null values create gaps. */
export default function LineChart({ labels, series, height = 180, unit = '' }: Props) {
  const all = series.flatMap((s) => s.values).filter((v): v is number => v !== null)
  if (all.length === 0) return <div className="empty">Henüz veri yok</div>

  let lo = Math.min(...all)
  let hi = Math.max(...all)
  if (hi - lo < 1) {
    lo -= 0.5
    hi += 0.5
  }
  const pad = (hi - lo) * 0.1
  lo -= pad
  hi += pad

  const iw = W - PAD.l - PAD.r
  const ih = height - PAD.t - PAD.b
  const n = Math.max(labels.length - 1, 1)
  const x = (i: number) => PAD.l + (i / n) * iw
  const y = (v: number) => PAD.t + (1 - (v - lo) / (hi - lo)) * ih

  const ticks = [0, 1, 2, 3].map((k) => lo + ((hi - lo) * k) / 3)
  const step = Math.ceil(labels.length / 6)

  const paths = series.map((s) => {
    let d = ''
    let pen = false
    s.values.forEach((v, i) => {
      if (v === null) {
        pen = false
        return
      }
      d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)} `
      pen = true
    })
    return d
  })

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${height}`} className="chart" role="img" aria-label="grafik">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} className="grid" />
            <text x={PAD.l - 4} y={y(t) + 3} textAnchor="end" className="axis">
              {t.toFixed(t % 1 === 0 ? 0 : 1)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          (i % step === 0 && labels.length - 1 - i >= step / 2) || i === labels.length - 1 ? (
            <text key={i} x={x(i)} y={height - 6} textAnchor="middle" className="axis">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s, si) => (
          <g key={s.name}>
            <path d={paths[si]} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeDasharray={s.dashed ? '4 4' : undefined} />
            {!s.dashed &&
              s.values.map((v, i) => (v === null ? null : <circle key={i} cx={x(i)} cy={y(v)} r={2.5} fill={s.color} />))}
          </g>
        ))}
      </svg>
      <div className="legend">
        {series.map((s) => (
          <span key={s.name}>
            <i style={{ background: s.color }} />
            {s.name}
            {unit && ` (${unit})`}
          </span>
        ))}
      </div>
    </div>
  )
}
