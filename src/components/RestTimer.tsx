import { useEffect, useState } from 'react'

interface Props {
  /** bump `nonce` to (re)start the timer with `seconds` */
  request: { seconds: number; nonce: number } | null
  onClose: () => void
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export default function RestTimer({ request, onClose }: Props) {
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (!request) return
    const end = Date.now() + request.seconds * 1000
    setLeft(request.seconds)
    const id = window.setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000))
      setLeft(s)
      if (s === 0) {
        window.clearInterval(id)
        navigator.vibrate?.([200, 100, 200])
      }
    }, 250)
    return () => window.clearInterval(id)
  }, [request])

  if (!request) return null
  return (
    <div className={`timer ${left === 0 ? 'done' : ''}`} role="timer">
      <span aria-label="Dinlenme">⏱</span>
      <b>{left === 0 ? 'Hazır!' : fmt(left)}</b>
      <button onClick={onClose} aria-label="Zamanlayıcıyı kapat">✕</button>
    </div>
  )
}
