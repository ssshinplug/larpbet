import Dock from '../components/Dock'
import { useMemo, useRef, useState } from 'react'
import { Settings, Zap, Volume2, VolumeX, Search, ArrowDownWideNarrow, ArrowUpNarrowWide, Backpack, Package, X } from 'lucide-react'
import SkinArt, { baseName } from '../components/SkinArt'
import { useStore, useToast, useRound } from '../store'
import { burst } from '../lib/burst'
import { SKINS, newUid, RARITY } from '../lib/skins'
import { fmt, rand, round2, clamp, toDisp, fromDisp, curSym, betError } from '../lib/format'

const EDGE = 0.95, MAX = 0.8
const SZ = 300, CX = SZ / 2, R = 118, C = 2 * Math.PI * R
const MULTS = [1.5, 2, 3, 5, 10, 20]
const GHOST = { id: 'ghost', type: 'rifle', name: 'AK-47 | Ghost', price: 0, rarity: 'blue' }

/* tiny WebAudio blips, no assets */
let actx
const beep = (freq, at = 0, dur = 0.05, vol = 0.05, type = 'square') => {
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)()
    const t = actx.currentTime + at, o = actx.createOscillator(), g = actx.createGain()
    o.type = type; o.frequency.value = freq
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02)
  } catch {}
}

function Chevrons({ dir = 'up', className = '' }) {
  const d = dir === 'up' ? 'M4 16 L16 6 L28 16 L28 22 L16 12 L4 22 Z' : 'M4 6 L16 16 L28 6 L28 12 L16 22 L4 12 Z'
  return (
    <div className={`flex flex-col items-center -space-y-2 ${className}`}>
      {[0.35, 1, 0.35].map((o, i) => <svg key={i} viewBox="0 0 32 28" className="w-16 h-14 max-sm:w-9 max-sm:h-8" style={{ opacity: o, animation: `chev 1.6s ${i * 0.18}s ease-in-out infinite` }}><path d={d} style={{ fill: 'rgb(var(--volt))' }} /></svg>)}
    </div>
  )
}

/** compact price for tiles: no kopecks once the number gets long */
const short = (usd) => {
  const v = toDisp(usd)
  if (v < 1000) return fmt(usd)
  const s = Math.round(v).toLocaleString('ru-RU')
  return curSym() === '$' ? '$' + s : s + ' ' + curSym()
}

function Tile({ skin, selected, onClick, dim }) {
  const r = RARITY[skin.rarity] || RARITY.blue
  const [w, n] = skin.name.split(' | ')
  const pre = /^StatTrak™/.test(w) ? 'StatTrak™' : /^Souvenir/.test(w) ? 'Souvenir' : ''
  const star = skin.type === 'knife' || skin.type === 'gloves' ? '★' : ''
  return (
    <button onClick={onClick} disabled={dim}
      className={`relative text-left rounded-xl overflow-hidden border bg-gradient-to-b from-ink-800 to-ink-950 transition hover:-translate-y-0.5 disabled:opacity-40 ${selected ? 'border-volt win-glow' : 'border-ink-line hover:border-zinc-600'}`}
      style={{ boxShadow: selected ? undefined : `inset 0 -2px 0 ${r.color}` }}>
      <div className="absolute inset-0 opacity-40" style={{ background: `radial-gradient(ellipse at 50% 55%, ${r.color}55, transparent 62%)` }} />
      <div className="relative flex justify-between items-start px-2 pt-1.5">
        <span className="text-[11px] font-bold" style={{ color: r.color }}>{star}</span>
        <div className="text-right leading-tight">
          <div className="text-[11px] font-extrabold text-volt tabular-nums whitespace-nowrap">{short(skin.price)}</div>
          {skin.wear && <div className="text-[9px] font-bold text-ink-mute">{skin.wear}</div>}
        </div>
      </div>
      <div className="relative h-14 px-2 grid place-items-center"><SkinArt skin={skin} rarityColor={r.color} className="w-full max-h-full" /></div>
      <div className="relative px-2 pb-2 text-center leading-tight">
        <div className="text-[9px] text-ink-mute truncate">{pre && <span className={pre === 'Souvenir' ? 'text-yellow-300' : 'text-orange-400'}>{pre} </span>}{baseName(w)}</div>
        <div className="text-[11px] font-bold truncate">{n}</div>
      </div>
    </button>
  )
}

