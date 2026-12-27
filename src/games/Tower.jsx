import Dock from '../components/Dock'
import { useState } from 'react'
import { Castle, Skull, Gem } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { fmt, defaultBet, shuffle, betError } from '../lib/format'

const FLOORS = 8
const MODES = [
  { id: 'easy', name: 'Лёгкий', tiles: 4, safe: 3 },
  { id: 'mid', name: 'Средний', tiles: 3, safe: 2 },
  { id: 'hard', name: 'Сложный', tiles: 3, safe: 1 },
  { id: 'xtreme', name: 'Экстрим', tiles: 4, safe: 1 },
]
export const towerMult = (m, floors) => (floors ? 0.99 * (m.tiles / m.safe) ** floors : 1)

const makeTower = (m) => Array.from({ length: FLOORS }, () => {
  const row = Array(m.tiles).fill(false) // true = trap
  shuffle([...row.keys()]).slice(0, m.tiles - m.safe).forEach((i) => (row[i] = true))
  return row
})

export default function Tower() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [mode, setMode] = useState(MODES[2])
  const [tower, setTower] = useState(null)
  const [picks, setPicks] = useState([]) // chosen tile index per cleared floor
  const [state, setState] = useState('idle') // idle | play | lost | won
  const [fell, setFell] = useState(null) // { floor, i }
  const [stake, setStake] = useState(0)

  const floor = picks.length
  const playing = state === 'play'
  const ended = state === 'lost' || state === 'won'
  const cur = towerMult(mode, floor)

  const start = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    setTower(makeTower(mode)); setPicks([]); setFell(null); setStake(s); setState('play')
    round.open(() => settle({ game: 'Tower', bet: s, mult: 1 }))
  }
  const pick = (f, i) => {
    if (!playing || f !== floor) return
    if (tower[f][i]) { setFell({ floor: f, i }); setState('lost'); round.open(null); settle({ game: 'Tower', bet: stake, mult: 0 }); return }
    const p = [...picks, i]; setPicks(p)
    round.open(() => settle({ game: 'Tower', bet: stake, mult: towerMult(mode, p.length) }))
    if (p.length === FLOORS) { setState('won'); round.finish() }
  }
  const cashout = () => { if (!floor) return; setState('won'); round.finish() }

  return (
    <GameLayout title="Tower" icon={Castle} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={playing} />
        <div>
          <div className="label mb-1.5">Сложность</div>
          <div className="grid grid-cols-2 gap-1.5">{MODES.map((m) => (
            <button key={m.id} disabled={playing} onClick={() => { setMode(m); setState('idle'); setTower(null); setPicks([]); setFell(null) }} className={`btn py-2 text-sm flex-col gap-0 ${mode.id === m.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>
              {m.name}<span className="text-[10px] opacity-70 font-semibold">{m.safe} из {m.tiles} безопасн.</span>
            </button>
          ))}</div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Этаж</div><div className="font-extrabold">{floor}/{FLOORS}</div></div>
          <div className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">Множитель</div><div className="font-extrabold text-volt">{cur.toFixed(2)}x</div></div>
        </div>
        <Dock>{playing
          ? <button onClick={cashout} disabled={!floor} className="btn-volt py-4 text-lg">Забрать {fmt(stake * cur)}</button>
          : <button onClick={start} className="btn-volt py-4 text-lg">Играть</button>}</Dock>
        <p className="text-xs text-ink-mute">Поднимайтесь снизу вверх: на каждом этаже выберите одну плитку. Ловушка обрушивает башню. Забрать можно после любого этажа.</p>
      </>}>
      <div className="flex justify-center sm:py-2">
        <div className={`w-full max-w-[520px] flex flex-col-reverse gap-2 max-sm:gap-1 ${state === 'lost' ? 'shake' : ''}`}>
          {Array.from({ length: FLOORS }).map((_, f) => {
            const active = playing && f === floor
            const cleared = f < floor
            const m = towerMult(mode, f + 1)
            return (
              <div key={f} className={`flex items-center gap-2 rounded-xl p-1.5 max-sm:p-1 transition ${active ? 'bg-volt/10 ring-1 ring-volt/60' : ''}`}>
                <div className={`w-16 max-sm:w-14 text-right text-xs font-extrabold tabular-nums shrink-0 ${cleared ? 'text-volt' : active ? 'text-white' : 'text-ink-mute'}`}>{m < 1000 ? m.toFixed(2) : Math.round(m).toLocaleString('en-US')}x</div>
                <div className="flex-1 grid gap-2" style={{ gridTemplateColumns: `repeat(${mode.tiles}, minmax(0,1fr))` }}>
                  {Array.from({ length: mode.tiles }).map((_, i) => {
                    const chosen = picks[f] === i
                    const boom = fell?.floor === f && fell.i === i
                    const reveal = ended && tower
                    const trap = tower?.[f]?.[i]
                    return (
                      <button key={i} onClick={() => pick(f, i)} disabled={!active}
                        className={`h-[clamp(32px,calc((100dvh-352px)/8-12px),44px)] sm:h-12 rounded-lg grid place-items-center border-b-4 transition
                          ${boom ? 'bg-loss/30 border-loss' : chosen ? 'bg-volt/20 border-volt' : active ? 'bg-ink-700 border-ink-800 hover:bg-[#2a2a31] hover:-translate-y-0.5' : 'bg-ink-800 border-ink-900'}
                          ${reveal && !chosen && !boom ? 'opacity-50' : ''} disabled:pointer-events-none`}>
                        {(chosen || boom || reveal) && (trap
                          ? <Skull size={20} className={`pop ${boom ? 'text-loss' : 'text-zinc-500'}`} />
                          : <Gem size={20} className={`pop ${chosen ? 'text-volt drop-shadow-[0_0_10px_rgb(var(--volt)/.7)]' : 'text-volt/60'}`} />)}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>
      {state === 'won' && <div className="pop absolute top-4 right-4 card border-volt px-5 py-3 text-center"><div className="text-2xl font-extrabold text-volt">{cur.toFixed(2)}x</div><div className="text-sm text-ink-mute">+{fmt(stake * cur)}</div></div>}
    </GameLayout>
  )
}
