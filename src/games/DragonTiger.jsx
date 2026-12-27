import Dock from '../components/Dock'
import { useRef, useState } from 'react'
import { Flame } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import PlayingCard, { randomCard, RANKS } from '../components/PlayingCard'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

// Ranks: A lowest, K highest. Suits don't matter. On a tie, Dragon/Tiger bets get half back.
const ZONES = [
  { id: 'd', name: 'Дракон', pay: 2, color: '#ef4444' },
  { id: 'tie', name: 'Ничья', pay: 12, color: '#22c55e' },
  { id: 't', name: 'Тигр', pay: 2, color: '#f59e0b' },
]

export default function DragonTiger() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [zone, setZone] = useState('d')
  const [cards, setCards] = useState({ d: null, t: null })
  const [open, setOpen] = useState({ d: false, t: false })
  const [res, setRes] = useState(null) // { out, mult, stake }
  const [busy, setBusy] = useState(false)
  const [hist, setHist] = useState([])
  const tm = useRef([])

  const deal = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    tm.current.forEach(clearTimeout)
    const d = randomCard(rand), t = randomCard(rand)
    const out = d.rank > t.rank ? 'd' : t.rank > d.rank ? 't' : 'tie'
    const z = ZONES.find((x) => x.id === zone)
    const mult = out === zone ? z.pay : out === 'tie' ? 0.5 : 0
    round.open(() => settle({ game: 'Dragon Tiger', bet: s, mult }))
    setBusy(true); setRes(null); setOpen({ d: false, t: false })
    setCards({ d, t })
    tm.current = [
      setTimeout(() => setOpen({ d: true, t: false }), 600),
      setTimeout(() => setOpen({ d: true, t: true }), 1300),
      setTimeout(() => {
        setRes({ out, mult, stake: s }); setBusy(false); setHist((h) => [out, ...h].slice(0, 30))
        round.finish()
      }, 1900),
    ]
  }

  const Side = ({ id, title, color }) => (
    <div className={`flex-1 min-w-0 rounded-2xl border p-4 max-sm:px-1 max-sm:py-2 flex flex-col items-center gap-3 transition ${res?.out === id ? 'border-volt win-glow' : res ? 'border-ink-line opacity-60' : 'border-ink-line'}`}
      style={{ background: `radial-gradient(ellipse at 50% 0%, ${color}33, transparent 70%)` }}>
      <div className="text-2xl max-sm:text-lg font-black tracking-wider" style={{ color }}>{title}</div>
      <PlayingCard card={cards[id]} hidden={!open[id]} size="lg" glow={res?.out === id} />
      <div className="label h-4">{open[id] && cards[id] ? `Номинал ${RANKS[cards[id].rank - 1]}` : ''}</div>
    </div>
  )

  return (
    <GameLayout title="Dragon Tiger" icon={Flame} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Ставка на</div>
          <div className="grid grid-cols-3 gap-1.5">{ZONES.map((z) => (
            <button key={z.id} disabled={busy} onClick={() => setZone(z.id)} className={`btn py-2.5 flex-col gap-0 text-sm ${zone === z.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>
              {z.name}<span className="text-[11px] opacity-70">{z.pay}x</span>
            </button>
          ))}</div>
        </div>
        <Dock><button onClick={deal} disabled={busy} className="btn-volt py-4 text-lg">Раздать</button></Dock>
        <p className="text-xs text-ink-mute">Открываются две карты, побеждает старшая (туз младший, король старший). При ничьей ставка на Дракона или Тигра возвращается наполовину.</p>
      </>}>
      <div className="flex flex-wrap gap-1 pb-3 min-h-[30px]">
        {hist.map((h, i) => <span key={i} className="h-5 w-5 rounded-full text-[9px] font-black grid place-items-center text-ink-950" style={{ background: ZONES.find((z) => z.id === h).color }}>{h === 'd' ? 'D' : h === 't' ? 'T' : '='}</span>)}
      </div>
      <div className="flex gap-2 sm:gap-6 items-stretch sm:min-h-[340px]">
        <Side id="d" title="ДРАКОН" color="#ef4444" />
        <div className="self-center text-center">
          <div className="text-3xl max-sm:text-xl font-black text-ink-mute">VS</div>
          <div className="label mt-1">ничья {ZONES[1].pay}x</div>
        </div>
        <Side id="t" title="ТИГР" color="#f59e0b" />
      </div>
      {res && <div className="pop text-center mt-4 max-sm:mt-2 text-2xl max-sm:text-base font-extrabold">
        {res.out === 'tie' ? 'Ничья!' : res.out === 'd' ? 'Победил Дракон' : 'Победил Тигр'}
        <span className={`ml-2 ${res.mult > 1 ? 'text-volt' : res.mult ? 'text-zinc-300' : 'text-loss'}`}>
          {res.mult > 1 ? `+${fmt(res.stake * res.mult)}` : res.mult ? `возврат ${fmt(res.stake * res.mult)}` : 'мимо'}
        </span>
      </div>}
    </GameLayout>
  )
}
