import Dock from '../components/Dock'
import { useRef, useState } from 'react'
import { Target } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, clamp, fmt, defaultBet, betError } from '../lib/format'

const EDGE = 0.99
const MAX = 1_000_000
/** Crash-style point: P(result ≥ x) = 0.99 / x */
const rollLimbo = () => Math.min(MAX, Math.max(1, Math.floor((EDGE / (1 - rand())) * 100) / 100))

export default function Limbo() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [target, setTarget] = useState(2)
  const [shown, setShown] = useState(1)
  const [win, setWin] = useState(null)
  const [busy, setBusy] = useState(false)
  const [hist, setHist] = useState([])
  const [paid, setPaid] = useState(0) // profit of the last win: the stake may be edited afterwards
  const raf = useRef(0)

  const t = clamp(Number(target) || 1.01, 1.01, MAX)
  const chance = (EDGE / t) * 100

  const go = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const r = rollLimbo()
    const ok = r >= t
    round.open(() => settle({ game: 'Limbo', bet: s, mult: ok ? t : 0 }))
    setBusy(true); setWin(null); setPaid(s * t - s)
    const t0 = performance.now(), dur = 420
    const step = (now) => {
      const u = Math.min(1, (now - t0) / dur), e = 1 - (1 - u) ** 3
      // grow on a log scale so big numbers fly up quickly
      setShown(Math.exp(Math.log(r) * e))
      if (u < 1) raf.current = requestAnimationFrame(step)
      else {
        setShown(r); setWin(ok); setBusy(false)
        setHist((h) => [{ r, ok }, ...h].slice(0, 16))
        round.finish()
      }
    }
    raf.current = requestAnimationFrame(step)
  }

  return (
    <GameLayout title="Limbo" icon={Target} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Целевой множитель</div>
          <div className="relative">
            <input type="number" min="1.01" step="0.01" value={target} disabled={busy}
              onChange={(e) => setTarget(e.target.value)} onBlur={() => setTarget(t)} className="field font-bold pr-8" />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-mute font-bold">x</span>
          </div>
          <div className="grid grid-cols-5 gap-1.5 mt-2">{[1.5, 2, 5, 10, 100].map((m) => (
            <button key={m} disabled={busy} onClick={() => setTarget(m)} className={`btn py-1.5 max-sm:py-2.5 text-xs ${t === m ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{m}x</button>
          ))}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Шанс</div><div className="font-extrabold">{chance < 0.01 ? chance.toExponential(2) : chance.toFixed(2)}%</div></div>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Выигрыш</div><div className="font-extrabold text-volt truncate">{fmt(Number(bet) * t)}</div></div>
        </div>
        <Dock><button onClick={go} disabled={busy} className="btn-volt py-4 text-lg">Играть</button></Dock>
        <p className="text-xs text-ink-mute">Выпадает случайный множитель. Если он не меньше цели, ставка умножается на цель. Преимущество казино 1%.</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {hist.map((h, i) => <span key={i} className={`chip shrink-0 ${h.ok ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-400'}`}>{h.r.toFixed(2)}x</span>)}
      </div>
      <div className="relative stage-min sm:min-h-[380px] grid place-items-center overflow-hidden">
        <div className="absolute inset-0 opacity-60" style={{ background: win === true ? 'radial-gradient(circle at 50% 50%, rgb(var(--volt) / .25), transparent 60%)' : win === false ? 'radial-gradient(circle at 50% 50%, rgb(239 68 68 / .18), transparent 60%)' : 'radial-gradient(circle at 50% 50%, rgb(255 255 255 / .04), transparent 60%)' }} />
        <div className="relative text-center">
          <div key={hist.length} className={`text-7xl sm:text-9xl font-extrabold tabular-nums tracking-tight transition-colors ${win === true ? 'text-volt drop-shadow-[0_0_30px_rgb(var(--volt)/.6)]' : win === false ? 'text-loss' : 'text-white'} ${win === false ? 'shake' : ''}`}>
            {shown.toFixed(2)}x
          </div>
          <div className="mt-4 text-ink-mute font-bold">Цель: <span className="text-white">{t.toFixed(2)}x</span></div>
          {win === true && <div className="pop mt-4 chip bg-volt text-ink-950 text-base inline-block">+{fmt(paid)}</div>}
        </div>
      </div>
    </GameLayout>
  )
}
