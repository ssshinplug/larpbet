import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Bomb } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { fmt, defaultBet, shuffle, betError } from '../lib/format'

const COLORS = ['#ef4444', '#3b82f6', '#22c55e', '#facc15', '#f97316', '#a855f7', '#e4e4e7', '#06b6d4']
const COUNTS = [4, 6, 8]
const TIME = 40
const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r }
export const defuseMult = (n, b, k) => (k ? (0.97 * C(n, k)) / C(n - b, k) : 1)

export default function Defuse() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [n, setN] = useState(6)
  const [b, setB] = useState(1)
  const [live, setLive] = useState(null) // wire index → true if it's live (explodes)
  const [cut, setCut] = useState([])
  const [state, setState] = useState('idle') // idle | play | boom | done
  const [stake, setStake] = useState(0)
  const [left, setLeft] = useState(TIME)
  const [boomAt, setBoomAt] = useState(null)
  const iv = useRef(0)
  useEffect(() => () => clearInterval(iv.current), [])

  const playing = state === 'play'
  const k = cut.length
  const cur = defuseMult(n, b, k)

  const finish = () => { clearInterval(iv.current); setState('done'); round.finish() }
  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const idx = shuffle([...Array(n).keys()]).slice(0, b)
    setLive(Array.from({ length: n }, (_, i) => idx.includes(i)))
    setCut([]); setBoomAt(null); setStake(s); setState('play'); setLeft(TIME)
    round.open(() => settle({ game: 'Defuse', bet: s, mult: 1 }))
    clearInterval(iv.current)
    let l = TIME
    iv.current = setInterval(() => {
      l -= 1; setLeft(l)
      if (l <= 0) {
        toast({ type: 'info', title: 'Время вышло', msg: 'Сапёры забрали бомбу, выигрыш зафиксирован' })
        finish()
      }
    }, 1000)
  }
  const snip = (i) => {
    if (!playing || cut.includes(i)) return
    if (live[i]) { setCut((c) => [...c, i]); setBoomAt(i); clearInterval(iv.current); setState('boom'); round.open(null); settle({ game: 'Defuse', bet: stake, mult: 0 }); return }
    const next = [...cut, i]; setCut(next)
    round.open(() => settle({ game: 'Defuse', bet: stake, mult: defuseMult(n, b, next.length) }))
    if (next.length === n - b) finish()
  }
  const cashout = () => { if (playing && k) finish() }

  const ended = state === 'boom' || state === 'done'
  const H = 300, top = 70, gap = (H - top - 30) / Math.max(1, n - 1)

  return (
    <GameLayout title="Defuse" icon={Bomb} badge="CS"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={playing} />
        <div>
          <div className="label mb-1.5">Проводов</div>
          <div className="grid grid-cols-3 gap-1.5">{COUNTS.map((c) => <button key={c} disabled={playing} onClick={() => { setN(c); setB((x) => Math.min(x, c - 1)); setState('idle'); setLive(null); setCut([]) }} className={`btn py-2 text-sm ${n === c ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{c}</button>)}</div>
        </div>
        <div>
          <div className="label mb-1.5">Опасных проводов: {b}</div>
          <input type="range" min="1" max={n - 1} value={b} disabled={playing} onChange={(e) => { setB(Number(e.target.value)); setState('idle'); setLive(null); setCut([]) }} className="w-full accent-[rgb(var(--volt))]" />
        </div>
        <Dock>{playing
          ? <button onClick={cashout} disabled={!k} className="btn-volt py-4 text-lg">Забрать {fmt(stake * cur)}</button>
          : <button onClick={start} className="btn-volt py-4 text-lg">Заложить бомбу</button>}</Dock>
        <div className="flex flex-wrap gap-1">
          {Array.from({ length: n - b }).map((_, i) => <span key={i} className={`chip ${i < k ? 'bg-volt text-ink-950' : 'bg-ink-800 text-ink-mute'}`}>{defuseMult(n, b, i + 1).toFixed(2)}x</span>)}
        </div>
        <p className="text-xs text-ink-mute">Режьте провода по одному. Безопасный провод повышает икс, опасный — взрыв. Через {TIME} секунд бомбу заберут сапёры, и выигрыш зафиксируется сам.</p>
      </>}>
      <div className={`relative flex flex-col items-center justify-center stage-min sm:min-h-[440px] ${state === 'boom' ? 'shake' : ''}`}>
        <svg viewBox={`0 0 420 ${H + 20}`} className="w-full stage-w sm:max-w-[560px]">
          {/* C4 block */}
          <rect x="60" y="10" width="300" height={H} rx="10" fill="#57534e" stroke="#292524" strokeWidth="4" />
          {[0, 1, 2].map((i) => <rect key={i} x={72 + i * 96} y="20" width="84" height={H - 20} rx="6" fill="#a8a29e" stroke="#44403c" strokeWidth="2" />)}
          <rect x="60" y="22" width="300" height="8" fill="#1c1917" /><rect x="60" y={H - 12} width="300" height="8" fill="#1c1917" />
          {/* LCD */}
          <rect x="140" y="30" width="140" height="34" rx="4" fill="#0b0b0d" stroke="#292524" strokeWidth="3" />
          <text x="210" y="56" textAnchor="middle" fontFamily="monospace" fontWeight="700" fontSize="24" fill={state === 'boom' ? '#ef4444' : left <= 10 && playing ? '#ef4444' : '#22c55e'}>
            {state === 'boom' ? 'BOOM' : `00:${String(Math.max(0, left)).padStart(2, '0')}`}
          </text>
          <circle cx="300" cy="47" r="6" fill={playing ? (left % 2 ? '#ef4444' : '#450a0a') : '#450a0a'} />
          {/* terminals */}
          <rect x="40" y={top - 10} width="24" height={H - top - 10} rx="4" fill="#27272a" />
          <rect x="356" y={top - 10} width="24" height={H - top - 10} rx="4" fill="#27272a" />
          {/* wires */}
          {Array.from({ length: n }).map((_, i) => {
            const y = top + i * gap
            const isCut = cut.includes(i)
            const reveal = ended && live
            const col = COLORS[i % COLORS.length]
            const d = (x0, x1) => `M${x0} ${y} C ${x0 + 50} ${y - 22}, ${x1 - 50} ${y + 22}, ${x1} ${y}`
            return (
              <g key={i} onClick={() => snip(i)} className={playing && !isCut ? 'cursor-pointer' : ''}>
                <path d={d(52, 368)} stroke="transparent" strokeWidth="22" fill="none" />
                {isCut ? <>
                  <path d={`M52 ${y} C 100 ${y - 22}, 160 ${y + 10}, 196 ${y + 8}`} stroke={col} strokeWidth="7" fill="none" strokeLinecap="round" />
                  <path d={`M224 ${y + 8} C 260 ${y + 10}, 318 ${y + 22}, 368 ${y}`} stroke={col} strokeWidth="7" fill="none" strokeLinecap="round" />
                  <text x="210" y={y + 14} textAnchor="middle" fontSize="14">{boomAt === i ? '💥' : '✂️'}</text>
                </> : <path d={d(52, 368)} stroke={col} strokeWidth="7" fill="none" strokeLinecap="round" className={playing ? 'hover:brightness-125' : ''} style={{ filter: playing ? `drop-shadow(0 0 4px ${col})` : undefined }} />}
                {reveal && !isCut && <text x="384" y={y + 5} fontSize="13" fontWeight="800" fill={live[i] ? '#ef4444' : '#22c55e'}>{live[i] ? '✕' : '✓'}</text>}
                <circle cx="52" cy={y} r="5" fill="#d4d4d8" /><circle cx="368" cy={y} r="5" fill="#d4d4d8" />
              </g>
            )
          })}
        </svg>
        {state === 'boom' && <div className="absolute inset-0 pointer-events-none" style={{ animation: 'boomFlash .9s ease-out forwards', background: 'radial-gradient(circle, #fff 0%, #f97316 35%, transparent 70%)' }} />}
        <div className="mt-3 max-sm:mt-1 text-2xl max-sm:text-lg text-center font-extrabold tabular-nums">
          {state === 'boom' ? <span className="text-loss">Взрыв! −{fmt(stake)}</span> : state === 'done' ? <span className="text-volt">Обезврежено · {cur.toFixed(2)}x · +{fmt(stake * cur)}</span> : playing ? <span>{cur.toFixed(2)}x</span> : <span className="text-ink-mute text-base">Выберите число проводов и опасных среди них</span>}
        </div>
        <style>{'@keyframes boomFlash{0%{opacity:0;transform:scale(.4)}15%{opacity:1}100%{opacity:0;transform:scale(1.6)}}'}</style>
      </div>
    </GameLayout>
  )
}
