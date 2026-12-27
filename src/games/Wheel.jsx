import Dock from '../components/Dock'
import { useMemo, useRef, useState } from 'react'
import { Disc3 } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { randInt, fmt, defaultBet, betError } from '../lib/format'

const RISKS = [['low', 'Низкий'], ['mid', 'Средний'], ['high', 'Высокий']]
const SIZES = [10, 20, 30, 50]
const SPIN = 4200

// Every table pays back 99% on average (sum of sectors = 0.99 · n).
const MID_VALUES = {
  10: [1.9, 1.5, 2, 1.5, 3],
  20: [1.5, 2, 2, 2, 1.5, 3, 1.8, 2, 2, 2],
  30: [2, 1.5, 2, 1.7, 2, 1.5, 2, 4, 2, 1.5, 2, 1.5, 2, 2, 2],
  50: [2, 1.5, 2, 2, 1.5, 2, 2, 5, 2, 1.5, 2, 2, 1.5, 2, 2, 1.5, 2, 2, 2, 1.5, 2, 2, 1.5, 2, 2],
}
export function wheelTable(risk, n) {
  if (risk === 'low') return Array.from({ length: n }, (_, i) => [1.5, 1.2, 1.2, 1.2, 0, 1.2, 1.2, 1.2, 1.2, 0][i % 10])
  if (risk === 'mid') return MID_VALUES[n].flatMap((v) => [0, v])
  return Array.from({ length: n }, (_, i) => (i === 0 ? Math.round(0.99 * n * 10) / 10 : 0))
}
const colorOf = (v, max) => {
  if (v === 0) return '#2a2a31'
  if (v === max && max >= 3) return 'rgb(var(--volt))'
  if (v >= 3) return '#a855f7'
  if (v >= 1.9) return '#22c55e'
  if (v >= 1.5) return '#3b82f6'
  return '#94a3b8'
}

