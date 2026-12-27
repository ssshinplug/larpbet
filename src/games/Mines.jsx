import Dock from '../components/Dock'
import { useState } from 'react'
import { Bomb, Gem } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

const N = 25
export const minesMult = (mines, picks) => {
  let m = 1
  for (let i = 0; i < picks; i++) m *= (N - i) / (N - mines - i)
  return picks ? m * 0.99 : 1
}

export default function Mines() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [mines, setMines] = useState(3)
  const [board, setBoard] = useState(null) // array of bool (mine)
  const [open, setOpen] = useState([])     // opened indices
  const [state, setState] = useState('idle') // idle | play | lost | won
  const [stake, setStake] = useState(0)
  const [boom, setBoom] = useState(null)

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const idx = [...Array(N).keys()]
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]] }
    const b = Array(N).fill(false); idx.slice(0, mines).forEach((i) => (b[i] = true))
    setBoard(b); setOpen([]); setState('play'); setStake(s); setBoom(null)
    round.open(() => settle({ game: 'Mines', bet: s, mult: 1 })) // nothing opened yet: the stake comes back
  }
  const reveal = (i) => {
    if (state !== 'play' || open.includes(i)) return
    if (board[i]) { setBoom(i); setOpen((o) => [...o, i]); setState('lost'); round.open(null); settle({ game: 'Mines', bet: stake, mult: 0 }); return }
    const o = [...open, i]; setOpen(o)
    round.open(() => settle({ game: 'Mines', bet: stake, mult: minesMult(mines, o.length) }))
    if (o.length === N - mines) finish()
  }
  const finish = () => {
    setState('won'); round.finish()
  }
  // a finished board belongs to the old mine count
  const changeMines = (m) => { setMines(m); setState('idle'); setBoard(null); setOpen([]) }
  const pickRandom = () => {
    const free = [...Array(N).keys()].filter((i) => !open.includes(i))
    reveal(free[Math.floor(rand() * free.length)])
  }

  const cur = minesMult(mines, open.length)
  const next = minesMult(mines, open.length + 1)
  const playing = state === 'play'
  const ended = state === 'lost' || state === 'won'

  return (
    <GameLayout title="Mines" icon={Bomb} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={playing} />
        <div>
          <div className="flex justify-between"><span className="label">Мины</span><span className="text-volt font-extrabold">{mines}</span></div>
          <input type="range" min="1" max="24" value={mines} disabled={playing} onChange={(e) => changeMines(Number(e.target.value))} className="w-full accent-[rgb(var(--volt))] mt-2" />
          <div className="grid grid-cols-5 gap-1.5 mt-2">{[1, 3, 5, 10, 24].map((m) => <button key={m} disabled={playing} onClick={() => changeMines(m)} className={`btn py-1.5 max-sm:py-2.5 text-xs ${mines === m ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{m}</button>)}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Текущий</div><div className="font-extrabold text-volt">{cur.toFixed(2)}x</div></div>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Следующий</div><div className="font-extrabold">{next.toFixed(2)}x</div></div>
        </div>
        <Dock>{playing ? (<>
          <button onClick={() => finish()} disabled={!open.length} className="btn-volt py-4 text-lg">Забрать {fmt(stake * cur)}</button>
          <button onClick={pickRandom} className="btn-ghost py-2.5">Случайная клетка</button>
        </>) : <button onClick={start} className="btn-volt py-4 text-lg">Играть</button>}</Dock>
      </>}>
      <div className="h-full grid place-items-center sm:py-4">
        <div className={`grid grid-cols-5 gap-2 sm:gap-3 w-full stage-w sm:max-w-[480px] ${state === 'lost' ? 'shake' : ''}`}>
          {Array.from({ length: N }).map((_, i) => {
            const isOpen = open.includes(i)
            const show = isOpen || ended
            const mine = board?.[i]
            return (
              <button key={i} onClick={() => reveal(i)} disabled={!playing || isOpen}
                className={`aspect-square rounded-xl grid place-items-center transition border-b-4
                  ${!show ? 'bg-ink-700 border-ink-800 hover:bg-[#2a2a31] hover:-translate-y-0.5 disabled:opacity-100' : ''}
                  ${show && !mine ? `bg-ink-950 border-ink-900 ${isOpen ? '' : 'opacity-40'}` : ''}
                  ${show && mine ? `${boom === i ? 'bg-loss/30 border-loss' : 'bg-ink-950 border-ink-900 opacity-60'}` : ''}`}>
                {show && (mine ? <Bomb className="pop text-loss" size={30} /> : <Gem className="pop text-volt drop-shadow-[0_0_12px_rgb(var(--volt)/.7)]" size={30} />)}
              </button>
            )
          })}
        </div>
        {state === 'won' && <div className="pop absolute inset-0 m-auto h-fit w-fit card border-volt shadow-2xl px-7 py-4 text-center"><div className="text-2xl font-extrabold text-volt">{cur.toFixed(2)}x</div><div className="text-sm text-ink-mute">+{fmt(stake * cur)}</div></div>}
      </div>
    </GameLayout>
  )
}
