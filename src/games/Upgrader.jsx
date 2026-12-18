import { useMemo, useRef, useState } from 'react'
import { TrendingUp, Search, ArrowUpDown } from 'lucide-react'
import SkinCard from '../components/Skin'
import { useStore, useToast } from '../store'
import { SKINS, newUid, RARITY } from '../lib/skins'
import { fmt, rand, round2, clamp, toDisp, fromDisp, dispLabel } from '../lib/format'

const EDGE = 0.95, MAX = 0.8
const R = 110, C = 2 * Math.PI * R

export default function Upgrader() {
  const store = useStore()
  const toast = useToast()
  const [src, setSrc] = useState('inv') // inv | cash
  const [picked, setPicked] = useState([]) // inventory uids
  const [cash, setCash] = useState(10)
  const [target, setTarget] = useState(null)
  const [q, setQ] = useState('')
  const [zone, setZone] = useState('top') // top | bottom
  const [rot, setRot] = useState(0)
  const [anim, setAnim] = useState(false)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const rotRef = useRef(0)
  const [frozen, setFrozen] = useState(null)

  const liveInput = src === 'inv' ? round2(store.inventory.filter((i) => picked.includes(i.uid)).reduce((a, i) => a + i.price, 0)) : Number(cash) || 0
  const liveChance = target && liveInput > 0 && target.price > liveInput ? clamp((liveInput / target.price) * EDGE, 0, MAX) : 0
  const input = frozen ? frozen.input : liveInput
  const chance = frozen ? frozen.chance : liveChance
  const targets = useMemo(() => SKINS.filter((s) => s.price > liveInput && s.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.price - b.price), [input, q])

  // win zone arc (degrees, 0 = top, clockwise)
  const span = chance * 360
  const zStart = zone === 'top' ? -span / 2 : 180 - span / 2

  const go = () => {
    if (!target || !input || busy || target.price <= input) return
    if (src === 'cash') { if (!store.placeBet(input)) return toast({ type: 'loss', title: 'Недостаточно средств' }) }
    else store.removeItems(picked)
    setFrozen({ input, chance })
    const win = rand() < chance
    // choose final pointer angle inside/outside the zone
    const inside = zStart + 2 + rand() * Math.max(0, span - 4)
    const outside = zStart + span + 2 + rand() * Math.max(0, 360 - span - 4)
    const final = ((win ? inside : outside) % 360 + 360) % 360
    const base = rotRef.current - (rotRef.current % 360)
    const to = base + 360 * 6 + final
    rotRef.current = to
    setBusy(true); setRes(null); setAnim(true); setRot(to)
    setTimeout(() => {
      setBusy(false); setRes(win ? 'win' : 'lose')
      if (win) store.addItems([{ ...target, uid: newUid() }])
      store.record({ game: 'Upgrader', bet: input, mult: win ? target.price / input : 0, payout: win ? target.price : 0, currency: 'usd' })
      toast(win ? { type: 'win', title: `Апгрейд удался! ${target.name}`, msg: `${fmt(target.price)} в инвентаре` } : { type: 'loss', title: 'Апгрейд не удался', msg: `−${fmt(input)}` })
      setPicked([])
    }, 5200)
    setTimeout(() => setFrozen(null), 7500)
  }

  const toggle = (uid) => { setFrozen(null); setRes(null) ; setPicked((p) => (p.includes(uid) ? p.filter((x) => x !== uid) : [...p, uid])) }

  return (
    <div className="fade-up max-w-[1240px] mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-xl bg-volt/10 text-volt grid place-items-center"><TrendingUp size={18} /></div>
        <h1 className="text-2xl font-extrabold tracking-tight">Upgrader</h1>
        <span className="chip bg-volt text-ink-950">Шанс до {MAX * 100}%</span>
      </div>

      <div className="grid lg:grid-cols-[1fr_auto_1fr] gap-4 items-stretch">
        {/* input */}
        <div className="card p-4 flex flex-col">
          <div className="flex gap-1.5 mb-3">
            {[['inv', 'Из инвентаря'], ['cash', 'С баланса']].map(([k, t]) => <button key={k} disabled={busy} onClick={() => setSrc(k)} className={`btn flex-1 py-2 text-sm ${src === k ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t}</button>)}
          </div>
          <div className="label mb-2">Ставка: <span className="text-volt font-extrabold">{fmt(input)}</span></div>
          {src === 'cash' ? (
            <div className="flex gap-1.5">
              <input type="number" value={Math.round(toDisp(cash) * 100) / 100} disabled={busy} onChange={(e) => setCash(fromDisp(e.target.value))} className="field font-bold" />
              {[10, 100, 1000].map((v) => <button key={v} disabled={busy} onClick={() => setCash(fromDisp(v))} className="btn-ghost px-3 text-sm">{dispLabel(v)}</button>)}
            </div>
          ) : store.inventory.length === 0 ? (
            <div className="text-sm text-ink-mute flex-1 grid place-items-center text-center p-4">Инвентарь пуст. Откройте кейс в Case Battle или ставьте с баланса.</div>
          ) : (
            <div className="grid grid-cols-3 auto-rows-max gap-2 max-h-[360px] overflow-y-auto pr-1">
              {store.inventory.map((it) => <SkinCard key={it.uid} skin={it} size="sm" selected={picked.includes(it.uid)} onClick={() => !busy && toggle(it.uid)} />)}
            </div>
          )}
        </div>

        {/* ring */}
        <div className="card p-4 flex flex-col items-center justify-center gap-3 lg:w-[340px]">
          <div className="relative w-[260px] h-[260px]">
            <svg viewBox="0 0 260 260" className="absolute inset-0">
              <circle cx="130" cy="130" r={R} fill="none" stroke="#26262B" strokeWidth="18" />
              {chance > 0 && (
                <circle cx="130" cy="130" r={R} fill="none" strokeWidth="18"
                  strokeDasharray={`${C * chance} ${C}`} transform={`rotate(${zStart - 90} 130 130)`}
                  style={{ stroke: 'rgb(var(--volt))', filter: 'drop-shadow(0 0 8px rgb(var(--volt) / .6))', transition: 'stroke-dasharray .3s, transform .3s' }} />
              )}
              {Array.from({ length: 60 }).map((_, i) => <line key={i} x1="130" y1="8" x2="130" y2={i % 5 ? 13 : 17} stroke="#3f3f46" transform={`rotate(${i * 6} 130 130)`} />)}
            </svg>
            <div className="absolute inset-0" style={{ transform: `rotate(${rot}deg)`, transition: anim ? 'transform 5s cubic-bezier(.15,.75,.1,1)' : 'none' }}>
              <div className="absolute left-1/2 top-[6px] -translate-x-1/2 border-x-[9px] border-x-transparent border-t-[22px] border-t-white drop-shadow-[0_0_6px_#fff]" />
            </div>
            <div className="absolute inset-0 grid place-items-center text-center">
              <div>
                <div className={`text-4xl font-extrabold tabular-nums ${res === 'win' ? 'text-volt' : res === 'lose' ? 'text-loss' : ''}`}>{(chance * 100).toFixed(2)}%</div>
                <div className="text-xs text-ink-mute">{res === 'win' ? 'Успех!' : res === 'lose' ? 'Мимо' : 'шанс апгрейда'}</div>
                {target && <div className="text-xs font-bold mt-1">x{(target.price / (input || 1)).toFixed(2)}</div>}
              </div>
            </div>
          </div>
          <button onClick={() => setZone(zone === 'top' ? 'bottom' : 'top')} disabled={busy} className="btn-ghost px-3 py-1.5 text-xs"><ArrowUpDown size={13} /> Зона: {zone === 'top' ? 'сверху' : 'снизу'}</button>
          <button onClick={go} disabled={busy || !target || !input} className="btn-volt w-full py-4 text-lg">{busy ? 'Крутим…' : 'Апгрейд'}</button>
        </div>

        {/* target */}
        <div className="card p-4 flex flex-col">
          <div className="relative mb-3">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск скина" className="field pl-9 py-2 text-sm" />
          </div>
          {target && <div className="mb-3 flex items-center gap-2 text-sm"><span className="label">Цель:</span><span className="font-bold truncate" style={{ color: RARITY[target.rarity].color }}>{target.name}</span><span className="ml-auto text-volt font-extrabold">{fmt(target.price)}</span></div>}
          <div className="grid grid-cols-3 auto-rows-max gap-2 max-h-[360px] overflow-y-auto pr-1">
            {targets.map((s) => <SkinCard key={s.id} skin={s} size="sm" selected={target?.id === s.id} onClick={() => !busy && setTarget(s)} />)}
            {!targets.length && <div className="col-span-3 text-sm text-ink-mute">Нет скинов дороже ставки.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
