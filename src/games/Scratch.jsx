import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Ticket, Crown, Gem, Star, Bell, Cherry, Clover, Eraser } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, shuffle, betError } from '../lib/format'

// Three of a kind wins. Chances sum to 26.5%, RTP 95%.
export const SYMS = [
  { id: 'crown', I: Crown, mult: 50, p: 0.005, c: '#FACC15' },
  { id: 'gem', I: Gem, mult: 10, p: 0.02, c: '#38bdf8' },
  { id: 'star', I: Star, mult: 5, p: 0.04, c: '#a855f7' },
  { id: 'bell', I: Bell, mult: 2, p: 0.1, c: '#f97316' },
  { id: 'cherry', I: Cherry, mult: 1, p: 0.1, c: '#ef4444' },
  { id: 'clover', I: Clover, mult: 0, p: 0, c: '#22c55e' },
]
const byId = Object.fromEntries(SYMS.map((s) => [s.id, s]))

/** 3×3 card: the winning symbol (if any) appears exactly 3 times, every other symbol at most twice. */
function makeCard() {
  const r = rand()
  let acc = 0, win = null
  for (const s of SYMS) { acc += s.p; if (r < acc) { win = s.id; break } }
  const cells = win ? [win, win, win] : []
  const pool = shuffle(SYMS.filter((s) => s.id !== win).flatMap((s) => [s.id, s.id]))
  while (cells.length < 9) cells.push(pool.pop())
  return { cells: shuffle(cells), win }
}

