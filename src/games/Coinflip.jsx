import Dock from '../components/Dock'
import { useRef, useState } from 'react'
import { Coins, Bot } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import Avatar from '../components/Avatar'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

const PAY = 1.98
const BOTS = ['xX_Sniper_Xx', 'GigaLarper', 'TurboMax33', 'NeonBandit', 'pit_wall_pete', 'DegenDima', 'SolanaSam', 'KZ_Whale']
const SIDES = { h: { name: 'Орёл', short: 'L' }, t: { name: 'Решка', short: 'B' } }

function Face({ side, back }) {
  const yellow = side === 'h'
  return (
    <div className="absolute inset-0 rounded-full grid place-items-center [backface-visibility:hidden] border-4"
      style={{
        transform: back ? 'rotateY(180deg)' : undefined,
        background: yellow ? 'radial-gradient(circle at 35% 30%, #fef08a, #eab308 60%, #a16207)' : 'radial-gradient(circle at 35% 30%, #e4e4e7, #71717a 60%, #3f3f46)',
        borderColor: yellow ? '#ca8a04' : '#52525b',
        boxShadow: 'inset 0 0 0 8px rgba(0,0,0,.12), 0 20px 40px -10px rgba(0,0,0,.7)',
      }}>
      <div className="text-center text-ink-950">
        <div className="text-6xl max-sm:text-4xl font-black leading-none">{SIDES[side].short}</div>
        <div className="text-xs font-extrabold tracking-[0.3em] mt-1">{yellow ? 'LARP' : 'BET'}</div>
      </div>
    </div>
  )
}

export default function Coinflip() {
  const { placeBet, avatar, nick } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [side, setSide] = useState('h')
  const [rot, setRot] = useState(0)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null) // { out, win }
  const [stake, setStake] = useState(0)
  const [bot, setBot] = useState(BOTS[0])
  const [hist, setHist] = useState([])
  const t = useRef(0)

  const flip = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const out = rand() < 0.5 ? 'h' : 't'
    setBot(BOTS[Math.floor(rand() * BOTS.length)])
    const base = rot - (rot % 360)
    setRot(base + 360 * 8 + (out === 'h' ? 0 : 180))
    const win = out === side
    round.open(() => settle({ game: 'Coinflip', bet: s, mult: win ? PAY : 0 }))
    setBusy(true); setRes(null); setStake(s)
    clearTimeout(t.current)
    t.current = setTimeout(() => {
      setBusy(false); setRes({ out, win }); setHist((h) => [out, ...h].slice(0, 20))
      round.finish()
    }, 2600)
  }
  const botSide = side === 'h' ? 't' : 'h'
  const won = res?.win

  return (
    <GameLayout title="Coinflip" icon={Coins} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Ваша сторона</div>
          <div className="grid grid-cols-2 gap-1.5">{Object.entries(SIDES).map(([id, s]) => (
            <button key={id} disabled={busy} onClick={() => { setSide(id); setRes(null) }} className={`btn py-3 ${side === id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>
              <span className={`h-5 w-5 rounded-full ${id === 'h' ? 'bg-yellow-400' : 'bg-zinc-400'}`} />{s.name}
            </button>
          ))}</div>
        </div>
        <Dock><button onClick={flip} disabled={busy} className="btn-volt py-4 text-lg">{busy ? 'Монета в воздухе…' : `Бросить · ${PAY}x`}</button></Dock>
        <p className="text-xs text-ink-mute">Дуэль 1 на 1 против бота: он ставит столько же на другую сторону. Победитель забирает банк (комиссия 1%).</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {hist.map((h, i) => <span key={i} className={`h-6 w-6 shrink-0 rounded-full grid place-items-center text-[10px] font-black text-ink-950 ${h === 'h' ? 'bg-yellow-400' : 'bg-zinc-400'}`}>{SIDES[h].short}</span>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-6 stage-min sm:min-h-[400px]">
        <div className={`card p-4 max-sm:px-1.5 text-center transition ${res ? (won ? 'border-volt win-glow' : 'opacity-50') : ''}`}>
          <div className="flex justify-center"><Avatar src={avatar} size={64} /></div>
          <div className="font-extrabold mt-2 truncate">{nick}</div>
          <div className="label">{SIDES[side].name}</div>
          <div className="text-volt font-extrabold tabular-nums mt-1 max-sm:text-xs truncate">{fmt(busy || res ? stake : Number(bet) || 0)}</div>
        </div>
        <div className="relative h-32 w-32 sm:h-56 sm:w-56 [perspective:1000px]">
          <div className="absolute inset-0 [transform-style:preserve-3d]" style={{ transform: `rotateY(${rot}deg)`, transition: busy ? 'transform 2.5s cubic-bezier(.2,.7,.2,1)' : 'none', animation: busy ? 'coinUp 2.5s ease-in-out' : undefined }}>
            <Face side="h" /><Face side="t" back />
          </div>
        </div>
        <div className={`card p-4 max-sm:px-1.5 text-center transition ${res ? (!won ? 'border-loss' : 'opacity-50') : ''}`}>
          <div className="flex justify-center"><div className="h-16 w-16 rounded-full bg-ink-800 border border-ink-line grid place-items-center text-zinc-300"><Bot size={30} /></div></div>
          <div className="font-extrabold mt-2 truncate">{bot}</div>
          <div className="label">{SIDES[botSide].name}</div>
          <div className="text-zinc-300 font-extrabold tabular-nums mt-1 max-sm:text-xs truncate">{fmt(busy || res ? stake : Number(bet) || 0)}</div>
        </div>
      </div>
      {res && <div className="pop absolute bottom-6 left-1/2 -translate-x-1/2 card px-6 py-3 max-sm:bottom-3 max-sm:px-4 max-sm:py-2 max-sm:w-max max-sm:max-w-[94%] text-center">
        <div className={`text-2xl max-sm:text-lg font-extrabold ${won ? 'text-volt' : 'text-loss'}`}>{SIDES[res.out].name}! {won ? `+${fmt(stake * PAY)}` : 'Бот забрал банк'}</div>
      </div>}
      <style>{'@keyframes coinUp{0%,100%{translate:0 0;scale:1}45%{translate:0 -70px;scale:1.15}}'}</style>
    </GameLayout>
  )
}
