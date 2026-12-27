import Dock from '../components/Dock'
import { useRef, useState } from 'react'
import { Dices, ArrowUpDown } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import NumField from '../components/NumField'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, clamp, fmt, defaultBet, betError } from '../lib/format'

export default function Dice() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [target, setTarget] = useState(50)
  const [over, setOver] = useState(true)
  const [roll, setRoll] = useState(null)
  const [shown, setShown] = useState(null)
  const [win, setWin] = useState(null)
  const [busy, setBusy] = useState(false)
  const [hist, setHist] = useState([])
  const raf = useRef(0)

  const chance = over ? 100 - target : target
  const mult = 99 / chance

  const setChance = (v) => { const c = clamp(v, 2, 98); setWin(null); setTarget(Math.round((over ? 100 - c : c) * 100) / 100) }

  const go = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const r = Math.floor(rand() * 10001) / 100 // 0.00 – 100.00
    const ok = over ? r > target : r < target
    round.open(() => settle({ game: 'Dice', bet: s, mult: ok ? mult : 0 }))
    setBusy(true); setWin(null)
    const t0 = performance.now(), from = shown ?? 50
    const step = (now) => {
      const u = Math.min(1, (now - t0) / 650), e = 1 - (1 - u) ** 3
      setShown(from + (r - from) * e)
      if (u < 1) raf.current = requestAnimationFrame(step)
      else {
        setRoll(r); setShown(r); setWin(ok); setBusy(false)
        setHist((h) => [{ r, ok }, ...h].slice(0, 16))
        round.finish()
      }
    }
    raf.current = requestAnimationFrame(step)
  }

  return (
    <GameLayout title="Dice" icon={Dices} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div className="grid grid-cols-2 gap-2">
          <div><div className="label mb-1.5">Множитель</div><NumField aria-label="Множитель" step="0.01" min="1.0102" max="49.5" value={mult.toFixed(4)} disabled={busy} onValue={(m) => m > 1 && setChance(99 / m)} /></div>
          <div><div className="label mb-1.5">Шанс, %</div><NumField aria-label="Шанс, %" step="0.01" min="2" max="98" value={chance.toFixed(2)} disabled={busy} onValue={(c) => c > 0 && setChance(c)} /></div>
        </div>
        <Dock><button onClick={go} disabled={busy} className="btn-volt py-4 text-lg">Бросить</button></Dock>
        <div className="text-xs text-ink-mute">Выигрыш: <span className="text-volt font-bold">{fmt(Number(bet) * mult)}</span> · преимущество казино 1%</div>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {hist.map((h, i) => <span key={i} className={`chip shrink-0 ${h.ok ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-400'}`}>{h.r.toFixed(2)}</span>)}
      </div>
      <div className="flex flex-col justify-center stage-min sm:min-h-[380px] px-2 sm:px-8">
        <div className={`text-center text-7xl sm:text-8xl font-extrabold tabular-nums mb-10 max-sm:mb-4 transition ${win === true ? 'text-volt' : win === false ? 'text-loss' : 'text-white'}`}>
          {(shown ?? 50).toFixed(2)}
        </div>
        <div className="relative pt-8">
          {roll != null && !busy && win != null && (
            <div className="absolute top-0 -translate-x-1/2 transition-all duration-300" style={{ left: `${shown}%` }}>
              <div className={`pop chip ${win ? 'bg-volt text-ink-950' : 'bg-loss text-white'}`}>{roll.toFixed(2)}</div>
            </div>
          )}
          <div className="relative h-4 rounded-full overflow-hidden flex">
            <div className={over ? 'bg-loss/80' : 'bg-volt'} style={{ width: `${target}%` }} />
            <div className={over ? 'bg-volt' : 'bg-loss/80'} style={{ width: `${100 - target}%` }} />
          </div>
          <input type="range" min="2" max="98" step="1" value={target} disabled={busy} onChange={(e) => { setWin(null); setTarget(Number(e.target.value)) }}
            className="absolute inset-x-0 bottom-[-6px] w-full opacity-0 cursor-pointer h-8" aria-label="Порог" />
          <div className="absolute -translate-x-1/2 bottom-[-10px] h-8 w-8 rounded-lg bg-white border-4 border-ink-950 shadow-lg pointer-events-none" style={{ left: `${target}%` }} />
          <div className="flex justify-between text-xs text-ink-mute mt-7 font-bold">{[0, 25, 50, 75, 100].map((n) => <span key={n}>{n}</span>)}</div>
        </div>
        <div className="grid grid-cols-3 gap-2 mt-8 max-sm:mt-5">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3 max-sm:p-2"><div className="label">{over ? 'Больше чем' : 'Меньше чем'}</div><div className="font-extrabold">{target.toFixed(2)}</div></div>
          <button onClick={() => { setWin(null); setOver(!over); setTarget(Math.round((100 - target) * 100) / 100) }} disabled={busy} className="btn-ghost"><ArrowUpDown size={16} /> {over ? 'Больше' : 'Меньше'}</button>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3 max-sm:p-2"><div className="label">Выплата</div><div className="font-extrabold text-volt">{mult.toFixed(4)}x</div></div>
        </div>
      </div>
    </GameLayout>
  )
}
