import Dock from '../components/Dock'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Pickaxe } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'
import { SYMBOLS, LINES, spinGrid, evaluate, randomSymbol, symbolName } from './slotLogic'
import { sprites } from './sprites'

const Sym = ({ id, className = '' }) => {
  const s = sprites()
  return (
    <div className={`relative h-full w-full grid place-items-center ${className}`}>
      {(id === 'apple' || id === 'totem') && <div className="absolute inset-[12%] rounded-full bg-fuchsia-500/30 blur-md animate-pulse" />}
      <img src={s[id]} alt={symbolName(id)} draggable={false} className={`pixelated relative w-[86%]`} />
    </div>
  )
}

export function SlotArt() {
  const grid = [['diamond', 'gold', 'emerald'], ['apple', 'totem', 'iron'], ['netherite', 'diamond', 'cobble']]
  return (
    <div className="h-full w-full grid place-items-center bg-[radial-gradient(circle_at_50%_45%,rgb(var(--volt)/.25),transparent_60%)]">
      <div className="grid grid-cols-3 gap-1.5 p-2 rounded-lg bg-black/40 border-2 border-volt/40 w-[44%] -mt-10">
        {grid.flat().map((id, i) => <div key={i} className="aspect-square bg-[#2b2b31] rounded"><Sym id={id} /></div>)}
      </div>
    </div>
  )
}

const LINE_COLORS = ['#FACC15', '#22C55E', '#38BDF8', '#F97316', '#E879F9', '#A3E635', '#F43F5E', '#2DD4BF', '#FDE68A', '#C084FC']