/** Big skin preview inside the left/right stage cards. */
function Stage({ skins, dir, title, sub, footer, onClear }) {
  const has = skins.length > 0
  const main = skins[0]
  const color = main ? (RARITY[main.rarity] || RARITY.blue).color : null
  return (
    <div className="card relative overflow-hidden flex flex-col min-h-[340px] max-sm:min-h-[176px] lg:h-[380px]">
      <div className="absolute inset-0 pointer-events-none" style={{ background: `radial-gradient(circle at 50% 55%, ${has ? color + '40' : 'rgb(var(--volt) / .14)'}, transparent 60%)` }} />
      <div className="relative text-center pt-5 px-4 max-sm:pt-3 max-sm:px-2">
        <div className="font-extrabold text-sm max-sm:text-xs">{has ? (skins.length > 1 ? `Выбрано предметов: ${skins.length}` : main.name.split(' | ')[1]) : title}</div>
        <div className="text-xs text-ink-mute mt-1 max-sm:text-[10px]">{has ? (skins.length > 1 ? 'Суммарная стоимость ниже' : baseName(main.name.split(' | ')[0])) : sub}</div>
      </div>
      {has && onClear && <button onClick={onClear} className="absolute right-3 top-3 max-sm:right-1 max-sm:top-1 h-8 w-8 rounded-lg bg-ink-800 border border-ink-line grid place-items-center text-ink-mute hover:text-white"><X size={15} /></button>}
      <div className="relative flex-1 grid place-items-center px-6 max-sm:px-3">
        {!has ? (
          <div className="relative w-full grid place-items-center">
            <SkinArt skin={GHOST} rarityColor="#27272a" className="w-[86%] opacity-30 grayscale" />
            <div className="absolute inset-0 grid place-items-center"><Chevrons dir={dir} /></div>
          </div>
        ) : skins.length === 1 ? (
          <SkinArt skin={main} rarityColor={color} className="w-[88%] pop drop-shadow-[0_10px_24px_rgba(0,0,0,.6)]" />
        ) : (
          <div className="grid grid-cols-2 gap-2 w-full">
            {skins.slice(0, 4).map((s, i) => <div key={s.uid || i} className="relative rounded-xl bg-ink-950/60 border border-ink-line p-2"><SkinArt skin={s} rarityColor={(RARITY[s.rarity] || RARITY.blue).color} className="w-full" />{i === 3 && skins.length > 4 && <div className="absolute inset-0 grid place-items-center bg-ink-950/70 rounded-xl font-extrabold">+{skins.length - 3}</div>}</div>)}
          </div>
        )}
      </div>
      <div className="relative px-4 pb-4 max-sm:px-3 max-sm:pb-3">{footer}</div>
    </div>
  )
}

