import { useRef, useState } from 'react'
import { Upload, Check, RotateCcw, Package, Wallet, Coins, History, Palette, ArrowLeftRight } from 'lucide-react'
import Avatar, { PRESETS, PresetAvatar } from './Avatar'
import SkinCard from './Skin'
import { useStore, useToast } from '../store'
import { fmt, round2, roundM, CURRENCIES, fromDisp, toDisp, dispLabel, getDisplay, curSym, SOL_USD } from '../lib/format'
import { THEMES } from '../lib/themes'

function BalanceBlock({ cur, label, icon: I, quick }) {
  const store = useStore()
  const toast = useToast()
  const [amt, setAmt] = useState('')
  const key = cur === 'SOL' ? 'sol' : 'usd'
  const val = store[key]
  const apply = (mode) => {
    const n = cur === 'SOL' ? round2(Number(amt)) : fromDisp(Number(amt))
    if (!(n >= 0) || amt === '') return toast({ type: 'loss', title: 'Введите сумму' })
    const next = mode === 'set' ? n : mode === 'add' ? val + n : Math.max(0, val - n)
    store.patch({ [key]: round2(next) })
    toast({ type: 'info', title: `Баланс: ${fmt(next, cur)}` })
    setAmt('')
  }
  return (
    <div className="card p-5 max-sm:p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-volt/10 text-volt grid place-items-center"><I size={18} /></div>
        <div><div className="label">{label}</div><div className="text-2xl font-extrabold tabular-nums">{fmt(val, cur)}</div></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {quick.map((q) => (
          <button key={q} onClick={() => { const add = cur === 'SOL' ? q : fromDisp(q); store.patch((s) => ({ [key]: s[key] + add })); toast({ type: 'win', title: `+${fmt(add, cur)}`, msg: 'Баланс пополнен' }) }}
            className="btn-ghost py-2 max-sm:py-2.5 text-sm">+{cur === 'SOL' ? q.toLocaleString('en-US') : dispLabel(q)}</button>
        ))}
      </div>
      <div className="flex gap-2 flex-wrap">
        <input type="number" min="0" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="Сумма" className="field flex-1 min-w-[120px] max-sm:basis-full" />
        <button onClick={() => apply('set')} className="btn-volt px-3 max-sm:px-1 max-sm:flex-1 max-sm:py-2.5 text-sm">Установить</button>
        <button onClick={() => apply('add')} className="btn-ghost px-3 max-sm:px-1 max-sm:flex-1 max-sm:py-2.5 text-sm">Добавить</button>
        <button onClick={() => apply('sub')} className="btn-ghost px-3 max-sm:px-1 max-sm:flex-1 max-sm:py-2.5 text-sm">Вычесть</button>
      </div>
      <button onClick={() => { store.patch({ [key]: 0 }); toast({ type: 'info', title: `Баланс ${cur} обнулён` }) }} className="mt-3 max-sm:mt-1 max-sm:py-2 text-xs text-ink-mute hover:text-loss">Обнулить</button>
    </div>
  )
}