export default function MineSlot() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [grid, setGrid] = useState(() => spinGrid(rand))
  const [strips, setStrips] = useState(null)
  const [moving, setMoving] = useState(false)
  const [result, setResult] = useState(null)
  const [showPay, setShowPay] = useState(false)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const spin = () => {
    if (strips) return
    const stake = Number(bet)
    if (!placeBet(stake)) return toast(betError(stake))
    const next = spinGrid(rand)
    const r = evaluate(next), mult = r.total / 10
    round.open(() => settle({ game: 'Block Fortune', bet: stake, mult, silent: mult > 0 && mult < 1 }))
    setResult(null)
    setStrips(grid.map((col, i) => [...col, ...Array.from({ length: 14 + i * 4 }, () => randomSymbol(rand)), ...next[i]]))
    setMoving(false)
    requestAnimationFrame(() => requestAnimationFrame(() => setMoving(true)))
    const dur = 900 + 4 * 260 + 80
    timers.current.push(setTimeout(() => {
      setGrid(next); setStrips(null); setMoving(false)
      setResult({ ...r, mult, stake })
      round.finish()
    }, dur))
  }

  useEffect(() => {
    const k = (e) => { if (e.code === 'Space' && e.target.tagName !== 'INPUT') { e.preventDefault(); spin() } }
    addEventListener('keydown', k); return () => removeEventListener('keydown', k)
  })

  const winCells = useMemo(() => new Set(result?.wins.flatMap((w) => w.cells) || []), [result])
  const big = result && result.mult >= 10

  return (
    <GameLayout title="Block Fortune" icon={Pickaxe} badge="5×3 · 10 линий"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={!!strips} />
        <div className="text-xs text-ink-mute">Ставка на линию: <span className="text-zinc-200 font-bold">{fmt(Number(bet) / 10)}</span></div>
        <Dock><button onClick={spin} disabled={!!strips} className="btn-volt py-4 text-lg tracking-wide">{strips ? 'Копаем…' : 'КРУТИТЬ'}</button></Dock>
        <button onClick={() => setShowPay((v) => !v)} className="btn-ghost py-2 text-sm">{showPay ? 'Скрыть' : 'Показать'} таблицу выплат</button>
        {showPay && (
          <div className="space-y-1.5 text-xs">
            {[...SYMBOLS].reverse().map((s) => (
              <div key={s.id} className="flex items-center gap-2 bg-ink-950 rounded-lg p-1.5">
                <div className="h-8 w-8 shrink-0"><Sym id={s.id} /></div>
                <span className="flex-1 font-semibold truncate">{s.name}</span>
                <span className="tabular-nums text-ink-mute">{s.pay[3]} · {s.pay[4]} · <b className="text-volt">{s.pay[5]}</b></span>
              </div>
            ))}
            <p className="text-ink-mute">Выплаты в ставках на линию за 3 · 4 · 5 символов слева направо. Тотем заменяет любой символ.</p>
          </div>
        )}
      </>}>
      <div className="font-pixel h-full flex flex-col items-center justify-center py-4 max-sm:py-2 bg-[radial-gradient(ellipse_at_top,rgb(var(--volt)/.12),transparent_60%)]">
        <div className="text-volt text-2xl sm:text-3xl tracking-wider mb-4 max-sm:mb-3 drop-shadow-[0_3px_0_#713f12]">BLOCK FORTUNE</div>
        <div className="relative p-2 sm:p-3 rounded-xl bg-[#1b1b1f] border-4 border-[#3f3f46] shadow-[inset_0_0_0_3px_#0b0b0d,0_0_0_3px_rgb(var(--volt))]">
          <div className="grid grid-cols-5 gap-1.5 sm:gap-2" style={{ '--c': 'clamp(40px, 13.5vw, 104px)' }}>
            {Array.from({ length: 5 }).map((_, reel) => (
              <div key={reel} className="relative overflow-hidden rounded-md bg-[#2b2b31]" style={{ width: 'var(--c)', height: 'calc(var(--c) * 3)' }}>
                {strips ? (
                  <div className="absolute inset-x-0 top-0"
                    style={{ height: `${strips[reel].length * 100 / 3}%`, transform: moving ? `translateY(${-(strips[reel].length - 3) / strips[reel].length * 100}%)` : 'translateY(0)', transition: moving ? `transform ${900 + reel * 260}ms cubic-bezier(.35,.05,.2,1.02)` : 'none', filter: moving ? 'blur(.4px)' : 'none' }}>
                    {strips[reel].map((id, i) => <div key={i} style={{ height: `${100 / strips[reel].length}%` }} className="p-1"><Sym id={id} /></div>)}
                  </div>
                ) : (
                  <div className="absolute inset-0 grid grid-rows-3">
                    {grid[reel].map((id, row) => {
                      const hit = winCells.has(`${reel}-${row}`)
                      return <div key={row} className={`p-1 m-0.5 rounded transition ${hit ? 'win-glow bg-volt/15' : result && result.wins.length ? 'opacity-40' : ''}`}><Sym id={id} className={hit ? 'pop' : ''} /></div>
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
          {result?.wins.length > 0 && !strips && (
            <svg className="absolute inset-2 sm:inset-3 pointer-events-none" viewBox="0 0 500 300" preserveAspectRatio="none">
              {result.wins.map((w) => (
                <polyline key={w.line} points={LINES[w.line].slice(0, w.count).map((row, reel) => `${reel * 100 + 50},${row * 100 + 50}`).join(' ')}
                  fill="none" stroke={LINE_COLORS[w.line]} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity=".9" />
              ))}
            </svg>
          )}
          {big && !strips && (
            <div className="absolute inset-0 grid place-items-center bg-black/50 rounded-lg pop pointer-events-none">
              <div className="text-center"><div className="text-4xl sm:text-5xl text-volt drop-shadow-[0_4px_0_#713f12]">{result.mult >= 50 ? 'MEGA WIN' : 'BIG WIN'}</div>
                <div className="text-2xl text-white mt-1">{fmt(result.stake * result.mult)}</div></div>
            </div>
          )}
        </div>
        <div className="mt-4 max-sm:mt-3 min-h-[56px] text-center font-sans">
          {result && (result.wins.length ? (
            <div className="fade-up">
              <div className="text-volt text-xl font-extrabold">+{fmt(result.stake * result.mult)} · {result.mult.toFixed(2)}x</div>
              <div className="text-xs text-ink-mute mt-1 flex flex-wrap justify-center gap-x-3">{result.wins.map((w) => <span key={w.line}><span style={{ color: LINE_COLORS[w.line] }}>●</span> Линия {w.line + 1}: {w.count}× {symbolName(w.sym)}</span>)}</div>
            </div>
          ) : <div className="text-ink-mute text-sm">Пусто. Копаем дальше<span className="max-sm:hidden"> (пробел — спин)</span></div>)}
          {!result && <div className="text-ink-mute text-sm max-sm:hidden">Пробел — быстрый спин</div>}
        </div>
      </div>
    </GameLayout>
  )
}
