import { useRef, useState } from 'react'
import NumField from '../components/NumField'
import { EXERCISES } from '../data/program'
import { normalize, useStore, type Settings as S } from '../store'

export default function Settings() {
  const { state, dispatch } = useStore()
  const s = state.settings
  const fileRef = useRef<HTMLInputElement>(null)
  const [msg, setMsg] = useState('')
  const set = (patch: Partial<S>) => dispatch({ t: 'settings', patch })

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `program-yedek-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
    setMsg('Yedek indirildi.')
  }

  const importJson = async (file: File) => {
    try {
      const parsed = JSON.parse(await file.text())
      if (!parsed || typeof parsed !== 'object' || !('settings' in parsed)) throw new Error('bad file')
      dispatch({ t: 'import', state: normalize(parsed) })
      setMsg('Yedek yüklendi.')
    } catch {
      setMsg('Dosya okunamadı: geçerli bir yedek değil.')
    }
  }

  return (
    <div className="screen">
      <h1 className="title">Ayarlar</h1>

      <section className="card">
        <h2>Program</h2>
        <div className="grid2">
          <label>
            <span>Başlangıç tarihi (Pzt)</span>
            <input type="date" value={s.startDate} onChange={(e) => e.target.value && set({ startDate: e.target.value })} />
          </label>
          <label><span>Başlangıç kilosu (kg)</span><NumField decimal ariaLabel="Başlangıç kilosu" value={s.bodyKg} onCommit={(v) => set({ bodyKg: v ?? 0 })} /></label>
          <label><span>Hedef kilo (kg)</span><NumField decimal ariaLabel="Hedef kilo" value={s.goalKg} onCommit={(v) => set({ goalKg: v ?? 0 })} /></label>
          <label><span>Kilo verme hızı (kg/hafta)</span><NumField decimal ariaLabel="Hız" value={s.rate} onCommit={(v) => set({ rate: v ?? 0 })} /></label>
        </div>
        <p className="hint">Başlangıç tarihini değiştirmek hangi haftada olduğunu belirler. Kayıtların silinmez.</p>
      </section>

      <section className="card">
        <h2>Başlangıç ağırlıkları</h2>
        <p className="hint">
          Hedef tekrar aralığını 1–2 tekrar rezervle yapabildiğin ağırlık (DB hareketlerinde her el için). Artış: tüm setlerde
          üst tekrara ulaşınca eklenen kg. Adım: salondaki en küçük ağırlık adımı.
        </p>
        <table className="table kgtable">
          <thead>
            <tr><th>Hareket</th><th>Başl.</th><th>Artış</th><th>Adım</th></tr>
          </thead>
          <tbody>
            {EXERCISES.filter((e) => e.kind === 'w').map((e) => (
              <tr key={e.id}>
                <td>{e.name.split(' (')[0]}</td>
                <td><NumField decimal ariaLabel={`${e.name} başlangıç`} value={state.startKg[e.id]} onCommit={(v) => v !== null && dispatch({ t: 'startKg', id: e.id, kg: v })} /></td>
                <td><NumField decimal ariaLabel={`${e.name} artış`} value={state.tweaks[e.id]?.inc ?? e.inc} onCommit={(v) => v !== null && dispatch({ t: 'tweak', id: e.id, patch: { inc: v } })} /></td>
                <td><NumField decimal ariaLabel={`${e.name} adım`} value={state.tweaks[e.id]?.step ?? e.step} onCommit={(v) => v !== null && v > 0 && dispatch({ t: 'tweak', id: e.id, patch: { step: v } })} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="card">
        <h2>Veri</h2>
        <p className="hint">Veriler yalnızca bu cihazın tarayıcısında durur. Düzenli yedek al; telefonu değiştirirsen buradan geri yükle.</p>
        <div className="btns">
          <button onClick={exportJson}>Yedek indir</button>
          <button onClick={() => fileRef.current?.click()}>Yedek yükle</button>
          <button
            className="danger"
            onClick={() => {
              if (window.confirm('Tüm kayıtlar silinecek. Emin misin?')) {
                dispatch({ t: 'reset' })
                setMsg('Sıfırlandı.')
              }
            }}
          >
            Sıfırla
          </button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) void importJson(f)
            e.target.value = ''
          }}
        />
        {msg && <p className="hint" role="status">{msg}</p>}
      </section>

      <section className="card">
        <h2>Fıtık notları</h2>
        <ul className="list">
          <li>Programda bilerek yok: sırtta halter squat, deadlift/RDL, bent-over row, crunch/sit-up, leg raise, ayakta ağır overhead press.</li>
          <li>Omurgayı nötr tut; form bozulursa o seti bitir. Bacağa vuran uyuşma, elektriklenme veya yanma → hareketi hemen bırak. 2+ gün sürerse doktor/fizyoterapistine danış.</li>
          <li>Her antrenman öncesi 5 dk: kedi-deve, bird-dog, kalça köprüsü + ısınma setleri.</li>
          <li>Bu uygulama tıbbi tavsiye değildir; doktorunun/fizyoterapistinin kısıtları önceliklidir.</li>
        </ul>
      </section>
    </div>
  )
}
