import Dock from '../components/Dock'
import { useState } from 'react'
import { ArrowUpDown, ArrowUp, ArrowDown, SkipForward } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import PlayingCard, { randomCard, RANKS } from '../components/PlayingCard'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

const EDGE = 0.99
// "Higher" = same or higher (strictly higher on an Ace); "Lower" = same or lower (strictly lower on a King).
const hiP = (r) => (r === 1 ? 12 / 13 : (14 - r) / 13)
const loP = (r) => (r === 13 ? 12 / 13 : r / 13)
const hiWin = (a, b) => (a === 1 ? b > a : b >= a)
const loWin = (a, b) => (a === 13 ? b < a : b <= a)

export default function HiLo() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [card, setCard] = useState(() => randomCard(rand))
  const [trail, setTrail] = useState([]) // [{card, dir, ok}]
  const [mult, setMult] = useState(1)
  const [stake, setStake] = useState(0)
  const [state, setState] = useState('idle') // idle | play | lost | won
  const [flip, setFlip] = useState(0)

  const playing = state === 'play'
  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    setStake(s); setMult(1); setTrail([]); setState('play')
    round.open(() => settle({ game: 'Hi-Lo', bet: s, mult: 1 }))
    setCard(randomCard(rand)); setFlip((f) => f + 1)
  }
  const guess = (dir) => {
    if (!playing) return
    const next = randomCard(rand)
    const ok = dir === 'hi' ? hiWin(card.rank, next.rank) : loWin(card.rank, next.rank)
    const p = dir === 'hi' ? hiP(card.rank) : loP(card.rank)
    setTrail((t) => [{ card, dir, ok }, ...t].slice(0, 12))
    setCard(next); setFlip((f) => f + 1)
    if (!ok) { setState('lost'); round.open(null); settle({ game: 'Hi-Lo', bet: stake, mult: 0 }); return }
    const m = Math.round(mult * (EDGE / p) * 100) / 100
    round.open(() => settle({ game: 'Hi-Lo', bet: stake, mult: m }))
    setMult(m)
  }
  const skip = () => { if (!playing) return; setTrail((t) => [{ card, dir: 'skip', ok: true }, ...t].slice(0, 12)); setCard(randomCard(rand)); setFlip((f) => f + 1) }
  const cashout = () => { if (!playing || mult <= 1) return; setState('won'); round.finish() }

  const r = card.rank
  const hm = EDGE / hiP(r), lm = EDGE / loP(r)

  return (
    <GameLayout title="Hi-Lo" icon={ArrowUpDown} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={playing} phoneHidden={playing} />
        <Dock>{playing ? <>
          <div className="grid grid-cols-2 gap-1.5 max-sm:w-full">
            <button onClick={() => guess('hi')} className="btn bg-ink-800 border border-ink-line hover:border-volt py-3 flex-col gap-0.5">
              <span className="flex items-center gap-1 text-sm"><ArrowUp size={16} className="text-volt" />{r === 1 ? 'Выше' : 'Выше / равно'}</span>
              <span className="text-xs text-ink-mute">{(hiP(r) * 100).toFixed(1)}% · {hm.toFixed(2)}x</span>
            </button>
            <button onClick={() => guess('lo')} className="btn bg-ink-800 border border-ink-line hover:border-volt py-3 flex-col gap-0.5">
              <span className="flex items-center gap-1 text-sm"><ArrowDown size={16} className="text-volt" />{r === 13 ? 'Ниже' : 'Ниже / равно'}</span>
              <span className="text-xs text-ink-mute">{(loP(r) * 100).toFixed(1)}% · {lm.toFixed(2)}x</span>
            </button>
          </div>
          <button onClick={skip} className="btn-ghost py-2 text-sm"><SkipForward size={14} /> Пропустить карту</button>
          <button onClick={cashout} disabled={mult <= 1} className="btn-volt py-4 text-lg">Забрать {fmt(stake * mult)}</button>
        </> : <button onClick={start} className="btn-volt py-4 text-lg">Играть</button>}</Dock>
        <p className="text-xs text-ink-mute">Угадайте, будет следующая карта выше или ниже. Каждая угаданная карта умножает выигрыш. Туз младший, король старший.</p>
      </>}>
      <div className="flex flex-col items-center justify-center stage-min sm:min-h-[420px] gap-6 max-sm:gap-3">
        <div className="flex items-center gap-6 sm:gap-10">
          <div className="text-center hidden sm:block"><ArrowDown className="mx-auto text-ink-mute" /><div className="label mt-1">ниже</div><div className="font-extrabold text-zinc-300">{lm.toFixed(2)}x</div></div>
          <div key={flip} className="pop"><PlayingCard card={card} size="lg" glow={state === 'won'} /></div>
          <div className="text-center hidden sm:block"><ArrowUp className="mx-auto text-ink-mute" /><div className="label mt-1">выше</div><div className="font-extrabold text-zinc-300">{hm.toFixed(2)}x</div></div>
        </div>
        <div className="text-center">
          <div className={`text-5xl font-extrabold tabular-nums ${state === 'lost' ? 'text-loss' : state === 'won' ? 'text-volt' : ''}`}>{mult.toFixed(2)}x</div>
          <div className="label mt-1">{state === 'lost' ? `Не угадали: выпала ${RANKS[r - 1]}` : state === 'won' ? `Забрано +${fmt(stake * mult)}` : playing ? `Текущий выигрыш ${fmt(stake * mult)}` : 'Сделайте ставку'}</div>
        </div>
        <div className="flex gap-2 overflow-x-auto max-w-full pb-1 px-1">
          {trail.map((t, i) => (
            <div key={trail.length - i} className="relative shrink-0">
              <PlayingCard card={t.card} size="sm" dim={!t.ok} />
              <span className={`absolute -top-2 -right-2 h-5 w-5 rounded-full grid place-items-center text-ink-950 ${t.dir === 'skip' ? 'bg-zinc-400' : t.ok ? 'bg-volt' : 'bg-loss'}`}>
                {t.dir === 'hi' ? <ArrowUp size={12} /> : t.dir === 'lo' ? <ArrowDown size={12} /> : <SkipForward size={11} />}
              </span>
            </div>
          ))}
        </div>
      </div>
    </GameLayout>
  )
}