export default function Upgrader() {
  const store = useStore()
  const toast = useToast()
  const round = useRound()
  const [picked, setPicked] = useState([])
  const [cash, setCash] = useState(0)
  const [target, setTarget] = useState(null)
  const [q, setQ] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [desc, setDesc] = useState(true)
  const [list, setList] = useState('mine') // phones show one catalogue at a time
  const [zone, setZone] = useState('bottom')
  const [fast, setFast] = useState(false)
  const [sound, setSound] = useState(true)
  const [menu, setMenu] = useState(false)
  const [rot, setRot] = useState(0)
  const [dur, setDur] = useState(0)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [frozen, setFrozen] = useState(null)
  const rotRef = useRef(0)
  const spinning = useRef(false)
  const thaw = useRef(null)

  const items = store.inventory.filter((i) => picked.includes(i.uid))
  const liveInput = round2(items.reduce((a, i) => a + i.price, 0) + (Number(cash) || 0))
  const liveChance = target && liveInput > 0 && target.price > liveInput ? clamp((liveInput / target.price) * EDGE, 0, MAX) : 0
  const input = frozen ? frozen.input : liveInput
  const chance = frozen ? frozen.chance : liveChance
  const canGo = !!target && liveInput > 0 && target.price > liveInput && !busy
  const mult = target && input ? target.price / input : 0

  const targets = useMemo(() => {
    const lo = from === '' ? 0 : fromDisp(from), hi = to === '' ? Infinity : fromDisp(to)
    const ql = q.trim().toLowerCase()
    return SKINS.filter((s) => s.price > liveInput && s.price >= lo && s.price <= hi && (!ql || s.name.toLowerCase().includes(ql)))
      .sort((a, b) => (desc ? b.price - a.price : a.price - b.price))
  }, [liveInput, q, from, to, desc])

  const span = chance * 360
  const zStart = zone === 'top' ? -span / 2 : 180 - span / 2

  const reset = () => { clearTimeout(thaw.current); setFrozen(null); setRes(null) }
  const toggle = (uid) => { if (busy) return; reset(); setPicked((p) => (p.includes(uid) ? p.filter((x) => x !== uid) : [...p, uid])) }
  const pickMult = (m) => {
    if (busy || !liveInput) return
    const want = liveInput * m
    const best = SKINS.filter((s) => s.price > liveInput).sort((a, b) => Math.abs(a.price - want) - Math.abs(b.price - want))[0]
    if (best) { reset(); setTarget(best) }
  }

  const go = () => {
    // stake only what is selected right now: `input` may still show the previous, already lost bet
    const input = liveInput, chance = liveChance
    if (!canGo || spinning.current) return
    const c = Number(cash) || 0
    if (c > 0 && !store.placeBet(c)) return toast(betError(c))
    if (picked.length) store.removeItems(picked)
    spinning.current = true
    clearTimeout(thaw.current)
    setFrozen({ input, chance })
    const win = rand() < chance
    const gap = Math.min(2, span / 4) // keeps the arrow off the very edge, also in a zone of a few degrees
    const inside = zStart + gap + rand() * (span - 2 * gap)
    const outside = zStart + span + 2 + rand() * Math.max(0, 360 - span - 4)
    const final = ((win ? inside : outside) % 360 + 360) % 360
    const base = rotRef.current - (rotRef.current % 360)
    const spins = fast ? 3 : 6
    const target360 = base + 360 * spins + final
    const D = fast ? 2 : 5
    const delta = target360 - rotRef.current
    rotRef.current = target360
    if (sound) { // a tick every 15° along an ease-out-cubic curve
      const n = Math.floor(delta / 15)
      for (let i = 1; i <= n; i++) beep(1400, D * (1 - Math.cbrt(1 - i / n)) * 0.98, 0.025, 0.025)
    }
    round.open(() => {
      if (win) store.addItems([{ ...target, uid: newUid() }])
      store.record({ game: 'Upgrader', bet: input, mult: win ? target.price / input : 0, payout: win ? target.price : 0, currency: 'usd' })
      toast(win ? { type: 'win', title: `Апгрейд удался! ${target.name}`, msg: `${fmt(target.price)} в инвентаре` } : { type: 'loss', title: 'Апгрейд не удался', msg: `−${fmt(input)}` })
      if (win && target.price / input >= 5) burst(target.price / input)
    })
    setBusy(true); setRes(null); setDur(D); setRot(target360)
    setTimeout(() => {
      spinning.current = false
      setBusy(false); setRes(win ? 'win' : 'lose')
      if (sound) win ? [660, 880, 1320].forEach((f, i) => beep(f, i * 0.09, 0.14, 0.05, 'triangle')) : beep(160, 0, 0.3, 0.06, 'sawtooth')
      round.finish()
      setPicked([]); setCash(0)
      thaw.current = setTimeout(() => { setFrozen(null); setRes(null) }, 2350) // keep the result on the ring for a moment
    }, D * 1000 + 150)
  }

  const arcColor = res === 'lose' ? '#ef4444' : null
  return (
    <div className="fade-up max-w-[1240px] mx-auto space-y-4 max-sm:space-y-3">
      <style>{'@keyframes chev{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'}</style>
      {/* header */}
      <div className="relative flex items-center justify-center h-11">
        <div className="absolute left-0">
          <button onClick={() => setMenu(!menu)} className="h-9 w-9 rounded-xl bg-ink-800 border border-ink-line grid place-items-center text-ink-mute hover:text-white"><Settings size={16} /></button>
          {menu && (
            <div className="absolute z-20 top-11 left-0 w-60 card p-3 space-y-2 shadow-2xl">
              <div className="label">Зона выигрыша</div>
              <div className="grid grid-cols-2 gap-1.5">{[['bottom', 'Снизу'], ['top', 'Сверху']].map(([k, t]) => <button key={k} disabled={busy} onClick={() => setZone(k)} className={`btn py-1.5 max-sm:py-2.5 text-xs ${zone === k ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t}</button>)}</div>
              <div className="text-[11px] text-ink-mute">Шанс до {MAX * 100}%, RTP {EDGE * 100}%.</div>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <svg viewBox="0 0 32 32" className="w-8 h-8"><path d="M4 18 L16 8 L28 18 L28 24 L16 14 L4 24 Z" style={{ fill: 'rgb(var(--volt))' }} /><path d="M4 10 L16 0 L28 10 L28 14 L16 5 L4 14 Z" style={{ fill: 'rgb(var(--volt) / .55)' }} /></svg>
          <h1 className="font-display text-xl font-extrabold">Upgrader</h1>
        </div>
      </div>

      {/* stage */}
      <div className="grid max-sm:grid-cols-2 lg:grid-cols-[1fr_340px_1fr] gap-4 max-sm:gap-2 items-stretch">
        <Stage skins={items} dir="down" title="Выберите предметы и/или баланс" sub="Можно выбрать несколько предметов"
          onClear={items.length ? () => { if (!busy) { reset(); setPicked([]) } } : null}
          footer={
            <div className="space-y-2">
              <Dock slot="bet"><div className="flex items-center gap-1.5">
                <div className="relative flex-1 min-w-0">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-volt font-bold text-sm">{curSym()}</span>
                  <input type="number" min="0" placeholder="Баланс" disabled={busy} value={cash ? Math.round(toDisp(cash) * 100) / 100 : ''}
                    onChange={(e) => { reset(); setCash(Math.min(store.usd, Math.max(0, fromDisp(e.target.value)))) }} className="field pl-8 py-2 text-sm font-bold" />
                </div>
                {[['½', () => setCash(round2(cash / 2))], ['MAX', () => setCash(store.usd)]].map(([t, f]) => <button key={t} disabled={busy} onClick={() => { reset(); f() }} className="btn-ghost px-3 max-sm:px-4 py-2 max-sm:py-3 text-xs">{t}</button>)}
              </div></Dock>
              <div className="flex justify-between text-sm"><span className="text-ink-mute">Ставка</span><span className="font-extrabold text-volt tabular-nums">{fmt(input)}</span></div>
            </div>
          } />

        {/* ring */}
        <div className="relative flex flex-col items-center justify-center py-2 max-sm:py-0 max-sm:col-span-2 max-sm:order-first">
          <div className="relative max-sm:[zoom:.72]" style={{ width: SZ, height: SZ }}>
            <svg viewBox={`0 0 ${SZ} ${SZ}`} className="absolute inset-0">
              <defs>
                <linearGradient id="upArc" gradientUnits="userSpaceOnUse" x1="0" y1={CX} x2="0" y2={zone === 'top' ? CX - R - 13 : CX + R + 13}>
                  <stop offset=".1" stopColor="rgb(var(--volt))" /><stop offset=".65" stopColor="#f59e0b" /><stop offset="1" stopColor="#ef4444" />
                </linearGradient>
                <radialGradient id="upCore"><stop offset="0" stopColor="#1f1f24" /><stop offset="1" stopColor="#0e0e11" /></radialGradient>
              </defs>
              <circle cx={CX} cy={CX} r={146} fill="none" stroke="#26262b" strokeWidth="1.5" />
              {Array.from({ length: 72 }).map((_, i) => <line key={i} x1={CX} y1={CX - 142} x2={CX} y2={CX - (i % 6 ? 136 : 132)} stroke="#34343b" strokeWidth={i % 6 ? 1 : 2} transform={`rotate(${i * 5} ${CX} ${CX})`} />)}
              <circle cx={CX} cy={CX} r={R} fill="none" stroke="#1c1c21" strokeWidth="26" />
              {Array.from({ length: 48 }).map((_, i) => <line key={i} x1={CX} y1={CX - R - 13} x2={CX} y2={CX - R + 13} stroke="#0b0b0d" strokeWidth="2" transform={`rotate(${i * 7.5} ${CX} ${CX})`} />)}
              {chance > 0 && (
                <g style={{ filter: 'drop-shadow(0 0 10px rgb(var(--volt) / .45))' }}>
                  <circle cx={CX} cy={CX} r={R} fill="none" strokeWidth="26" stroke={arcColor || 'url(#upArc)'}
                    strokeDasharray={`${C * chance} ${C}`} transform={`rotate(${zStart - 90} ${CX} ${CX})`} style={{ transition: 'stroke-dasharray .35s, transform .35s' }} />
                  {Array.from({ length: 48 }).map((_, i) => <line key={i} x1={CX} y1={CX - R - 13} x2={CX} y2={CX - R + 13} stroke="#0b0b0d" strokeOpacity=".55" strokeWidth="2" transform={`rotate(${i * 7.5} ${CX} ${CX})`} />)}
                </g>
              )}
              <circle cx={CX} cy={CX} r={R - 18} fill="url(#upCore)" stroke="#26262b" />
            </svg>
            {/* pointer */}
            <div className="absolute inset-0" style={{ transform: `rotate(${rot}deg)`, transition: dur ? `transform ${dur}s cubic-bezier(.22,.61,.36,1)` : 'none' }}>
              <svg viewBox="0 0 20 36" className="absolute left-1/2 -translate-x-1/2" style={{ top: CX - R - 22, width: 20, height: 36, filter: 'drop-shadow(0 0 6px rgb(var(--volt)))' }}>
                <path d="M10 0 L20 14 L13 14 L13 36 L7 36 L7 14 L0 14 Z" fill="#fff" />
              </svg>
            </div>
            <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
              <div>
                <div className={`text-4xl font-black tabular-nums ${res === 'win' ? 'text-volt' : res === 'lose' ? 'text-loss' : ''}`}>{(chance * 100).toFixed(2)}%</div>
                <div className="text-xs text-ink-mute mt-0.5">{res === 'win' ? 'Успех!' : res === 'lose' ? 'Не повезло' : 'шанс апгрейда'}</div>
                {mult > 0 && <div className="chip bg-ink-800 border border-ink-line inline-block mt-2">x{mult.toFixed(2)}</div>}
              </div>
            </div>
          </div>
          <button onClick={() => setFast(!fast)} title="Быстрая прокрутка" className={`absolute left-0 bottom-0 h-9 w-9 max-sm:h-11 max-sm:w-11 rounded-xl grid place-items-center border border-ink-line ${fast ? 'bg-volt text-ink-950' : 'bg-ink-800 text-ink-mute'}`}><Zap size={16} /></button>
          <button onClick={() => setSound(!sound)} title="Звук" className={`absolute right-0 bottom-0 h-9 w-9 max-sm:h-11 max-sm:w-11 rounded-xl grid place-items-center border border-ink-line ${sound ? 'bg-volt/15 text-volt' : 'bg-ink-800 text-ink-mute'}`}>{sound ? <Volume2 size={16} /> : <VolumeX size={16} />}</button>
        </div>

        <Stage skins={target ? [target] : []} dir="up" title="Выберите предмет для апгрейда" sub="Каталог «Прокачать до» ниже"
          onClear={target ? () => { if (!busy) { reset(); setTarget(null) } } : null}
          footer={target ? (
            <div className="flex justify-between items-center text-sm"><span className="chip" style={{ background: RARITY[target.rarity].color + '26', color: RARITY[target.rarity].color }}>{RARITY[target.rarity].name}{target.wear ? ` · ${target.wear}` : ''}</span><span className="font-extrabold text-volt tabular-nums">{fmt(target.price)}</span></div>
          ) : <div className="h-6" />} />
      </div>

      <div className="flex justify-center max-sm:hidden">
        <Dock><button onClick={go} disabled={!canGo} className="btn-volt w-full sm:max-w-[340px] py-4 text-lg">
          <svg viewBox="0 0 32 32" className="w-5 h-5"><path d="M4 18 L16 8 L28 18 L28 24 L16 14 L4 24 Z M4 10 L16 0 L28 10 L28 14 L16 5 L4 14 Z" fill="currentColor" /></svg>
          {busy ? 'Крутим…' : 'Улучшить'}
        </button></Dock>
      </div>

      {/* catalogues */}
      <div className="sm:hidden grid grid-cols-2 gap-1 p-1 bg-ink-900 border border-ink-line rounded-xl">
        {[['mine', `Мой инвентарь · ${store.inventory.length}`], ['up', 'Прокачать до']].map(([k, t]) => <button key={k} onClick={() => setList(k)} className={`btn py-2.5 text-sm ${list === k ? 'bg-volt text-ink-950' : 'text-ink-mute'}`}>{t}</button>)}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className={`card overflow-hidden ${list === 'mine' ? '' : 'max-sm:hidden'}`}>
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-ink-line bg-ink-800/50">
            <div className="h-9 w-9 rounded-xl bg-volt text-ink-950 grid place-items-center"><Backpack size={16} /></div>
            <div className="font-extrabold">Мой инвентарь</div>
            <span className="ml-auto text-xs text-ink-mute">{store.inventory.length} шт · {fmt(store.inventory.reduce((a, i) => a + i.price, 0))}</span>
          </div>
          {store.inventory.length === 0 ? (
            <div className="h-[360px] max-sm:h-[240px] grid place-items-center text-center p-6">
              <div>
                <Package size={34} className="mx-auto text-ink-mute" />
                <div className="font-extrabold text-lg mt-3">Инвентарь пуст</div>
                <div className="text-sm text-ink-mute mt-1">Откройте кейсы или апгрейдьте с баланса</div>
                <button onClick={() => { location.hash = 'case-battle' }} className="btn-volt px-5 py-2.5 mt-4">Открыть кейсы</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 p-3 sm:max-h-[420px] overflow-y-auto">
              {store.inventory.map((it) => <Tile key={it.uid} skin={it} selected={picked.includes(it.uid)} onClick={() => toggle(it.uid)} />)}
            </div>
          )}
        </div>

        <div className={`card overflow-hidden ${list === 'up' ? '' : 'max-sm:hidden'}`}>
          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5 border-b border-ink-line bg-ink-800/50">
            <div className="flex items-center gap-1.5 font-extrabold mr-1"><svg viewBox="0 0 32 32" className="w-4 h-4"><path d="M4 18 L16 8 L28 18 L28 24 L16 14 L4 24 Z" style={{ fill: 'rgb(var(--volt))' }} /></svg>Прокачать до</div>
            <button onClick={() => setDesc(!desc)} title="Сортировка по цене" className="h-9 w-9 rounded-xl bg-ink-950 border border-ink-line grid place-items-center text-zinc-300">{desc ? <ArrowDownWideNarrow size={15} /> : <ArrowUpNarrowWide size={15} />}</button>
            <div className="relative flex-1 min-w-[110px]">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Название" className="field pl-8 py-2 text-sm" />
            </div>
            <div className="flex max-sm:w-full">
              <input type="number" value={from} onChange={(e) => setFrom(e.target.value)} placeholder={`${curSym()} от`} className="field w-20 max-sm:flex-1 py-2 text-sm rounded-r-none" />
              <input type="number" value={to} onChange={(e) => setTo(e.target.value)} placeholder={`${curSym()} до`} className="field w-20 max-sm:flex-1 py-2 text-sm rounded-l-none border-l-0" />
            </div>
          </div>
          <div className="flex gap-1.5 px-3 pt-3 overflow-x-auto">
            {MULTS.map((m) => <button key={m} disabled={busy || !liveInput} onClick={() => pickMult(m)} className="btn-ghost px-3 py-1.5 max-sm:py-2.5 text-xs shrink-0">x{m}</button>)}
            <span className="text-[11px] text-ink-mute self-center ml-1 whitespace-nowrap">{SKINS.length} скинов</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2 p-3 sm:max-h-[420px] overflow-y-auto">
            {targets.map((s) => <Tile key={s.id} skin={s} selected={target?.id === s.id} onClick={() => { if (!busy) { reset(); setTarget(s) } }} />)}
            {!targets.length && <div className="col-span-full text-sm text-ink-mute p-6 text-center">Нет скинов дороже ставки в этом диапазоне.</div>}
          </div>
        </div>
      </div>
    </div>
  )
}
