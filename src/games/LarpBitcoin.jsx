import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Share2, X, Copy, Activity } from 'lucide-react'
import { useStore, useToast, useRound } from '../store'
import Avatar from '../components/Avatar'
import { makeMarket } from '../lib/market'
import { rand, round2, fmt, toDisp, fromDisp, curSym } from '../lib/format'

const TICK = 250, PER_CANDLE = 8, VISIBLE = 90
const UP = '#16C784', DN = '#EA3943'
const usd = (v) => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const money = (v) => fmt(v) // positions are opened with the casino balance (USD, shown in display currency)
const signed = (v) => (v >= 0 ? '+' : '') + fmt(v)
const pct = (v) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + '%'

/** Procedural BTC: starts around $100K, direction is random at every step. */
function makeFeed() {
  const f = makeMarket({ lo: 40e3, hi: 250e3, start: 90000 + rand() * 20000, sigma: 0.0005, history: 300, perCandle: PER_CANDLE, keep: 400 })
  f.open = f.candles[f.candles.length - VISIBLE].o
  return f
}

export default function LarpBitcoin() {
  const store = useStore()
  const toast = useToast()
  const round = useRound()
  const feed = useRef(null)
  if (!feed.current) feed.current = makeFeed()
  const [price, setPrice] = useState(feed.current.m)
  const [boot, setBoot] = useState(true)
  const [side, setSide] = useState(1)
  const [amt, setAmt] = useState(() => Math.round(toDisp(100)))
  const [lev, setLev] = useState(10)
  const [pos, setPos] = useState([])
  const [closed, setClosed] = useState({ margin: 0, sold: 0 })
  const [bought, setBought] = useState(0)
  const [share, setShare] = useState(null)
  const cv = useRef(null)
  const posRef = useRef(pos); posRef.current = pos

  const value = (p, px) => Math.max(0, p.margin * (1 + p.lev * p.side * (px / p.entry - 1)))

  const closePos = (p, px = feed.current.m, why) => {
    const v = round2(value(p, px))
    store.credit(v)
    store.record({ game: 'Larp Bitcoin', bet: p.margin, mult: v / p.margin, payout: v, currency: 'usd' })
    setPos((l) => l.filter((x) => x.id !== p.id))
    setClosed((c) => ({ margin: c.margin + p.margin, sold: c.sold + v }))
    const pnl = v - p.margin
    if (why !== 'silent') toast({ type: why === 'liq' ? 'loss' : pnl >= 0 ? 'win' : 'loss', title: why === 'liq' ? 'Ликвидация' : signed(pnl), msg: `${p.side > 0 ? 'Long' : 'Short'} ${p.lev}x · ${pct(pnl / p.margin)}` })
    return { ...p, exit: px, value: v }
  }

  const draw = () => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H)
    const f = feed.current
    const N = W < 560 ? 48 : VISIBLE // fewer, wider candles on phones
    const cs = [...f.candles.slice(-(N - 1)), f.cur || { o: f.m, h: f.m, l: f.m, c: f.m, v: 0 }]
    let lo = Math.min(...cs.map((k) => k.l)), hi = Math.max(...cs.map((k) => k.h))
    const padv = (hi - lo) * 0.08 || 1; lo -= padv; hi += padv
    const R = W < 560 ? 58 : 72, cw = (W - R) / N
    const Y = (v) => 10 + (1 - (v - lo) / (hi - lo)) * (H - 30)
    x.font = '600 11px ui-monospace, Menlo, monospace'; x.textBaseline = 'middle'
    for (let i = 0; i <= 5; i++) {
      const v = lo + ((hi - lo) * i) / 5, y = Y(v)
      x.strokeStyle = '#ffffff0a'; x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke()
      x.fillStyle = '#5b6573'; x.fillText(v.toFixed(0), W - R + 8, y)
    }
    const vMax = Math.max(...cs.map((k) => k.v)) || 1
    cs.forEach((k, i) => {
      const h = (k.v / vMax) * (H - 30) * 0.16
      x.fillStyle = (k.c >= k.o ? UP : DN) + '38'; x.fillRect(i * cw + cw * 0.1, H - 20 - h, cw * 0.8, h)
    })
    cs.forEach((k, i) => {
      const cx = i * cw + cw / 2, col = k.c >= k.o ? UP : DN
      x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 1
      x.beginPath(); x.moveTo(cx, Y(k.h)); x.lineTo(cx, Y(k.l)); x.stroke()
      const y1 = Y(Math.max(k.o, k.c)), y2 = Y(Math.min(k.o, k.c))
      x.fillRect(cx - cw * 0.42, y1, cw * 0.84, Math.max(1, y2 - y1))
    })
    for (const p of posRef.current) {
      const y = Y(p.entry); x.strokeStyle = p.side > 0 ? UP : DN; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke(); x.setLineDash([])
      x.fillStyle = p.side > 0 ? UP : DN; x.fillText(`${p.side > 0 ? 'L' : 'S'} ${p.lev}x`, 6, y - 8)
    }
    const y = Y(f.m), up = f.m >= (f.cur?.o ?? f.m)
    x.strokeStyle = up ? UP : DN; x.setLineDash([2, 3]); x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke(); x.setLineDash([])
    x.fillStyle = up ? UP : DN; x.fillRect(W - R + 2, y - 10, R - 4, 20); x.fillStyle = '#04110b'; x.fillText(f.m.toFixed(W < 560 ? 0 : 1), W - R + 8, y)
  }

  useEffect(() => {
    const t = setTimeout(() => setBoot(false), 1100)
    const id = setInterval(() => {
      feed.current.step(); setPrice(feed.current.m)
      for (const p of posRef.current) if (value(p, feed.current.m) <= p.margin * 0.01) closePos(p, feed.current.m, 'liq')
      draw()
    }, TICK)
    const ro = new ResizeObserver(draw); ro.observe(cv.current)
    // leaving the terminal or closing the tab closes positions at market
    round.open(() => { const l = posRef.current; posRef.current = []; l.forEach((p) => closePos(p, feed.current.m, 'silent')) })
    return () => { clearTimeout(t); clearInterval(id); ro.disconnect() }
  }, [])

  const open = () => {
    const m = round2(fromDisp(amt))
    if (!(m > 0)) return toast({ type: 'loss', title: 'Введите сумму' })
    if (!store.placeBet(m)) return toast({ type: 'loss', title: 'Недостаточно средств', msg: 'Пополните баланс или обменяйте SOL в профиле' })
    const p = { id: Math.random().toString(36).slice(2), side, lev, margin: m, entry: feed.current.m, t: Date.now() }
    setPos((l) => [p, ...l]); setBought((b) => b + m)
    toast({ type: 'info', title: `${side > 0 ? 'Long' : 'Short'} ${lev}x открыт`, msg: `${money(m)} @ ${usd(p.entry)}` })
  }

  const f = feed.current
  const chg = price / f.open - 1
  const recent = f.candles.slice(-VISIBLE)
  const hi = Math.max(...recent.map((k) => k.h)), lo = Math.min(...recent.map((k) => k.l))
  const holding = pos.reduce((a, p) => a + value(p, price), 0)
  const openMargin = pos.reduce((a, p) => a + p.margin, 0)
  const upnl = holding - openMargin
  const total = closed.sold - closed.margin + upnl

  const panel = 'bg-[#0d1117] border border-[#1c2430] rounded-xl'
  return (
    <div className="relative max-w-[1400px] mx-auto font-sans text-[#d7dde6]">
      {boot && (
        <div className="absolute inset-0 z-20 grid place-items-center bg-[#07090d] rounded-xl overflow-hidden min-h-[600px]">
          <div className="absolute inset-0 opacity-40 [background:linear-gradient(#1c2430_1px,transparent_1px)_0_0/100%_28px,linear-gradient(90deg,#1c2430_1px,transparent_1px)_0_0/28px_100%] animate-pulse" />
          <div className="relative text-center fade-up">
            <BtcMark size={56} />
            <div className="mt-3 font-mono text-sm tracking-widest text-[#5eead4]">LARP BITCOIN</div>
            <div className="mt-1 font-mono text-xs text-[#5b6573]">перестраиваем терминал…</div>
            <div className="mt-4 h-1 w-48 bg-[#1c2430] rounded overflow-hidden"><div className="h-full bg-[#5eead4] [animation:axload_1s_ease_forwards]" /></div>
          </div>
        </div>
      )}
      <style>{'@keyframes axload{from{width:0}to{width:100%}}'}</style>

      <div className={`space-y-3 transition-all duration-700 ${boot ? 'opacity-0 scale-[.98]' : 'opacity-100'}`}>
        <div className={`${panel} px-4 py-3 max-sm:px-3 max-sm:py-2 flex flex-wrap items-center gap-x-6 max-sm:gap-x-4 gap-y-2 max-sm:gap-y-1`}>
          <div className="max-sm:hidden flex items-center gap-2"><BtcMark size={26} /><span className="font-mono font-bold tracking-wider text-[#5eead4]">LARP BITCOIN</span></div>
          <div className="flex items-center gap-2"><span className="h-6 w-6 rounded-full bg-[#F7931A] text-black grid place-items-center text-xs font-black">₿</span><span className="font-bold">BTC / USD</span><span className="max-sm:hidden text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1c2430] text-[#8b97a7]">DEMO · procedural</span></div>
          <div className={`font-mono text-2xl max-sm:text-xl max-sm:ml-auto font-bold tabular-nums ${chg >= 0 ? 'text-[#16C784]' : 'text-[#EA3943]'}`}>{usd(price)}</div>
          <Stat k="Изм." v={pct(chg)} c={chg >= 0 ? UP : DN} />
          <Stat k="High" v={usd(hi)} /><Stat k="Low" v={usd(lo)} />
          <div className="max-sm:hidden ml-auto flex items-center gap-1.5 text-xs font-mono text-[#5eead4]"><Activity size={14} /> live</div>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-3">
          <div className={`${panel} p-2`}><div className="relative h-[clamp(240px,calc(100dvh-436px),460px)] sm:h-[460px]"><canvas ref={cv} className="absolute inset-0 w-full h-full" /></div></div>

          <div className={`${panel} p-4 max-sm:p-3 space-y-4 max-sm:space-y-3 h-fit`}>
            <Dock slot="bet"><div className="grid grid-cols-2 gap-1 p-1 max-sm:p-0.5 bg-[#07090d] rounded-lg">
              <button onClick={() => setSide(1)} className={`btn py-2 text-sm ${side > 0 ? 'bg-[#16C784] text-black' : 'text-[#8b97a7]'}`}>Buy / Long</button>
              <button onClick={() => setSide(-1)} className={`btn py-2 text-sm ${side < 0 ? 'bg-[#EA3943] text-white' : 'text-[#8b97a7]'}`}>Sell / Short</button>
            </div></Dock>
            <Dock slot="bet"><div className="max-sm:flex max-sm:gap-1.5">
              <div className="max-sm:hidden flex justify-between text-xs mb-1.5"><span className="text-[#8b97a7]">Сумма, {curSym()}</span><span className="text-[#8b97a7]">Баланс <b className="text-white font-mono">{money(store.usd)}</b></span></div>
              <input type="number" inputMode="decimal" aria-label="Сумма" min="0" step="0.1" value={amt} onChange={(e) => setAmt(e.target.value)} className="w-full max-sm:flex-1 max-sm:min-w-0 bg-[#07090d] border border-[#1c2430] rounded-lg px-3 py-2.5 font-mono text-base outline-none focus:border-[#5eead4]" />
              <div className="grid grid-cols-3 gap-1.5 sm:mt-2">{[0.25, 0.5, 1].map((k) => <button key={k} onClick={() => setAmt(Math.floor(toDisp(store.usd) * k * 100) / 100)} className="btn py-1.5 max-sm:px-2 text-xs bg-[#1c2430] text-[#d7dde6] hover:bg-[#263142]">{k * 100}%</button>)}</div>
            </div></Dock>
            <div>
              <div className="text-xs text-[#8b97a7] mb-1.5">Плечо</div>
              <div className="grid grid-cols-4 gap-1.5">{[1, 5, 10, 25].map((l) => <button key={l} onClick={() => setLev(l)} className={`btn py-1.5 max-sm:py-2.5 text-xs ${lev === l ? 'bg-[#5eead4] text-black' : 'bg-[#1c2430] text-[#d7dde6]'}`}>{l}x</button>)}</div>
            </div>
            <Dock><button onClick={open} className={`btn w-full py-3.5 max-sm:py-3 text-base ${side > 0 ? 'bg-[#16C784] text-black hover:brightness-110' : 'bg-[#EA3943] text-white hover:brightness-110'}`}>{side > 0 ? 'Buy / Long' : 'Sell / Short'} {lev}x</button></Dock>
            <p className="text-[11px] text-[#5b6573] leading-relaxed">Покупка за обычный баланс казино (SOL можно обменять в профиле). Цена BTC выдумана и генерируется на лету. При выходе из терминала позиции закрываются по рынку.</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-3">
          <div className={`${panel} p-4 max-sm:order-2`}>
            <div className="flex items-center justify-between mb-3"><span className="text-xs text-[#8b97a7]">P&L сессии</span>
              <button onClick={() => setShare({ title: 'Сессия', pnl: total, pct: bought ? total / bought : 0, side: null })} className="btn text-xs px-2 py-1 max-sm:px-3 max-sm:py-2 bg-[#1c2430] hover:bg-[#263142]"><Share2 size={12} /> Поделиться</button></div>
            <div className={`font-mono text-3xl font-bold ${total >= 0 ? 'text-[#16C784]' : 'text-[#EA3943]'}`}>{signed(total)}</div>
            <div className="grid grid-cols-2 gap-2 mt-4 font-mono text-sm">
              <Cell k="Bought" v={money(bought)} /><Cell k="Sold" v={money(closed.sold)} />
              <Cell k="Holding" v={money(holding)} /><Cell k="Unrealized" v={`${signed(upnl)} · ${openMargin ? pct(upnl / openMargin) : '0.00%'}`} c={upnl >= 0 ? UP : DN} />
            </div>
          </div>

          <div className={`${panel} overflow-hidden`}>
            <div className="px-4 py-2.5 border-b border-[#1c2430] flex items-center text-xs text-[#8b97a7]">
              Позиции <span className="ml-2 px-1.5 rounded bg-[#1c2430] text-white">{pos.length}</span>
              {pos.length > 0 && <button onClick={() => pos.forEach((p) => closePos(p))} className="ml-auto btn px-2 py-1 max-sm:px-3 max-sm:py-2 bg-[#1c2430] hover:bg-[#263142] text-white">Закрыть все</button>}
            </div>
            <div className="sm:hidden divide-y divide-[#1c2430]">
              {pos.length === 0 && <div className="px-3 py-4 text-sm text-[#5b6573]">Нет открытых позиций.</div>}
              {pos.map((p) => {
                const v = value(p, price), pnl = v - p.margin
                return (
                  <div key={p.id} className="p-3 font-mono text-sm">
                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${p.side > 0 ? 'bg-[#16C784]/15 text-[#16C784]' : 'bg-[#EA3943]/15 text-[#EA3943]'}`}>{p.side > 0 ? 'LONG' : 'SHORT'} {p.lev}x</span>
                      <span className="ml-auto font-bold" style={{ color: pnl >= 0 ? UP : DN }}>{signed(pnl)} <span className="text-xs">({pct(pnl / p.margin)})</span></span>
                    </div>
                    <div className="flex items-end gap-2 mt-2">
                      <div className="flex-1 min-w-0 text-xs text-[#8b97a7]"><div className="truncate">Вход {p.entry.toFixed(1)}</div><div>{money(p.margin)} → <span className="text-white">{money(v)}</span></div></div>
                      <button aria-label="Поделиться" onClick={() => setShare({ title: 'Позиция', pnl, pct: pnl / p.margin, side: p.side, lev: p.lev, entry: p.entry, mark: price })} className="btn h-10 w-10 bg-[#1c2430]"><Share2 size={14} /></button>
                      <button onClick={() => closePos(p)} className="btn h-10 px-4 bg-white text-black text-sm">Закрыть</button>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="overflow-x-auto max-sm:hidden">
              <table className="w-full text-sm font-mono">
                <thead className="text-[11px] text-[#5b6573]"><tr>{['Сторона', 'Bought', 'Вход', 'Holding', 'PnL', ''].map((h) => <th key={h} className="text-left font-medium px-4 py-2">{h}</th>)}</tr></thead>
                <tbody>
                  {pos.length === 0 && <tr><td colSpan="6" className="px-4 py-6 text-[#5b6573] font-sans text-sm">Нет открытых позиций.</td></tr>}
                  {pos.map((p) => {
                    const v = value(p, price), pnl = v - p.margin
                    return (
                      <tr key={p.id} className="border-t border-[#1c2430]">
                        <td className="px-4 py-2"><span className={`px-1.5 py-0.5 rounded text-xs font-bold ${p.side > 0 ? 'bg-[#16C784]/15 text-[#16C784]' : 'bg-[#EA3943]/15 text-[#EA3943]'}`}>{p.side > 0 ? 'LONG' : 'SHORT'} {p.lev}x</span></td>
                        <td className="px-4 py-2">{money(p.margin)}</td>
                        <td className="px-4 py-2">{p.entry.toFixed(1)}</td>
                        <td className="px-4 py-2">{money(v)}</td>
                        <td className="px-4 py-2" style={{ color: pnl >= 0 ? UP : DN }}>{signed(pnl)} <span className="text-xs">({pct(pnl / p.margin)})</span></td>
                        <td className="px-4 py-2 text-right whitespace-nowrap">
                          <button onClick={() => setShare({ title: 'Позиция', pnl, pct: pnl / p.margin, side: p.side, lev: p.lev, entry: p.entry, mark: price })} className="btn px-2 py-1 bg-[#1c2430] hover:bg-[#263142] mr-1"><Share2 size={12} /></button>
                          <button onClick={() => closePos(p)} className="btn px-2.5 py-1 bg-white text-black text-xs">Закрыть</button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {share && <ShareCard s={share} nick={store.nick} avatar={store.avatar} onClose={() => setShare(null)} />}
    </div>
  )
}

function BtcMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="#0f1a1f" stroke="#5eead4" strokeOpacity=".5" /><text x="16" y="22" textAnchor="middle" fontSize="16" fontWeight="900" fill="#5eead4">₿</text></svg>
  )
}
const Stat = ({ k, v, c }) => <div className="text-xs"><div className="text-[#5b6573]">{k}</div><div className="font-mono font-bold" style={{ color: c }}>{v}</div></div>
const Cell = ({ k, v, c }) => <div className="bg-[#07090d] border border-[#1c2430] rounded-lg p-2.5"><div className="text-[10px] text-[#5b6573] font-sans">{k}</div><div className="font-bold text-[13px] truncate" style={{ color: c }}>{v}</div></div>

function ShareCard({ s, nick, avatar, onClose }) {
  const toast = useToast()
  const up = s.pnl >= 0
  const text = `LARP BITCOIN · ${s.title}${s.side ? ` ${s.side > 0 ? 'LONG' : 'SHORT'} ${s.lev}x` : ''}: ${signed(s.pnl)} (${pct(s.pct)})`
  return (
    <div className="fixed inset-0 z-[90] bg-black/70 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="pop w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden rounded-2xl p-6 border border-[#1c2430] text-white" style={{ background: up ? 'radial-gradient(circle at 80% 0%, #0f5132 0%, #07090d 60%)' : 'radial-gradient(circle at 80% 0%, #5c1620 0%, #07090d 60%)' }}>
          <div className="absolute -right-10 -bottom-10 opacity-10"><BtcMark size={220} /></div>
          <div className="flex items-center gap-2"><BtcMark size={24} /><span className="font-mono text-sm tracking-widest text-[#5eead4]">LARP BITCOIN</span></div>
          <div className="mt-6 flex items-center gap-2 text-sm"><span className="h-5 w-5 rounded-full bg-[#F7931A] text-black grid place-items-center text-[10px] font-black">₿</span> BTC / USD {s.side && <span className={`px-1.5 rounded text-xs font-bold ${s.side > 0 ? 'bg-[#16C784] text-black' : 'bg-[#EA3943]'}`}>{s.side > 0 ? 'LONG' : 'SHORT'} {s.lev}x</span>}</div>
          <div className="mt-3 font-mono text-6xl max-sm:text-5xl font-bold" style={{ color: up ? UP : DN }}>{pct(s.pct)}</div>
          <div className="font-mono text-xl mt-1">{signed(s.pnl)}</div>
          {s.entry && <div className="grid grid-cols-2 gap-3 mt-5 font-mono text-sm"><div><div className="text-[#5b6573] text-xs">Вход</div>{usd(s.entry)}</div><div><div className="text-[#5b6573] text-xs">Марк</div>{usd(s.mark)}</div></div>}
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-sm"><Avatar src={avatar} size={26} /><b>{nick}</b><span className="ml-auto text-xs text-[#5b6573]">демо · не финансовый совет</span></div>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={() => navigator.clipboard?.writeText(text).then(() => toast({ type: 'info', title: 'Скопировано' }), () => toast({ type: 'loss', title: 'Не удалось скопировать' }))} className="btn-volt flex-1 py-2.5"><Copy size={15} /> Копировать текст</button>
          <button onClick={onClose} className="btn-ghost px-4"><X size={16} /></button>
        </div>
      </div>
    </div>
  )
}
