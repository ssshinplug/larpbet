import Dock from '../components/Dock'
import { useMemo, useState } from 'react'
import { FileStack, X } from 'lucide-react'
import SkinCard from '../components/Skin'
import CaseStrip from '../components/CaseStrip'
import { useStore, useToast, useRound } from '../store'
import { SKINS, newUid } from '../lib/skins'
import { fmt, rand, round2 } from '../lib/format'

const MIN = 3, MAX = 10
// Outcome multiplier of the contract value. EV ≈ 91.5% before snapping to a real skin price.
const OUTCOMES = [[0.25, 24], [0.5, 26], [0.8, 20], [1.2, 14], [1.6, 8], [2.5, 5], [4, 2.4], [8, 0.6]]
const rollMult = () => { let r = rand() * 100; for (const [m, w] of OUTCOMES) { if ((r -= w) < 0) return m } return OUTCOMES[0][0] }
const nearest = (price) => SKINS.reduce((best, s) => (Math.abs(Math.log(s.price / price)) < Math.abs(Math.log(best.price / price)) ? s : best), SKINS[0])
const SPIN = 5200

export default function Contracts({ go }) {
  const store = useStore()
  const toast = useToast()
  const round = useRound()
  const [picked, setPicked] = useState([])
  const [spin, setSpin] = useState(null) // { items, target, key }
  const [busy, setBusy] = useState(false)
  const [won, setWon] = useState(null)

  const inv = store.inventory
  const items = inv.filter((i) => picked.includes(i.uid))
  const total = round2(items.reduce((a, i) => a + i.price, 0))
  const lo = nearest(total * OUTCOMES[0][0]), hi = nearest(total * OUTCOMES[OUTCOMES.length - 1][0])
  const sorted = useMemo(() => [...inv].sort((a, b) => b.price - a.price), [inv])

  const toggle = (uid) => {
    if (busy) return
    setWon(null)
    setPicked((p) => (p.includes(uid) ? p.filter((x) => x !== uid) : p.length >= MAX ? p : [...p, uid]))
  }
  const autoFill = () => { if (busy) return; setWon(null); setPicked(sorted.slice(-MAX).map((i) => i.uid)) }

  const sign = () => {
    if (items.length < MIN) return toast({ type: 'info', title: `Нужно минимум ${MIN} скина` })
    const m = rollMult()
    const result = nearest(total * m)
    // reel: random skins from the contract range, target at 34
    const pool = SKINS.filter((s) => s.price >= lo.price && s.price <= hi.price)
    const reel = Array.from({ length: 42 }, () => pool[Math.floor(rand() * pool.length)])
    reel[34] = result
    store.removeItems(picked)
    setPicked([]); setBusy(true); setWon(null)
    setSpin({ items: reel, target: 34, key: Date.now() })
    const it = { ...result, uid: newUid() }
    round.open(() => {
      store.addItems([it])
      store.record({ game: 'Контракты', bet: total, mult: round2(result.price / total), payout: result.price })
      toast({ type: result.price > total ? 'win' : 'info', title: `${result.name}`, msg: `Контракт на ${fmt(total)} → ${fmt(result.price)}` })
    })
    setTimeout(() => { round.finish(); setBusy(false); setWon({ ...it, from: total }) }, SPIN + 150)
  }

  return (
    <div className="fade-up max-w-[1240px] mx-auto space-y-4 max-sm:space-y-3">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-volt/10 text-volt grid place-items-center"><FileStack size={18} /></div>
        <h1 className="font-display text-base sm:text-xl font-extrabold">Контракты</h1>
        <span className="chip bg-volt text-ink-950">CS</span>
      </div>

      <div className="card p-4 max-sm:p-3">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-4 items-start">
          <div>
            <div className="grid grid-cols-5 gap-2 max-sm:gap-1">
              {Array.from({ length: MAX }).map((_, i) => {
                const s = items[i]
                return s
                  ? <div key={s.uid} className="relative"><SkinCard skin={s} size="sm" onClick={() => toggle(s.uid)} /><X size={14} className="absolute top-1 right-1 text-ink-mute" /></div>
                  : <div key={i} className={`h-[118px] max-sm:h-[72px] rounded-xl border-2 border-dashed grid place-items-center text-xs font-bold ${i < MIN ? 'border-volt/40 text-volt/60' : 'border-ink-line text-ink-mute'}`}>{i + 1}</div>
              })}
            </div>
            {spin && <div className="mt-4"><CaseStrip items={spin.items} target={spin.target} spinKey={spin.key} duration={SPIN} /></div>}
          </div>
          <div className="space-y-3">
            <div className="bg-ink-950 border border-ink-line rounded-xl p-3">
              <div className="label">Стоимость контракта · {items.length}/{MAX}</div>
              <div className="text-2xl font-extrabold text-volt tabular-nums">{fmt(total)}</div>
            </div>
            <div className="bg-ink-950 border border-ink-line rounded-xl p-3 text-sm">
              <div className="label mb-1">Возможный результат</div>
              {total > 0 ? <div className="font-bold tabular-nums">{fmt(lo.price)} — {fmt(hi.price)}</div> : <div className="text-ink-mute">Положите скины в контракт</div>}
              <div className="text-xs text-ink-mute mt-1">От 0.25x до 8x стоимости. Чаще выпадает дешевле, иногда сильно дороже.</div>
            </div>
            <Dock><button onClick={sign} disabled={busy || items.length < MIN} className="btn-volt w-full py-4 text-lg">{busy ? 'Обмен…' : 'Подписать контракт'}</button></Dock>
            <Dock><button onClick={autoFill} disabled={busy || inv.length < MIN} className="btn-ghost w-full py-2 text-sm">Заполнить самыми дешёвыми</button></Dock>
            {won && <div className="pop card border-volt p-3 flex gap-3 items-center">
              <div className="w-24 shrink-0"><SkinCard skin={won} size="sm" /></div>
              <div><div className="label">Получено</div><div className="font-extrabold text-sm">{won.name}</div><div className={`font-extrabold ${won.price >= won.from ? 'text-volt' : 'text-loss'}`}>{(won.price / won.from).toFixed(2)}x</div></div>
            </div>}
          </div>
        </div>
      </div>

      <div className="card p-4 max-sm:p-3">
        <div className="flex items-center justify-between flex-wrap gap-x-2 mb-3">
          <div className="font-extrabold">Мой инвентарь · {inv.length}</div>
          <div className="label">Выберите от {MIN} до {MAX} скинов</div>
        </div>
        {!inv.length ? (
          <div className="text-sm text-ink-mute py-6 text-center">Инвентарь пуст. Выбейте скины в <button onClick={() => go?.('case-battle')} className="text-volt font-bold underline">Case Battle</button>.</div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-8 gap-2 sm:max-h-[460px] overflow-y-auto pr-1">
            {sorted.map((s) => <SkinCard key={s.uid} skin={s} size="sm" selected={picked.includes(s.uid)} dim={busy} onClick={() => toggle(s.uid)} />)}
          </div>
        )}
      </div>
    </div>
  )
}