export default function Wheel() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [risk, setRisk] = useState('mid')
  const [n, setN] = useState(20)
  const [rot, setRot] = useState(0)
  const [busy, setBusy] = useState(false)
  const [hit, setHit] = useState(null)
  const [stake, setStake] = useState(0)
  const [hist, setHist] = useState([])
  const timer = useRef(0)

  const table = useMemo(() => wheelTable(risk, n), [risk, n])
  const max = Math.max(...table)
  const legend = useMemo(() => [...new Set(table)].sort((a, b) => a - b).map((v) => ({ v, c: table.filter((x) => x === v).length })), [table])
  const seg = 360 / n

  const spin = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const i = randInt(0, n - 1)
    const jitter = (Math.random() - 0.5) * seg * 0.7
    // sector i is centred at angle i*seg; pointer is at the top (0°)
    const base = rot - (rot % 360)
    setRot(base + 360 * 6 + (360 - i * seg) + jitter)
    const m = table[i]
    round.open(() => settle({ game: 'Wheel', bet: s, mult: m }))
    setBusy(true); setHit(null); setStake(s)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setBusy(false); setHit(i)
      setHist((h) => [m, ...h].slice(0, 18))
      round.finish()
    }, SPIN + 80)
  }

  const R = 150, C = 160
  const arc = (k) => {
    const a0 = ((k - 0.5) * seg - 90) * Math.PI / 180, a1 = ((k + 0.5) * seg - 90) * Math.PI / 180
    const r1 = R, r0 = R - 40
    return `M${C + r0 * Math.cos(a0)} ${C + r0 * Math.sin(a0)} L${C + r1 * Math.cos(a0)} ${C + r1 * Math.sin(a0)} A${r1} ${r1} 0 0 1 ${C + r1 * Math.cos(a1)} ${C + r1 * Math.sin(a1)} L${C + r0 * Math.cos(a1)} ${C + r0 * Math.sin(a1)} A${r0} ${r0} 0 0 0 ${C + r0 * Math.cos(a0)} ${C + r0 * Math.sin(a0)}Z`
  }

  return (
    <GameLayout title="Wheel" icon={Disc3} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Риск</div>
          <div className="grid grid-cols-3 gap-1.5">{RISKS.map(([id, t]) => <button key={id} disabled={busy} onClick={() => { setRisk(id); setHit(null) }} className={`btn py-2 text-sm ${risk === id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t}</button>)}</div>
        </div>
        <div>
          <div className="label mb-1.5">Секторы</div>
          <div className="grid grid-cols-4 gap-1.5">{SIZES.map((s) => <button key={s} disabled={busy} onClick={() => { setN(s); setHit(null) }} className={`btn py-2 text-sm ${n === s ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{s}</button>)}</div>
        </div>
        <Dock><button onClick={spin} disabled={busy} className="btn-volt py-4 text-lg">Крутить</button></Dock>
        <div className="text-xs text-ink-mute">Максимум: <span className="text-volt font-bold">{max}x</span> · {fmt(Number(bet) * max)}. Возврат игроку 99%.</div>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {hist.map((m, i) => <span key={i} className="chip shrink-0 text-ink-950" style={{ background: colorOf(m, max) === '#2a2a31' ? '#3f3f46' : colorOf(m, max), color: m ? '#0b0b0d' : '#a1a1aa' }}>{m.toFixed(2)}x</span>)}
      </div>
      <div className="flex flex-col items-center justify-center sm:min-h-[380px] gap-5 max-sm:gap-3">
        <div className="relative w-full stage-w sm:max-w-[360px] aspect-square">
          <svg viewBox="0 0 320 320" className="absolute inset-0 w-full h-full" style={{ transform: `rotate(${rot}deg)`, transition: busy ? `transform ${SPIN}ms cubic-bezier(.12,.7,.1,1)` : 'none' }}>
            <circle cx={C} cy={C} r={R + 6} fill="#0b0b0d" stroke="rgb(var(--ink-line))" strokeWidth="2" />
            {table.map((v, k) => <path key={k} d={arc(k)} fill={colorOf(v, max)} stroke="#0b0b0d" strokeWidth={n >= 50 ? 1 : 2} opacity={hit != null && hit !== k ? 0.35 : 1} />)}
            <circle cx={C} cy={C} r={R - 44} fill="rgb(var(--ink-900))" />
          </svg>
          {/* pointer */}
          <svg viewBox="0 0 30 34" className="absolute left-1/2 -translate-x-1/2 -top-2 w-8 drop-shadow-[0_4px_8px_rgba(0,0,0,.6)]"><path d="M3 2 H27 L15 32Z" fill="rgb(var(--volt))" stroke="#0b0b0d" strokeWidth="2" /></svg>
          <div className="absolute inset-0 grid place-items-center pointer-events-none">
            <div className="text-center">
              <div key={hit} className={`text-5xl font-extrabold tabular-nums ${hit != null ? 'pop' : ''}`} style={{ color: hit != null ? (table[hit] ? (table[hit] === max && max >= 3 ? 'rgb(var(--volt))' : colorOf(table[hit], max)) : '#ef4444') : '#fff' }}>
                {hit != null ? `${table[hit].toFixed(2)}x` : busy ? '…' : `${max}x`}
              </div>
              <div className="label mt-1">{hit != null ? (table[hit] ? `+${fmt(stake * table[hit])}` : 'мимо') : 'макс. выигрыш'}</div>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap justify-center gap-2 w-full">
          {legend.map(({ v, c }) => (
            <div key={v} className="flex items-center gap-2 bg-ink-950 border border-ink-line rounded-xl px-3 max-sm:px-2 py-2 max-sm:py-1.5 text-sm" style={{ boxShadow: `inset 0 -3px 0 ${colorOf(v, max)}` }}>
              <span className="font-extrabold">{v.toFixed(2)}x</span><span className="text-ink-mute text-xs">{((c / n) * 100).toFixed(0)}%</span>
            </div>
          ))}
        </div>
      </div>
    </GameLayout>
  )
}