/** SOL ⇄ casino balance exchange at the fixed demo rate. */
export function Exchange() {
  const store = useStore()
  const toast = useToast()
  const [dir, setDir] = useState('sol2usd')
  const [amt, setAmt] = useState('')
  const toUsd = dir === 'sol2usd'
  const n = Number(amt) || 0
  // input is in SOL when selling SOL, otherwise in the display currency
  const solAmt = toUsd ? roundM(n) : roundM(fromDisp(n) / SOL_USD)
  const usdAmt = toUsd ? round2(n * SOL_USD) : round2(fromDisp(n))
  const max = () => setAmt(toUsd ? String(store.sol) : String(Math.floor(toDisp(store.usd) * 100) / 100))
  const go = () => {
    if (!(n > 0)) return toast({ type: 'loss', title: 'Введите сумму' })
    if (toUsd) {
      if (store.sol < solAmt - 1e-9) return toast({ type: 'loss', title: 'Недостаточно SOL' })
      store.patch((s) => ({ sol: roundM(s.sol - solAmt), usd: round2(s.usd + usdAmt) }))
      toast({ type: 'win', title: `+${fmt(usdAmt)}`, msg: `Обменяно ${fmt(solAmt, 'SOL')}` })
    } else {
      if (store.usd < usdAmt - 1e-9) return toast({ type: 'loss', title: 'Недостаточно средств' })
      store.patch((s) => ({ usd: round2(s.usd - usdAmt), sol: roundM(s.sol + solAmt) }))
      toast({ type: 'win', title: `+${fmt(solAmt, 'SOL')}`, msg: `Обменяно ${fmt(usdAmt)}` })
    }
    setAmt('')
  }
  return (
    <div className="card p-5 max-sm:p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="h-10 w-10 rounded-xl bg-volt/10 text-volt grid place-items-center"><ArrowLeftRight size={18} /></div>
        <div><div className="font-extrabold">Обмен SOL ⇄ {getDisplay()}</div><div className="label">Курс: 1 SOL = {fmt(SOL_USD)}</div></div>
      </div>
      <div className="grid grid-cols-2 gap-1 p-1 bg-ink-950 rounded-xl mb-3">
        <button onClick={() => { setDir('sol2usd'); setAmt('') }} className={`btn py-2 text-sm ${toUsd ? 'bg-volt text-ink-950' : 'text-ink-mute'}`}>SOL → {getDisplay()}</button>
        <button onClick={() => { setDir('usd2sol'); setAmt('') }} className={`btn py-2 text-sm ${!toUsd ? 'bg-volt text-ink-950' : 'text-ink-mute'}`}>{getDisplay()} → SOL</button>
      </div>
      <div className="flex justify-between mb-1.5"><span className="label">Отдаёте</span><span className="label">Доступно: <span className="text-zinc-300">{toUsd ? fmt(store.sol, 'SOL') : fmt(store.usd)}</span></span></div>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-volt font-bold">{toUsd ? '◎' : curSym()}</span>
          <input type="number" min="0" value={amt} onChange={(e) => setAmt(e.target.value)} placeholder="0" className="field pl-8 font-bold" />
        </div>
        <button onClick={max} className="btn-ghost px-3 text-sm">MAX</button>
      </div>
      <div className="mt-3 bg-ink-950 border border-ink-line rounded-xl px-3 py-2.5 flex justify-between text-sm">
        <span className="text-ink-mute">Получите</span>
        <span className="font-extrabold text-volt tabular-nums">{toUsd ? fmt(usdAmt) : fmt(solAmt, 'SOL')}</span>
      </div>
      <button onClick={go} className="btn-volt w-full py-3 mt-3">Обменять</button>
    </div>
  )
}

