import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { CircleDot, Trash2 } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { randInt, rand, roundM, fmt, toDisp, fromDisp, dispLabel, defaultBet, betError } from '../lib/format'

// 15 sectors: 0 green, 1–7 red, 8–14 black, interleaved
const WHEEL = [0, 1, 8, 2, 9, 3, 10, 4, 11, 5, 12, 6, 13, 7, 14]
const colorOf = (n) => (n === 0 ? 'green' : n <= 7 ? 'red' : 'black')
const PAYOUT = { red: 2, black: 2, green: 14 }
const STYLE = {
  red: { bg: 'bg-gradient-to-b from-red-500 to-red-700', ring: 'ring-red-400', name: 'Красное' },
  black: { bg: 'bg-gradient-to-b from-zinc-700 to-zinc-900', ring: 'ring-zinc-400', name: 'Чёрное' },
  green: { bg: 'bg-gradient-to-b from-green-500 to-green-700', ring: 'ring-green-400', name: 'Зелёное' },
}
const TILE = 84, GAP = 6, STEP = TILE + GAP, REPS = 10

export default function Roulette() {
  const { placeBet, credit } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [chip, setChip] = useState(defaultBet)
  const [bets, setBets] = useState({ red: 0, black: 0, green: 0 })
  const [hist, setHist] = useState(() => Array.from({ length: 15 }, () => WHEEL[randInt(0, 14)]))
  const [spinning, setSpinning] = useState(false)
  const [offset, setOffset] = useState(0)
  const [anim, setAnim] = useState(false)
  const [last, setLast] = useState(null)
  const wrap = useRef(null)
  const [w, setW] = useState(800)
  const pos = useRef(2 * 15 + 7) // current centered tile index

  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])
  const xFor = (idx, jitter = 0) => w / 2 - (idx * STEP + TILE / 2) - jitter

  useEffect(() => { setOffset(xFor(pos.current)) }, [w])

  const add = (c) => {
    const a = Number(chip)
    if (spinning) return
    if (!placeBet(a)) return toast(betError(a))
    const next = { ...bets, [c]: roundM(bets[c] + a) }
    round.open(() => credit(next.red + next.black + next.green)) // chips left on the table go back to the balance
    setBets(next)
  }
  const clear = () => { const t = bets.red + bets.black + bets.green; round.open(null); if (t) credit(t); setBets({ red: 0, black: 0, green: 0 }) }

  const spin = () => {
    const total = bets.red + bets.black + bets.green
    if (!total) return toast({ type: 'info', title: 'Сначала сделайте ставку на цвет' })
    const n = WHEEL[randInt(0, 14)]
    const target = 7 * 15 + WHEEL.indexOf(n)
    const jitter = (rand() - 0.5) * (TILE * 0.8)
    const payout = bets[colorOf(n)] * PAYOUT[colorOf(n)]
    round.open(() => settle({ game: 'Рулетка', bet: total, mult: payout / total }))
    pos.current = target // a resize during the spin must keep this landing place
    setSpinning(true); setLast(null); setAnim(true)
    setOffset(xFor(target, jitter))
    setTimeout(() => {
      setHist((h) => [n, ...h].slice(0, 15)); setLast(n)
      round.finish()
      setBets({ red: 0, black: 0, green: 0 })
      // snap back to an equivalent tile so the strip never runs out
      setTimeout(() => { setAnim(false); pos.current = 2 * 15 + WHEEL.indexOf(n); setOffset(xFor(pos.current, jitter)); setSpinning(false) }, 900)
    }, 5600)
  }

  const tiles = Array.from({ length: 15 * REPS }, (_, i) => WHEEL[i % 15])
  const total = bets.red + bets.black + bets.green

  return (
    <GameLayout title="Рулетка" icon={CircleDot} badge="2x · 2x · 14x"
      controls={<>
        <BetControls value={chip} onChange={setChip} disabled={spinning} label="Фишка" />
        <div className="grid grid-cols-4 gap-1.5">{[1, 10, 100, 1000].map((v) => <button key={v} disabled={spinning} onClick={() => setChip(fromDisp(v))} className={`btn py-1.5 max-sm:py-2.5 text-xs ${Math.abs(toDisp(chip) - v) < 1e-6 ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{dispLabel(v)}</button>)}</div>
        <div className="flex items-center justify-between text-sm"><span className="label">На столе</span><span className="font-extrabold">{fmt(total)}</span></div>
        <Dock><button onClick={spin} disabled={spinning || !total} className="btn-volt py-4 text-lg">{spinning ? 'Крутится…' : 'Крутить'}</button></Dock>
        <button onClick={clear} disabled={spinning || !total} className="btn-ghost py-2 text-sm"><Trash2 size={14} /> Снять ставки</button>
      </>}>
      <div className="flex items-center gap-2 mb-4 max-sm:mb-2 overflow-x-auto pb-1">
        <span className="label shrink-0">Последние 15</span>
        {hist.map((n, i) => <span key={hist.length - i + '-' + n + '-' + i} className={`pop shrink-0 h-7 w-7 rounded-full grid place-items-center text-[11px] font-extrabold ${STYLE[colorOf(n)].bg}`}>{n}</span>)}
      </div>

      <div ref={wrap} className="relative h-[120px] rounded-2xl bg-ink-950 border border-ink-line overflow-hidden">
        <div className="absolute top-[18px] left-0 flex gap-[6px] will-change-transform"
          style={{ transform: `translateX(${offset}px)`, transition: anim ? 'transform 5.5s cubic-bezier(.08,.6,.12,1)' : 'none' }}>
          {tiles.map((n, i) => (
            <div key={i} className={`shrink-0 h-[84px] w-[84px] rounded-xl grid place-items-center text-2xl font-extrabold border border-white/10 ${STYLE[colorOf(n)].bg}`}>
              {n === 0 ? <span className="text-3xl">◆</span> : n}
            </div>
          ))}
        </div>
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink-950 to-transparent pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink-950 to-transparent pointer-events-none" />
        <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-[3px] bg-volt shadow-[0_0_16px_rgb(var(--volt))]" />
        <div className="absolute left-1/2 -translate-x-1/2 top-0 border-x-[9px] border-x-transparent border-t-[12px] border-t-volt" />
        <div className="absolute left-1/2 -translate-x-1/2 bottom-0 border-x-[9px] border-x-transparent border-b-[12px] border-b-volt" />
      </div>

      <div className="h-12 max-sm:h-10 grid place-items-center">
        {last != null && <div className="pop text-lg font-extrabold">Выпало <span className={colorOf(last) === 'red' ? 'text-red-400' : colorOf(last) === 'green' ? 'text-green-400' : 'text-zinc-300'}>{last} · {STYLE[colorOf(last)].name}</span></div>}
      </div>

      <div className="grid grid-cols-3 gap-3 max-sm:gap-1.5">
        {['red', 'green', 'black'].map((c) => (
          <button key={c} onClick={() => add(c)} disabled={spinning}
            className={`group relative min-w-0 rounded-2xl p-4 max-sm:p-2.5 text-left border border-ink-line bg-ink-800 transition hover:-translate-y-0.5 hover:border-volt/60 disabled:opacity-60 ${last != null && colorOf(last) === c ? 'win-glow' : ''}`}>
            <div className="flex items-center justify-between max-sm:flex-wrap max-sm:gap-1.5">
              <div className="flex items-center gap-2 max-sm:gap-1.5 max-sm:text-sm"><span className={`h-6 w-6 max-sm:h-4 max-sm:w-4 rounded-md ${STYLE[c].bg}`} /><span className="font-extrabold">{STYLE[c].name}</span></div>
              <span className="chip bg-ink-950 text-volt">{PAYOUT[c]}x</span>
            </div>
            <div className="mt-3 max-sm:mt-2 text-xs text-ink-mute">Ваша ставка</div>
            <div className="text-xl max-sm:text-sm font-extrabold tabular-nums truncate">{fmt(bets[c])}</div>
            <div className="text-xs text-ink-mute mt-1 max-sm:hidden">Нажмите, чтобы добавить {fmt(Number(chip) || 0)}</div>
          </button>
        ))}
      </div>
    </GameLayout>
  )
}
