import { useEffect, useMemo, useRef, useState } from 'react'
import { Search, LogOut, Home, User, Lock, Menu, X, Wallet, Gamepad2, Flame, Bitcoin } from 'lucide-react'
import Logo, { LogoMark } from './Logo'
import { DockCtx } from './Dock'
import Avatar from './Avatar'
import Lobby from './Lobby'
import Profile from './Profile'
import Soon from './Soon'
import { GAMES, GROUPS, findGame } from '../games/registry'
import { useStore } from '../store'
import Money from './Money'
import GameFooter from './GameFooter'

const MODES = [
  { id: 'casino', name: 'Казино', target: 'lobby' },
  { id: 'racing', name: 'Гонки', target: 'drag' },
  { id: 'trading', name: 'Трейдинг', target: 'axiom' },
]

function Sidebar({ route, go, onExit, close }) {
  const [q, setQ] = useState('')
  const list = useMemo(() => GAMES.filter((g) => g.name.toLowerCase().includes(q.toLowerCase())), [q])
  const nav = (r) => { go(r); close?.() }
  const box = useRef(null)
  useEffect(() => { box.current?.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest' }) }, [route])
  const Item = ({ id, icon: I, name, soon }) => (
    <button onClick={() => nav(id)} aria-current={route === id ? 'page' : undefined}
      className={`w-full flex items-center gap-3 px-3 py-2 max-lg:py-2.5 rounded-xl text-sm font-semibold transition ${route === id ? 'bg-volt text-ink-950' : 'text-zinc-300 hover:bg-ink-800 hover:text-white'}`}>
      <I size={17} className={route === id ? '' : 'text-volt'} />
      <span className="truncate">{name}</span>
      {soon && <Lock size={12} className="ml-auto opacity-50" />}
    </button>
  )
  return (
    <aside className={`${close ? 'drawer' : ''} h-full w-[min(300px,82vw)] lg:w-[248px] bg-ink-900 border-r border-ink-line flex flex-col`}>
      <div className="h-16 px-4 flex items-center justify-between border-b border-ink-line">
        <button onClick={() => nav('lobby')}><Logo /></button>
        {close && <button onClick={close} aria-label="Закрыть" className="lg:hidden text-ink-mute p-2 -mr-2"><X size={20} /></button>}
      </div>
      <div className="p-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск игры" className="field pl-9 py-2 text-sm bg-ink-950" />
        </div>
      </div>
      <nav ref={box} className="flex-1 overflow-y-auto px-3 pb-3 space-y-4">
        {!q && (
          <div className="space-y-1">
            <Item id="lobby" icon={Home} name="Лобби" />
            <Item id="profile" icon={User} name="Профиль" />
          </div>
        )}
        {GROUPS.map((g) => {
          const items = list.filter((x) => x.group === g.id)
          if (!items.length) return null
          return (
            <div key={g.id}>
              <div className="px-3 mb-1.5 text-[11px] font-bold text-ink-mute">{g.name}</div>
              <div className="space-y-1">{items.map((x) => <Item key={x.id} {...x} />)}</div>
            </div>
          )
        })}
        {q && !list.length && <div className="px-3 text-sm text-ink-mute">Такой игры нет. Попробуйте другое название.</div>}
      </nav>
      <div className="p-3 border-t border-ink-line">
        <button onClick={onExit} className="w-full btn-ghost py-2.5 text-sm"><LogOut size={15} /> На стартовый экран</button>
      </div>
    </aside>
  )
}

/** Phone navigation: one tap to every main section, thumb reach. */
function BottomNav({ route, go, openGames, gamesOpen }) {
  const TABS = [
    { id: 'lobby', name: 'Лобби', icon: Home },
    { id: 'games', name: 'Игры', icon: Gamepad2 },
    { id: 'axiom', name: 'Axiom', icon: Flame },
    { id: 'bitcoin', name: 'Bitcoin', icon: Bitcoin },
    { id: 'profile', name: 'Профиль', icon: User },
  ]
  const active = gamesOpen ? 'games' : TABS.some((t) => t.id === route) ? route : 'games'
  return (
    <nav className="sm:hidden shrink-0 grid grid-cols-5 border-t border-ink-line bg-ink-900 pb-[env(safe-area-inset-bottom)]">
      {TABS.map(({ id, name, icon: I }) => (
        <button key={id} onClick={() => (id === 'games' ? openGames() : go(id))} aria-current={active === id ? 'page' : undefined}
          className={`h-14 flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition ${active === id ? 'text-volt' : 'text-ink-mute'}`}>
          <I size={20} />{name}
        </button>
      ))}
    </nav>
  )
}

export default function Shell({ route, go, onExit, entering }) {
  const store = useStore()
  const [drawer, setDrawer] = useState(false)
  const [betSlot, setBetSlot] = useState(null)
  const [actionSlot, setActionSlot] = useState(null)
  const slots = useMemo(() => ({ bet: betSlot, action: actionSlot }), [betSlot, actionSlot])
  const game = findGame(route)
  const currency = game?.currency === 'sol' ? 'SOL' : 'USD'
  const mode = game?.group === 'racing' ? 'racing' : game?.group === 'trading' ? 'trading' : 'casino'

  // the main button is reachable while scrolled down to the settings: bring the game back into view
  const main = useRef(null)
  const trading = game?.group === 'trading'
  useEffect(() => {
    if (!actionSlot || trading) return
    const up = () => main.current?.scrollTo({ top: 0, behavior: 'smooth' })
    actionSlot.addEventListener('click', up)
    return () => actionSlot.removeEventListener('click', up)
  }, [actionSlot, trading])

  useEffect(() => {
    if (!drawer) return
    const on = (e) => e.key === 'Escape' && setDrawer(false)
    addEventListener('keydown', on)
    return () => removeEventListener('keydown', on)
  }, [drawer])

  let page
  if (route === 'profile') page = <Profile />
  else if (game && !game.soon) { const C = game.component; page = <><C key={game.id} go={go} />{!trading && <GameFooter game={game} go={go} />}</> }
  else if (game?.soon) page = <Soon game={game} go={go} />
  else page = <Lobby go={go} />

  return (
    <DockCtx.Provider value={slots}>
    <div className={`${entering ? 'casino-enter' : ''} app-h overflow-hidden flex bg-ink-950 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]`}>
      <div className="hidden lg:block shrink-0"><Sidebar route={route} go={go} onExit={onExit} /></div>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <Sidebar route={route} go={go} onExit={onExit} close={() => setDrawer(false)} />
          <div className="fade-in flex-1 bg-black/60" onClick={() => setDrawer(false)} />
        </div>
      )}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 sm:h-16 shrink-0 border-b border-ink-line bg-ink-950/80 backdrop-blur flex items-center gap-3 px-3 sm:px-5">
          <button aria-label="Меню" className="max-sm:hidden lg:hidden text-zinc-300 p-2 -m-2" onClick={() => setDrawer(true)}><Menu size={22} /></button>
          <button aria-label="Лобби" className="lg:hidden shrink-0" onClick={() => go('lobby')}><LogoMark size={32} /></button>
          <div className="hidden md:flex bg-ink-900 border border-ink-line rounded-xl p-1 gap-1">
            {MODES.map((m) => (
              <button key={m.id} onClick={() => go(m.target)}
                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition ${mode === m.id ? 'bg-white text-ink-950' : 'text-ink-mute hover:text-white'}`}>
                {m.name}
              </button>
            ))}
          </div>
          <div className="ml-auto min-w-0 flex items-center gap-2 sm:gap-3">
            <div key={currency} className="min-w-0 flex items-center gap-2 bg-ink-900 border border-ink-line rounded-xl pl-3 pr-1 py-1">
              <Wallet size={15} className="text-volt shrink-0" />
              <Money value={currency === 'SOL' ? store.sol : store.usd} currency={currency} className="font-extrabold text-sm sm:text-base truncate" />
              <button onClick={() => go('profile')} aria-label="Пополнить" className="btn-volt h-8 px-3 shrink-0 text-sm rounded-lg">+</button>
            </div>
            <button onClick={() => go('profile')} aria-label="Профиль" className="max-sm:hidden flex items-center gap-2 rounded-xl hover:bg-ink-900 p-1 pr-2 transition">
              <Avatar src={store.avatar} size={34} />
              <span className="hidden sm:block text-sm font-bold max-w-[120px] truncate">{store.nick}</span>
            </button>
          </div>
        </header>
        <main ref={main} key={route} className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-3 sm:p-5 transition-colors duration-700 ${game?.id === 'bitcoin' ? 'bg-[#07090d]' : game?.id === 'axiom' ? 'bg-black' : ''}`}>{page}</main>
        {/* phone bar: the current game puts its stake input and main button here through <Dock> */}
        <div className={`dock sm:hidden shrink-0 border-t border-ink-line px-3 py-2 space-y-2 [&:not(:has(button))]:hidden ${trading ? 'bg-[#0c0d10]' : 'bg-ink-900'}`}>
          <div ref={setBetSlot} className="empty:hidden flex flex-col gap-2" />
          <div ref={setActionSlot} className="empty:hidden flex flex-wrap gap-2 [&>*]:flex-auto" />
        </div>
        <BottomNav route={route} go={(r) => { setDrawer(false); go(r) }} openGames={() => setDrawer(true)} gamesOpen={drawer} />
      </div>
    </div>
    </DockCtx.Provider>
  )
}
