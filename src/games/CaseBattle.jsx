import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Swords, Crown, Bot } from 'lucide-react'
import CaseStrip from '../components/CaseStrip'
import SkinCard from '../components/Skin'
import Avatar from '../components/Avatar'
import { useStore, useToast, useRound } from '../store'
import { CASES, rollCase, newUid, RARITY } from '../lib/skins'
import { fmt, rand, round2, plural, betError } from '../lib/format'

export function CaseArt({ c, className = '' }) {
  const id = `cs-${c.id}`
  const mark = c.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  return (
    <svg viewBox="0 0 140 100" className={className}>
      <defs>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.color} /><stop offset=".55" stopColor={c.color} stopOpacity=".85" /><stop offset="1" stopColor="#111" /></linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor={c.color} /></linearGradient>
        <radialGradient id={`${id}e`}><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor={c.color} /></radialGradient>
      </defs>
      <ellipse cx="70" cy="92" rx="56" ry="6" fill="#000" opacity=".55" />
      {/* handle */}
      <path d="M52 22 v-9 a5 5 0 0 1 5 -5 h26 a5 5 0 0 1 5 5 v9" fill="none" stroke="#18181b" strokeWidth="6" />
      <path d="M52 22 v-9 a5 5 0 0 1 5 -5 h26 a5 5 0 0 1 5 5 v9" fill="none" stroke="#52525b" strokeWidth="2" />
      {/* lid + body */}
      <path d="M14 30 Q14 22 22 22 H118 Q126 22 126 30 V40 H14Z" fill={`url(#${id}t)`} stroke="#0b0b0d" strokeWidth="2" />
      <path d="M14 40 H126 V80 Q126 88 118 88 H22 Q14 88 14 80Z" fill={`url(#${id}f)`} stroke="#0b0b0d" strokeWidth="2" />
      <path d="M14 40 H126" stroke="#000" strokeOpacity=".6" strokeWidth="2" />
      {[30, 110].map((x) => <g key={x}><rect x={x - 7} y="36" width="14" height="12" rx="2" fill="#27272a" stroke="#0b0b0d" /><rect x={x - 4} y="39" width="8" height="5" rx="1" fill="#a1a1aa" /></g>)}
      {[24, 116].map((x) => <path key={x} d={`M${x} 52 V82`} stroke="#000" strokeOpacity=".35" strokeWidth="3" />)}
      <path d="M34 60 H50 M90 60 H106 M34 68 H50 M90 68 H106" stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
      <circle cx="70" cy="64" r="15" fill="#0b0b0d" />
      <circle cx="70" cy="64" r="12" fill={`url(#${id}e)`} />
      <text x="70" y="68.5" textAnchor="middle" fontSize="11" fontWeight="900" fontFamily="Manrope" fill="#0b0b0d">{mark}</text>
      <path d="M20 26 H60" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

const BOTS = [['BOT Viper', 'preset:4'], ['BOT Ghost', 'preset:7'], ['BOT Kappa', 'preset:5']]
const MODES = [[0, 'Соло'], [1, '1 vs 1'], [2, '1v1v1'], [3, '1v1v1v1']]
const SPIN = 4800

export default function CaseBattle() {
  const store = useStore()
  const toast = useToast()
  const round = useRound()
  const [sel, setSel] = useState(CASES[0])
  const [bots, setBots] = useState(1)
  const [rounds, setRounds] = useState(1)
  const [battle, setBattle] = useState(null)
  const [loot, setLoot] = useState(null) // { items, winnerIdx }
  const timers = useRef([])
  const spinNo = useRef(0) // grows across battles: strips stay mounted and only spin when the key changes
  const lootRef = useRef(null)
  lootRef.current = loot
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const keepLoot = () => { const l = lootRef.current; if (l?.items?.length) store.addItems(l.items) } // unsorted drops go to the inventory

  const cost = round2(sel.price * rounds)
  const running = battle && !battle.done

  const start = () => {
    if (!store.placeBet(cost)) return toast(betError(cost))
    round.finish()
    setLoot(null)
    const players = [{ name: store.nick, avatar: store.avatar, me: true }, ...BOTS.slice(0, bots).map(([name, avatar]) => ({ name, avatar }))]
      .map((p) => ({ ...p, drops: [], lanes: [], target: 0 }))
    const b = { case: sel, rounds, round: 0, players, key: spinNo.current, done: false }
    setBattle(b)
    spinAll(b)
  }

  // All cases of every player spin at the same time: one strip per case, stacked one under another.
  const spinAll = (b) => {
    const players = b.players.map((p) => {
      const lanes = Array.from({ length: b.rounds }, () => {
        const win = rollCase(b.case, rand)
        const strip = Array.from({ length: 56 }, () => rollCase(b.case, rand))
        strip[48] = win
        return { strip, win }
      })
      return { ...p, lanes, target: 48 }
    })
    const nb = { ...b, players, key: ++spinNo.current }
    setBattle(nb)
    const end = { ...nb, round: nb.rounds, players: nb.players.map((p) => ({ ...p, drops: p.lanes.map((l) => l.win) })) }
    round.open((left) => finish(end, left))
    timers.current.push(setTimeout(() => round.finish(), SPIN + (b.rounds - 1) * 180 + 250))
  }

  const finish = (b, left) => {
    const totals = b.players.map((p) => p.drops.reduce((a, d) => a + d.price, 0))
    const best = Math.max(...totals)
    const winners = totals.map((t, i) => (t === best ? i : -1)).filter((i) => i >= 0)
    const winnerIdx = winners[Math.floor(rand() * winners.length)]
    const mine = winnerIdx === 0
    const items = mine ? b.players.flatMap((p) => p.drops).map((d) => ({ ...d, uid: newUid() })) : []
    const value = round2(items.reduce((a, d) => a + d.price, 0))
    setBattle({ ...b, done: true, totals, winnerIdx })
    if (left) { if (items.length) store.addItems(items) } else { setLoot({ items, mine }); round.open(keepLoot) }
    store.record({ game: 'Case Battle', bet: cost, mult: cost ? value / cost : 0, payout: value, currency: 'usd' })
    if (b.players.length === 1) toast({ type: value >= cost ? 'win' : 'info', title: `Дроп на ${fmt(value)}`, msg: b.case.name })
    else if (mine) toast({ type: 'win', title: `Победа! ${fmt(value)}`, msg: 'Все дропы ваши' })
    else toast({ type: 'loss', title: `${b.players[winnerIdx].name} забирает баттл`, msg: `−${fmt(cost)}` })
  }

  const take = (uids) => { const t = loot.items.filter((i) => uids.includes(i.uid)); store.addItems(t); setLoot((l) => ({ ...l, items: l.items.filter((i) => !uids.includes(i.uid)) })); toast({ type: 'info', title: 'В инвентаре', msg: `${t.length} шт.` }) }
  const sell = (uids) => { const t = loot.items.filter((i) => uids.includes(i.uid)); const s = round2(t.reduce((a, i) => a + i.price, 0)); store.credit(s); setLoot((l) => ({ ...l, items: l.items.filter((i) => !uids.includes(i.uid)) })); toast({ type: 'win', title: `+${fmt(s)}`, msg: 'Продано' }) }

  return (
    <div className="fade-up max-w-[1240px] mx-auto space-y-4 max-sm:space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-volt/10 text-volt grid place-items-center"><Swords size={18} /></div>
        <h1 className="font-display text-base sm:text-xl font-extrabold">Case Battle</h1>
        <span className="chip bg-volt text-ink-950">10 кейсов</span>
      </div>

      <div className="grid grid-cols-5 gap-2 max-sm:flex max-sm:overflow-x-auto max-sm:snap-x max-sm:-mx-3 max-sm:px-3 max-sm:scroll-px-3 no-bar">
        {CASES.map((c) => (
          <button key={c.id} disabled={running} onClick={() => setSel(c)}
            className={`rounded-2xl border p-2 max-sm:w-[118px] max-sm:shrink-0 max-sm:snap-start text-left transition hover:-translate-y-0.5 disabled:opacity-50 ${sel.id === c.id ? 'border-volt bg-volt/5 shadow-volt' : 'border-ink-line bg-ink-900'}`}>
            <CaseArt c={c} className="w-full h-16" />
            <div className="text-sm font-extrabold truncate">{c.name}</div>
            <div className="text-xs font-bold text-volt">{fmt(c.price)}</div>
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-4 max-sm:gap-3">
        <div className="card p-4 max-sm:p-3 space-y-4 h-fit max-lg:order-2">
          <div className="max-sm:hidden flex items-center gap-3"><CaseArt c={sel} className="w-20 h-14" /><div><div className="font-extrabold">{sel.name}</div><div className="text-volt font-bold">{fmt(sel.price)}</div></div></div>
          <div>
            <div className="label mb-1.5">Режим</div>
            <div className="grid grid-cols-2 gap-1.5">{MODES.map(([n, t]) => <button key={n} disabled={running} onClick={() => setBots(n)} className={`btn py-2 text-sm ${bots === n ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t}</button>)}</div>
          </div>
          <div>
            <div className="label mb-1.5">Кейсов на игрока</div>
            <div className="grid grid-cols-5 gap-1.5">{[1, 2, 3, 4, 5].map((n) => <button key={n} disabled={running} onClick={() => setRounds(n)} className={`btn py-2 text-sm ${rounds === n ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{n}</button>)}</div>
          </div>
          <Dock><button onClick={start} disabled={running} className="btn-volt w-full py-4 text-lg">{running ? `Открываем ${battle.rounds > 1 ? battle.rounds + ' ' + plural(battle.rounds, 'кейс', 'кейса', 'кейсов') : 'кейс'}…` : bots ? `Начать баттл · ${fmt(cost)}` : `Открыть · ${fmt(cost)}`}</button></Dock>
          <p className="text-xs text-ink-mute">В баттле побеждает тот, у кого дроп дороже. Победитель забирает предметы всех игроков.</p>
          <div>
            <div className="label mb-1.5">Содержимое и шансы</div>
            <div className="space-y-1 max-h-64 overflow-y-auto pr-1">
              {sel.items.map((s) => (
                <div key={s.id} className="flex items-center gap-2 text-xs bg-ink-950 rounded-lg px-2 py-1.5" style={{ boxShadow: `inset 3px 0 0 ${RARITY[s.rarity].color}` }}>
                  <span className="flex-1 truncate font-semibold">{s.name}</span>
                  <span className="text-volt tabular-nums">{fmt(s.price)}</span>
                  <span className="w-12 text-right text-ink-mute tabular-nums">{(s.chance * 100).toFixed(2)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-3 sm:p-4 space-y-3 sm:min-h-[380px] min-w-0">
          {!battle && <div className="h-full min-h-[150px] sm:min-h-[340px] grid place-items-center text-center text-ink-mute"><div><CaseArt c={sel} className="w-48 max-sm:w-28 mx-auto" /><p className="mt-2">Выберите кейс и режим, затем начните.</p></div></div>}
          {battle?.players.map((p, i) => {
            const total = p.drops.reduce((a, d) => a + d.price, 0)
            const win = battle.done && battle.winnerIdx === i && battle.players.length > 1
            return (
              <div key={i} className={`rounded-2xl p-2 sm:p-3 border ${win ? 'border-volt win-glow' : 'border-ink-line'} ${battle.done && !win && battle.players.length > 1 ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-2 mb-2">
                  <Avatar src={p.avatar} size={26} />
                  <span className="font-bold text-sm truncate">{p.name}</span>{!p.me && <Bot size={14} className="text-ink-mute" />}
                  {win && <span className="chip bg-volt text-ink-950 flex items-center gap-1"><Crown size={12} /> Победа</span>}
                  <span className="ml-auto font-extrabold text-volt tabular-nums">{fmt(total)}</span>
                </div>
                <div className="space-y-1.5">
                  {p.lanes.map((l, j) => (
                    <CaseStrip key={j} items={l.strip} target={p.target} spinKey={battle.key} duration={SPIN + j * 180}
                      compact={battle.players.length > 2 || battle.rounds > 1} />
                  ))}
                </div>
                {p.drops.length > 0 && <div className="flex gap-1.5 mt-2 overflow-x-auto">{p.drops.map((d, j) => <div key={j} className="w-24 shrink-0 pop"><SkinCard skin={d} size="sm" /></div>)}</div>}
              </div>
            )
          })}
          {loot && loot.items.length > 0 && (
            <div className="rounded-2xl border border-volt/50 bg-volt/5 p-3 fade-up">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-extrabold">Ваш дроп · {fmt(loot.items.reduce((a, i) => a + i.price, 0))}</span>
                <button onClick={() => take(loot.items.map((i) => i.uid))} className="btn-volt px-3 py-1.5 max-sm:py-2.5 text-sm ml-auto">Забрать всё</button>
                <button onClick={() => sell(loot.items.map((i) => i.uid))} className="btn-ghost px-3 py-1.5 max-sm:py-2.5 text-sm">Продать всё</button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                {loot.items.map((it) => (
                  <SkinCard key={it.uid} skin={it} footer={<div className="grid grid-cols-2 gap-1 mt-1.5">
                    <button onClick={() => take([it.uid])} className="btn bg-volt text-ink-950 py-1 max-sm:py-2 text-[11px]">Забрать</button>
                    <button onClick={() => sell([it.uid])} className="btn-ghost py-1 max-sm:py-2 text-[11px]">Продать</button></div>} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