export default function Scratch() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [card, setCard] = useState(null)
  const [stake, setStake] = useState(0)
  const [done, setDone] = useState(false)
  const [pct, setPct] = useState(0)
  const cv = useRef(null)
  const drawing = useRef(false)
  const last = useRef(null)
  const settled = useRef(false)

  const cover = () => {
    const c = cv.current; if (!c) return
    const W = c.clientWidth, H = c.clientHeight, dpr = devicePixelRatio || 1
    c.width = W * dpr; c.height = H * dpr
    const x = c.getContext('2d'); x.scale(dpr, dpr)
    const g = x.createLinearGradient(0, 0, W, H)
    g.addColorStop(0, '#9ca3af'); g.addColorStop(0.45, '#e5e7eb'); g.addColorStop(0.55, '#d1d5db'); g.addColorStop(1, '#6b7280')
    x.fillStyle = g; x.fillRect(0, 0, W, H)
    x.globalAlpha = 0.12; x.fillStyle = '#000'
    for (let i = 0; i < 700; i++) x.fillRect(Math.random() * W, Math.random() * H, 2, 2)
    x.globalAlpha = 1
    x.fillStyle = '#374151'; x.font = '900 28px Manrope'; x.textAlign = 'center'
    x.fillText('СОТРИ МЕНЯ', W / 2, H / 2 + 4)
    x.font = '700 13px Manrope'; x.fillText('найди 3 одинаковых символа', W / 2, H / 2 + 28)
    x.globalCompositeOperation = 'destination-out'
  }

  useEffect(() => { if (card) { cover(); setPct(0) } }, [card])

  const finish = () => {
    if (settled.current || !card) return
    settled.current = true; setDone(true)
    round.finish()
  }
  const measure = () => {
    const c = cv.current; if (!c) return
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data
    let clear = 0, n = 0
    for (let i = 3; i < d.length; i += 4 * 40) { n++; if (d[i] < 20) clear++ }
    const p = clear / n; setPct(p)
    if (p > 0.6) finish()
  }
  const scratch = (e) => {
    if (!drawing.current || done) return
    const c = cv.current, r = c.getBoundingClientRect()
    const p = { x: e.clientX - r.left, y: e.clientY - r.top }
    const x = c.getContext('2d')
    x.lineWidth = 44; x.lineCap = 'round'; x.lineJoin = 'round'
    x.beginPath(); x.moveTo(last.current?.x ?? p.x, last.current?.y ?? p.y); x.lineTo(p.x, p.y); x.stroke()
    x.beginPath(); x.arc(p.x, p.y, 22, 0, 7); x.fill()
    last.current = p
  }

  const buy = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    settled.current = false; setDone(false); setStake(s)
    const next = makeCard()
    round.open(() => settle({ game: 'Скретч-карты', bet: s, mult: next.win ? byId[next.win].mult : 0 }))
    setCard(next)
  }
  const revealAll = () => { const c = cv.current; c.getContext('2d').clearRect(0, 0, c.width, c.height); finish() }
  const active = card && !done
  const winSym = card?.win && byId[card.win]

  return (
    <GameLayout title="Скретч-карты" icon={Ticket} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={active} label="Цена карты" />
        <Dock>{active
          ? <button onClick={revealAll} className="btn-ghost py-4 text-lg"><Eraser size={18} /> Стереть всё</button>
          : <button onClick={buy} className="btn-volt py-4 text-lg">Купить карту</button>}</Dock>
        <div className="space-y-1.5">
          <div className="label">Выплаты за 3 одинаковых</div>
          {SYMS.filter((s) => s.mult).map(({ id, I, mult, c, p }) => (
            <div key={id} className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 border ${done && card?.win === id ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-950'}`}>
              {[0, 1, 2].map((k) => <I key={k} size={16} style={{ color: c }} />)}
              <span className="ml-auto font-extrabold tabular-nums text-sm">{mult}x</span>
              <span className="text-[10px] text-ink-mute w-10 text-right">{(p * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </>}>
      <div className="flex flex-col items-center justify-center stage-min sm:min-h-[440px] gap-4">
        {!card ? (
          <div className="text-center text-ink-mute"><Ticket size={64} className="mx-auto text-volt/40 mb-3" />Купите карту и сотрите защитный слой мышкой или пальцем</div>
        ) : (
          <div className="relative rounded-3xl p-3 sm:p-5 bg-gradient-to-br from-volt to-volt-deep shadow-volt w-full stage-w sm:max-w-[420px]">
            <div className="flex justify-between items-center mb-3 max-sm:mb-2 text-ink-950">
              <span className="font-black tracking-widest">LARP·SCRATCH</span>
              <span className="font-extrabold tabular-nums">{fmt(stake)}</span>
            </div>
            <div className="relative rounded-2xl overflow-hidden bg-ink-950 select-none touch-none">
              <div className="grid grid-cols-3 gap-2 p-3">
                {card.cells.map((id, i) => {
                  const s = byId[id], hit = done && id === card.win
                  return (
                    <div key={i} className={`aspect-square rounded-xl grid place-items-center border ${hit ? 'border-volt bg-volt/15 win-glow' : 'border-ink-line bg-ink-800'}`}>
                      <s.I size={44} style={{ color: s.c }} className={hit ? 'pop' : ''} />
                    </div>
                  )
                })}
              </div>
              <canvas ref={cv} className={`absolute inset-0 w-full h-full cursor-crosshair transition-opacity duration-500 ${done ? 'opacity-0 pointer-events-none' : ''}`}
                onPointerDown={(e) => { drawing.current = true; last.current = null; e.currentTarget.setPointerCapture(e.pointerId); scratch(e) }}
                onPointerMove={scratch}
                onPointerUp={() => { drawing.current = false; measure() }}
                onPointerLeave={() => { if (drawing.current) { drawing.current = false; measure() } }} />
            </div>
            {!done && <div className="mt-2 h-1.5 rounded bg-ink-950/30 overflow-hidden"><div className="h-full bg-ink-950 transition-all" style={{ width: `${Math.min(100, pct / 0.6 * 100)}%` }} /></div>}
          </div>
        )}
        {done && <div className="pop text-2xl font-extrabold">{winSym ? <span className="text-volt">Три одинаковых! {winSym.mult}x · +{fmt(stake * winSym.mult)}</span> : <span className="text-loss">Без выигрыша</span>}</div>}
      </div>
    </GameLayout>
  )
}