export default function Profile() {
  const store = useStore()
  const toast = useToast()
  const file = useRef(null)
  const [confirm, setConfirm] = useState(false)
  const timer = useRef(null)

  const setNick = (v) => {
    store.patch({ nick: v.slice(0, 24) })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => toast({ type: 'info', title: 'Профиль сохранён', ms: 1500 }), 700)
  }
  const upload = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    const img = new Image()
    img.onload = () => {
      // downscale to 160px to keep localStorage small
      const c = document.createElement('canvas'); const s = 160; c.width = c.height = s
      const k = Math.max(s / img.width, s / img.height)
      c.getContext('2d').drawImage(img, (s - img.width * k) / 2, (s - img.height * k) / 2, img.width * k, img.height * k)
      store.patch({ avatar: c.toDataURL('image/webp', 0.85) })
      toast({ type: 'info', title: 'Аватар обновлён' })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(f)
    e.target.value = ''
  }
  const stats = store.history.filter((h) => h.currency !== 'sol').reduce((a, h) => ({ n: a.n + 1, wag: a.wag + h.bet, pnl: a.pnl + h.profit, best: Math.max(a.best, h.mult) }), { n: 0, wag: 0, pnl: 0, best: 0 })

  return (
    <div className="max-w-[1100px] mx-auto space-y-4 fade-up">
      <div className="card p-4 sm:p-6 flex flex-col sm:flex-row gap-6 max-sm:gap-4 items-start">
        <div className="relative">
          <Avatar src={store.avatar} size={104} className="ring-2 ring-volt" />
          <button onClick={() => file.current?.click()} className="absolute -bottom-1 -right-1 h-9 w-9 rounded-full bg-volt text-ink-950 grid place-items-center shadow-volt"><Upload size={16} /></button>
          <input ref={file} type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={upload} />
        </div>
        <div className="flex-1 w-full">
          <label className="label block" htmlFor="nick">Никнейм</label>
          <input id="nick" value={store.nick} onChange={(e) => setNick(e.target.value)} className="field mt-1.5 text-lg font-bold max-w-md" />
          <div className="label mt-4 mb-2">Встроенные аватарки</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((_, i) => {
              const on = store.avatar === `preset:${i}`
              return (
                <button key={i} onClick={() => store.patch({ avatar: `preset:${i}` })} className={`relative h-11 w-11 rounded-full overflow-hidden ring-2 transition ${on ? 'ring-volt' : 'ring-transparent hover:ring-ink-line'}`}>
                  <PresetAvatar i={i} />{on && <Check size={14} className="absolute inset-0 m-auto text-white drop-shadow" />}
                </button>
              )
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:min-w-[260px]">
          {[['Ставок', stats.n], ['Оборот', fmt(stats.wag)], ['P&L', fmt(stats.pnl)], ['Макс. x', stats.best.toFixed(2) + 'x']].map(([k, v]) => (
            <div key={k} className="bg-ink-950 border border-ink-line rounded-xl p-3"><div className="label">{k}</div><div className="font-extrabold tabular-nums mt-0.5 truncate">{v}</div></div>
          ))}
        </div>
      </div>


      <div className="card p-5 max-sm:p-4 grid md:grid-cols-2 gap-6">
        <div>
          <div className="flex items-center gap-2 font-extrabold mb-3"><Wallet size={18} className="text-volt" /> Валюта сайта</div>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(CURRENCIES).map(([k, c]) => (
              <button key={k} onClick={() => { store.patch({ cur: k }); toast({ type: 'info', title: `Валюта: ${c.name}` }) }}
                className={`rounded-xl border p-3 text-left transition ${store.cur === k ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-950 hover:border-zinc-600'}`}>
                <div className="text-2xl font-extrabold text-volt">{c.sym}</div>
                <div className="text-sm font-bold">{c.name}</div>
                <div className="text-[11px] text-ink-mute">{k === 'USD' ? 'базовая' : `1 $ = ${c.rate} ${c.sym}`}</div>
              </button>
            ))}
          </div>
          <p className="text-xs text-ink-mute mt-2">Балансы, ставки и цены скинов пересчитываются по курсу НБ РК на 14.12.2026.</p>
        </div>
        <div>
          <div className="flex items-center gap-2 font-extrabold mb-3"><Palette size={18} className="text-volt" /> Тема сайта</div>
          <div className="grid grid-cols-3 gap-2">
            {Object.entries(THEMES).map(([k, t]) => (
              <button key={k} onClick={() => store.patch({ theme: k })}
                className={`rounded-xl border p-2.5 text-left transition ${store.theme === k ? 'border-volt' : 'border-ink-line hover:border-zinc-600'}`} style={{ background: t.ink[1] }}>
                <div className="flex gap-1 mb-2">
                  <span className="h-5 w-5 rounded-md" style={{ background: t.accent }} />
                  <span className="h-5 w-5 rounded-md border border-white/10" style={{ background: t.ink[0] }} />
                  <span className="h-5 w-5 rounded-md border border-white/10" style={{ background: t.ink[3] }} />
                </div>
                <div className="text-xs font-bold text-white flex items-center gap-1">{store.theme === k && <Check size={12} />}{t.name}</div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <BalanceBlock cur="USD" label={`Баланс казино (${getDisplay()})`} icon={Wallet} quick={{ USD: [100, 1000, 10000, 100000], RUB: [1000, 10000, 100000, 1000000], KZT: [5000, 50000, 500000, 5000000] }[getDisplay()]} />
        <BalanceBlock cur="SOL" label="Баланс Larp Axiom (SOL)" icon={Coins} quick={[1, 10, 100, 1000]} />
      </div>
      <Exchange />

      <div className="card p-5 max-sm:p-4">
        <div className="flex items-center gap-2 font-extrabold mb-3"><Package size={18} className="text-volt" /> Инвентарь скинов CS <span className="chip bg-ink-800 text-ink-mute">{store.inventory.length}</span></div>
        {store.inventory.length === 0 ? (
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square rounded-xl border border-dashed border-ink-line grid place-items-center text-ink-line"><Package size={20} /></div>)}
            <p className="col-span-full text-sm text-ink-mute mt-1">Пусто. Скины из Case Battle и Upgrader попадают сюда, их можно продать обратно на баланс.</p>
          </div>
        ) : (<>
          <div className="flex flex-wrap items-center gap-3 mb-3 text-sm">
            <span className="text-ink-mute">Стоимость: <b className="text-volt">{fmt(store.inventory.reduce((a, i) => a + i.price, 0))}</b></span>
            <button onClick={() => { const s = store.sellItems(store.inventory.map((i) => i.uid)); toast({ type: 'win', title: `Продано на ${fmt(s)}` }) }} className="btn-volt px-3 py-1.5 text-sm ml-auto">Продать всё</button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 auto-rows-max gap-2 max-sm:max-h-[60dvh] sm:max-h-[420px] overflow-y-auto pr-1">
            {store.inventory.map((it) => (
              <SkinCard key={it.uid} skin={it} footer={
                <button onClick={() => { const s = store.sellItems([it.uid]); toast({ type: 'win', title: `+${fmt(s)}`, msg: `Продано: ${it.name}` }) }} className="btn-ghost w-full mt-1.5 py-1 max-sm:py-2 text-[11px]">Продать</button>} />
            ))}
          </div>
        </>)}
      </div>

      <div className="card p-5 max-sm:p-4">
        <div className="flex items-center gap-2 font-extrabold mb-3"><History size={18} className="text-volt" /> История ставок</div>
        <div className="max-h-72 overflow-y-auto text-sm divide-y divide-ink-line">
          {store.history.length === 0 && <div className="text-ink-mute">Ставок ещё не было.</div>}
          {store.history.map((h, i) => (
            <div key={i} className="flex gap-3 max-sm:gap-y-0.5 max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] py-2">
              <span className="w-28 max-sm:w-auto font-semibold truncate">{h.game}</span>
              <span className="text-ink-mute tabular-nums max-sm:order-3 max-sm:text-xs">{new Date(h.t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
              <span className="ml-auto tabular-nums max-sm:order-4 max-sm:text-xs max-sm:text-ink-mute">{fmt(h.bet, h.currency === 'sol' ? 'SOL' : 'USD')} × {h.mult.toFixed(2)}</span>
              <span className={`w-24 max-sm:w-auto text-right font-bold tabular-nums ${h.profit > 0 ? 'text-volt' : h.profit < 0 ? 'text-loss' : ''}`}>{h.profit > 0 ? '+' : ''}{fmt(h.profit, h.currency === 'sol' ? 'SOL' : 'USD')}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        {confirm ? (
          <div className="flex flex-wrap justify-end items-center gap-2 text-sm"><span className="text-ink-mute">Сбросить профиль, балансы и историю?</span>
            <button onClick={() => { store.reset(); setConfirm(false); toast({ type: 'info', title: 'Профиль сброшен' }) }} className="btn px-3 py-2 bg-loss text-white">Да, сбросить</button>
            <button onClick={() => setConfirm(false)} className="btn-ghost px-3 py-2">Отмена</button></div>
        ) : <button onClick={() => setConfirm(true)} className="btn-ghost px-3 py-2 text-sm"><RotateCcw size={14} /> Сбросить всё</button>}
      </div>
    </div>
  )
}
