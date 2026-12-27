import { useEffect, useRef, useState } from 'react'
import { fmt } from '../lib/format'

/** Balance that counts to its new value and tints green or red while it moves. */
export default function Money({ value, currency, className = '' }) {
  const [shown, setShown] = useState(value)
  const [dir, setDir] = useState(0)
  const from = useRef(value)
  useEffect(() => {
    const a = from.current
    if (a === value) return
    setDir(value > a ? 1 : -1)
    const t0 = performance.now()
    let raf = requestAnimationFrame(function step(now) {
      const u = Math.min(1, Math.max(0, (now - t0) / 450)), v = u < 1 ? a + (value - a) * (1 - (1 - u) ** 3) : value
      from.current = v; setShown(v)
      if (u < 1) raf = requestAnimationFrame(step)
    })
    const t = setTimeout(() => setDir(0), 900)
    return () => { cancelAnimationFrame(raf); clearTimeout(t) }
  }, [value])
  return <span className={`tabular-nums transition-colors duration-300 ${dir > 0 ? 'text-win' : dir < 0 ? 'text-loss' : ''} ${className}`}>{fmt(shown, currency)}</span>
}
