import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { GAMES, GROUPS, findGame } from '../games/registry'
import { CaseArt } from '../games/CaseBattle'
import { CASES } from '../lib/skins'
import { LANDING_BG } from '../config'
import { useStore, useToast } from '../store'
import { fmt, fromDisp, dispLabel, getDisplay } from '../lib/format'
import { AviaArt } from './Art2'
import BetTable from './BetTable'
import GameCard from './GameCard'
import Money from './Money'

const TOP_UP = { USD: [100, 1000, 10000], RUB: [10000, 100000, 1000000], KZT: [50000, 500000, 5000000] }

const FEATURES = [
  { id: 'avia', title: 'Avia Masters', text: 'Долетите до авианосца, собирая иксы и уходя от ракет.', cta: 'Взлететь', bg: 'linear-gradient(165deg, #0c1a3a, #1d4ed8 55%, #f59e0b 120%)',
    art: <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[max(100%,400px)] aspect-[4/3]"><AviaArt /></div> },
  { id: 'f1', title: 'F1 Grand Prix', text: 'Три трассы, 22 пилота. Ставьте на гонщика или команду.', cta: 'На старт', bg: '#0a0f16',
    art: <img src={LANDING_BG} alt="" className="absolute inset-0 h-full w-full object-cover object-[51%_60%] opacity-90" /> },
  { id: 'case-battle', title: 'Case Battle', text: 'Десять кейсов и дуэли с ботами: победитель забирает весь дроп.', cta: 'Открыть кейс', bg: 'linear-gradient(165deg, #3b0a45, #86198f 60%, #e879f9 130%)',
    art: <CaseArt c={CASES[3]} className="absolute left-1/2 -translate-x-1/2 top-6 max-sm:top-2 w-[210px] max-sm:w-[170px] drop-shadow-[0_24px_30px_rgba(0,0,0,.5)]" /> },
]

/** Three panels: the one under the pointer opens up. On phones they are swiped. */
function Features({ go }) {
  const [open, setOpen] = useState(0)
  return (
    <div className="flex gap-3 h-[290px] max-sm:h-[210px] min-w-0 max-sm:-mx-3 max-sm:px-3 max-sm:scroll-px-3 max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory no-bar">
      {FEATURES.map((f, i) => {
        const on = open === i
        return (
          <button key={f.id} onClick={() => go(f.id)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)} onFocus={() => setOpen(i)} aria-label={`${f.title}: ${f.cta}`}
            style={{ background: f.bg, flexGrow: on ? 2.6 : 1 }}
            className="relative basis-0 min-w-0 overflow-hidden rounded-3xl text-left text-white transition-[flex-grow] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] max-sm:basis-[86%] max-sm:shrink-0 max-sm:!grow-0 max-sm:snap-start">
            {f.art}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
            <div className="absolute left-5 bottom-5 max-sm:left-4 max-sm:bottom-4 w-[330px] max-w-[calc(100%-2rem)]">
              <div className="font-display font-extrabold text-xl max-sm:text-lg leading-tight">{f.title}</div>
              <div className={`transition-opacity duration-300 ${on ? 'opacity-100 delay-150' : 'sm:hidden'}`}>
                <p className="text-sm text-white/85 mt-1.5">{f.text}</p>
                <span className="btn bg-white text-ink-950 text-sm px-4 py-2 mt-3 max-sm:hidden">{f.cta}</span>
              </div>
            </div>
          </button>
        )
      })}
    </div>
  )
}

function Wallet({ go }) {
  const store = useStore()
  const toast = useToast()
  const last = findGame(store.recent[0])
  const add = (v) => {
    const usd = fromDisp(v)
    store.patch((s) => ({ usd: s.usd + usd }))
    toast({ type: 'win', title: `+${fmt(usd)}`, msg: 'Баланс пополнен' })
  }
  return (
    <div className="card rounded-3xl p-5 max-sm:p-4 flex flex-col min-w-0">
      <div className="text-sm font-semibold text-ink-mute truncate">Привет, {store.nick || 'игрок'}</div>
      <Money value={store.usd} className={`block font-extrabold ${fmt(store.usd).length > 13 ? 'text-xl' : 'text-[28px] max-sm:text-2xl'} leading-tight mt-1 truncate`} />
      <div className="grid grid-cols-3 gap-1.5 mt-4 max-sm:mt-3">
        {TOP_UP[getDisplay()].map((v) => <button key={v} onClick={() => add(v)} className="btn-ghost px-1 py-2.5 text-[13px] tabular-nums">+{dispLabel(v).replace(/,000,000/, 'M').replace(/,000/, 'K')}</button>)}
      </div>
      <button onClick={() => go(last ? last.id : 'profile')} className="btn-volt mt-auto max-sm:mt-3 py-3.5 px-4">
        <span className="truncate">{last ? `Продолжить: ${last.name}` : 'Настроить профиль'}</span><ArrowRight size={16} className="shrink-0" />
      </button>
    </div>
  )
}

export default function Lobby({ go }) {
  const { history } = useStore()
  const [filter, setFilter] = useState('all')
  const groups = GROUPS.filter((g) => filter === 'all' || filter === g.id)
  return (
    <div className="max-w-[1240px] mx-auto space-y-7 max-sm:space-y-5 fade-up">
      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-3">
        <Features go={go} />
        <Wallet go={go} />
      </div>

      <div role="group" aria-label="Раздел" className="flex gap-2 overflow-x-auto no-bar max-sm:-mx-3 max-sm:px-3">
        {[{ id: 'all', name: 'Все игры' }, ...GROUPS].map((g) => (
          <button key={g.id} onClick={() => setFilter(g.id)} aria-pressed={filter === g.id}
            className={`btn shrink-0 px-4 py-2.5 text-sm ${filter === g.id ? 'bg-white text-ink-950' : 'bg-ink-800 text-zinc-300 hover:text-white hover:bg-ink-700'}`}>{g.name}</button>
        ))}
      </div>

      {groups.map((group) => (
        <section key={group.id + filter} className={filter === 'all' ? '' : 'fade-up'}>
          <h2 className="font-display font-extrabold text-lg max-sm:text-base mb-3">{group.name}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 max-sm:gap-2.5">{GAMES.filter((g) => g.group === group.id).map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
        </section>
      ))}

      <section>
        <h2 className="font-display font-extrabold text-lg max-sm:text-base mb-3">Последние ставки</h2>
        <div className="card overflow-hidden">
          {history.length ? <BetTable rows={history.slice(0, 8)} showGame /> : <p className="px-4 py-6 text-sm text-ink-mute">Сыграйте в любую игру, и её результат появится здесь.</p>}
        </div>
      </section>
    </div>
  )
}
