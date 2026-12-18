import { useEffect, useRef, useState } from 'react'
import SkinCard from './Skin'

const TILE = 104, GAP = 6
/** Horizontal case roulette. Changing spinKey runs a new spin that lands on items[target]. */
export default function CaseStrip({ items, target, spinKey, duration = 5000, compact }) {
  const wrap = useRef(null)
  const [x, setX] = useState(0)
  const [anim, setAnim] = useState(false)
  const tile = compact ? 88 : TILE
  useEffect(() => {
    if (!items?.length || !wrap.current) return
    const w = wrap.current.clientWidth
    const jitter = (Math.random() - 0.5) * tile * 0.7
    setAnim(false); setX(w / 2 - tile * 1.5)
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      setAnim(true); setX(w / 2 - (target * (tile + GAP) + tile / 2) - jitter)
    }))
    return () => cancelAnimationFrame(id)
  }, [spinKey])
  return (
    <div ref={wrap} className="relative overflow-hidden rounded-xl bg-ink-950 border border-ink-line" style={{ height: compact ? 128 : 146 }}>
      <div className="absolute top-2 left-0 flex" style={{ gap: GAP, transform: `translateX(${x}px)`, transition: anim ? `transform ${duration}ms cubic-bezier(.1,.65,.12,1)` : 'none' }}>
        {(items || []).map((s, i) => <div key={i} style={{ width: tile }} className="shrink-0"><SkinCard skin={s} size="sm" /></div>)}
      </div>
      <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ink-950 to-transparent pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink-950 to-transparent pointer-events-none" />
      <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-[2px] bg-volt shadow-[0_0_14px_rgb(var(--volt))]" />
    </div>
  )
}
