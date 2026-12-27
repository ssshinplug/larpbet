import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Grid3x3, Shuffle, Trash2 } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, shuffle, plural, betError } from '../lib/format'

const N = 40, DRAW = 10, MAX_PICK = 10
const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = (r * (n - i)) / (i + 1); return r }
/** Paytable[picks][hits], solved so every row returns ~97%. */
export const PAYTABLE = Array.from({ length: MAX_PICK + 1 }, (_, n) => {
  if (!n) return [0]
  const P = Array.from({ length: n + 1 }, (_, k) => (C(n, k) * C(N - n, DRAW - k)) / C(N, DRAW))
  const th = Math.max(1, Math.ceil(n / 3))
  const w = P.map((_, k) => (k < th ? 0 : Math.pow(k === n && n > 4 ? 6 : 3.2, k - th)))
  const s = P.reduce((a, p, k) => a + p * w[k], 0)
  return w.map((x) => { const v = Math.min(10000, (x * 0.97) / s); return v >= 100 ? Math.round(v) : Math.round(v * 100) / 100 })
})
export const kenoProb = (n, k) => (C(n, k) * C(N - n, DRAW - k)) / C(N, DRAW)

export default function Keno() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [picks, setPicks] = useState([])
  const [drawn, setDrawn] = useState([])
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const toggle = (n) => {
    if (busy) return
    setDrawn([]); setLast(null)
    setPicks((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length >= MAX_PICK ? p : [...p, n]))
  }
  const auto = () => { if (busy) return; setDrawn([]); setLast(null); setPicks(shuffle([...Array(N).keys()].map((i) => i + 1)).slice(0, MAX_PICK)) }
  const play = () => {
    if (!picks.length) return toast({ type: 'info', title: 'Выберите от 1 до 10 чисел' })
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const out = shuffle([...Array(N).keys()].map((i) => i + 1)).slice(0, DRAW)
    const hits = out.filter((n) => picks.includes(n)).length
    const mult = PAYTABLE[picks.length][hits] || 0
    round.open(() => settle({ game: 'Keno', bet: s, mult }))
    setBusy(true); setDrawn([]); setLast(null)
    out.forEach((n, i) => timers.current.push(setTimeout(() => setDrawn((d) => [...d, n]), 140 * (i + 1))))
    timers.current.push(setTimeout(() => {
      setBusy(false); setLast({ hits, mult, stake: s })
      round.finish()
    }, 140 * DRAW + 250))
  }
  const row = PAYTABLE[picks.length] || [0]
  const hitsNow = drawn.filter((n) => picks.includes(n)).length

  return (
    <GameLayout title="Keno" icon={Grid3x3} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div className="grid grid-cols-2 gap-1.5">
          <button onClick={auto} disabled={busy} className="btn-ghost py-2 text-sm"><Shuffle size={14} /> Авто-выбор</button>
          <button onClick={() => { setPicks([]); setDrawn([]); setLast(null) }} disabled={busy} className="btn-ghost py-2 text-sm"><Trash2 size={14} /> Очистить</button>
        </div>
        <Dock><button onClick={play} disabled={busy} className="btn-volt py-4 text-lg">{busy ? 'Тираж…' : 'Играть'}</button></Dock>
        <div className="text-xs text-ink-mute">Выбрано <b className="text-white">{picks.length}</b> из {MAX_PICK}. Выпадает {DRAW} чисел из {N}. Возврат 97%.</div>
      </>}>
      <div className="grid grid-cols-8 gap-1.5 sm:gap-2 max-w-[680px] mx-auto">
        {Array.from({ length: N }, (_, i) => i + 1).map((n) => {
          const p = picks.includes(n), d = drawn.includes(n), hit = p && d
          return (
            <button key={n} onClick={() => toggle(n)}
              className={`relative aspect-square rounded-xl font-extrabold text-sm sm:text-lg border-b-4 transition
                ${hit ? 'bg-volt text-ink-950 border-volt-deep win-glow pop' : d ? 'bg-ink-700 text-loss border-ink-800' : p ? 'bg-volt/20 text-volt border-volt/50' : 'bg-ink-800 text-zinc-300 border-ink-950 hover:bg-ink-700'}`}>
              {n}
              {d && !hit && <span className="absolute inset-1.5 rounded-full border-2 border-loss/60 pop" />}
            </button>
          )
        })}
      </div>
      <div className="mt-4 max-w-[680px] mx-auto">
        {picks.length ? (
          <div className="flex gap-1 overflow-x-auto pb-1">
            {row.map((m, k) => (
              <div key={k} className={`flex-1 min-w-[54px] rounded-lg text-center py-1.5 border ${(last ? last.hits === k : busy && hitsNow === k) ? 'border-volt bg-volt/15' : 'border-ink-line bg-ink-950'}`}>
                <div className={`text-xs font-extrabold tabular-nums ${m ? 'text-volt' : 'text-ink-mute'}`}>{m ? `${m}x` : '—'}</div>
                <div className="text-[10px] text-ink-mute">{k} совп. · {(kenoProb(picks.length, k) * 100).toFixed(k > 6 ? 4 : 1)}%</div>
              </div>
            ))}
          </div>
        ) : <div className="text-center text-ink-mute text-sm py-3">Нажмите на числа, чтобы выбрать до 10 штук</div>}
        {last && <div className="pop text-center mt-3 text-xl font-extrabold">{last.hits} {plural(last.hits, 'совпадение', 'совпадения', 'совпадений')} · <span className={last.mult ? 'text-volt' : 'text-loss'}>{last.mult ? `${last.mult}x · +${fmt(last.stake * last.mult)}` : 'мимо'}</span></div>}
      </div>
    </GameLayout>
  )
}
