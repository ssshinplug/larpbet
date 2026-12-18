import { useEffect, useRef, useState } from 'react'
import { Share2, X, Copy, Users, Droplets, BarChart3, Clock } from 'lucide-react'
import { useStore, useToast } from '../store'
import Avatar from '../components/Avatar'
import { rand } from '../lib/format'

// Fictional memecoin. Market cap wanders ~$0.8M–2M, with occasional pumps and rare moonshots to ~$20M.
const SUPPLY = 1_000_000_000
const SOL_USD = 190 // fixed demo rate
const TICK = 250, PER_CANDLE = 8, VISIBLE = 80
const KEY = 'larpbet.gta6'
const UP = '#22C55E', DN = '#EF4444'
const g = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())
const mc = (v) => (v >= 1e6 ? `$${(v / 1e6).toFixed(2)}M` : `$${(v / 1e3).toFixed(1)}K`)
const solf = (v, d = 3) => `${v < 0 ? '−' : ''}${Math.abs(v).toFixed(d)}`
const pct = (v) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + '%'
const tok = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : v.toFixed(0))
const wallet = () => { const a = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'; let s = ''; for (let i = 0; i < 4; i++) s += a[Math.floor(rand() * a.length)]; return s + '…' + a[Math.floor(rand() * a.length)] + a[Math.floor(rand() * a.length)] }

function loadSaved() { try { return JSON.parse(localStorage.getItem(KEY)) || null } catch { return null } }

function makeFeed(start) {
  const base = Math.log(1.3e6)
  const f = { m: start || 1.1e6 + rand() * 6e5, x: 0, mu: base, ev: null, candles: [], cur: null, n: 0, trades: [], ath: 0 }
  f.x = Math.log(f.m)
  f.step = () => {
    if (!f.ev) {
      if (rand() < 0.0004) f.ev = { left: 30 + Math.floor(rand() * 30), mu: Math.log(6e6 + rand() * 1.4e7), th: 0.07, moon: true }
      else if (rand() < 0.004) f.ev = { left: 12 + Math.floor(rand() * 16), mu: Math.log(2.1e6 + rand() * 1.4e6), th: 0.08 }
      else if (rand() < 0.007) f.ev = { left: 10 + Math.floor(rand() * 10), mu: Math.log(7.5e5 + rand() * 1.5e5), th: 0.08 }
    }
    const mu = f.ev ? f.ev.mu : base, th = f.ev ? f.ev.th : 0.02
    f.x += th * (mu - f.x) + g() * (f.ev?.moon ? 0.03 : 0.012)
    if (f.ev && --f.ev.left <= 0) f.ev = null
    f.x = Math.max(Math.log(5e5), Math.min(Math.log(2.6e7), f.x))
    f.m = Math.exp(f.x); f.ath = Math.max(f.ath, f.m)
    if (!f.cur) f.cur = { o: f.m, h: f.m, l: f.m, c: f.m }
    f.cur.h = Math.max(f.cur.h, f.m); f.cur.l = Math.min(f.cur.l, f.m); f.cur.c = f.m
    if (++f.n % PER_CANDLE === 0) { f.candles.push(f.cur); if (f.candles.length > 300) f.candles.shift(); f.cur = null }
    if (rand() < 0.35) {
      const buy = rand() < (f.ev && f.ev.mu > f.x ? 0.75 : 0.5)
      f.trades.unshift({ id: f.n + '-' + rand(), buy, sol: +(Math.exp(g() * 1.1) * 0.6).toFixed(3), m: f.m, w: wallet(), t: Date.now() })
      f.trades.length = Math.min(f.trades.length, 40)
    }
  }
  f.impact = (usd) => { f.m = Math.max(5e5, f.m * (1 + (usd * 4) / f.m)); f.x = Math.log(f.m); if (f.cur) { f.cur.c = f.m; f.cur.h = Math.max(f.cur.h, f.m); f.cur.l = Math.min(f.cur.l, f.m) } }
  for (let i = 0; i < VISIBLE * PER_CANDLE; i++) f.step()
  if (start) { f.m = start; f.x = Math.log(start) }
  f.open = f.candles[0].o
  return f
}

export default function Axiom() {
  const store = useStore()
  const toast = useToast()
  const saved = useRef(loadSaved())
  const feed = useRef(null)
  if (!feed.current) feed.current = makeFeed(saved.current?.m)
  const [m, setM] = useState(feed.current.m)
  const [tab, setTab] = useState('buy')
  const [amt, setAmt] = useState(0.5)
  const [sellPct, setSellPct] = useState(1)
  const [pos, setPos] = useState(() => ({ tokens: 0, cost: 0, bought: 0, sold: 0, ...(saved.current?.pos || {}) }))
  const [share, setShare] = useState(false)
  const [boot, setBoot] = useState(true)
  const cv = useRef(null)
  const posRef = useRef(pos); posRef.current = pos

  const priceSol = (mcap) => mcap / SUPPLY / SOL_USD
  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify({ m: feed.current.m, pos: posRef.current })) } catch {} }

  const draw = () => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H)
    const f = feed.current
    const cs = [...f.candles.slice(-(VISIBLE - 1)), f.cur || { o: f.m, h: f.m, l: f.m, c: f.m }]
    let lo = Math.min(...cs.map((k) => k.l)), hi = Math.max(...cs.map((k) => k.h))
    const pv = (hi - lo) * 0.1 || 1; lo -= pv; hi += pv
    const R = 64, cw = (W - R) / VISIBLE
    const Y = (v) => 12 + (1 - (v - lo) / (hi - lo)) * (H - 34)
    x.font = '500 11px ui-monospace, Menlo, monospace'; x.textBaseline = 'middle'
    for (let i = 0; i <= 4; i++) {
      const v = lo + ((hi - lo) * i) / 4, y = Y(v)
      x.strokeStyle = '#141414'; x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke()
      x.fillStyle = '#555'; x.fillText(mc(v), W - R + 6, y)
    }
    cs.forEach((k, i) => {
      const cx = i * cw + cw / 2, col = k.c >= k.o ? UP : DN
      x.strokeStyle = col; x.fillStyle = col
      x.beginPath(); x.moveTo(cx, Y(k.h)); x.lineTo(cx, Y(k.l)); x.stroke()
      const y1 = Y(Math.max(k.o, k.c)), y2 = Y(Math.min(k.o, k.c))
      x.fillRect(cx - cw * 0.32, y1, cw * 0.64, Math.max(1, y2 - y1))
    })
    const p = posRef.current
    if (p.tokens > 0) {
      const avg = (p.cost / p.tokens) * SOL_USD * SUPPLY
      if (avg > lo && avg < hi) { const y = Y(avg); x.strokeStyle = '#a1a1aa'; x.setLineDash([3, 4]); x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke(); x.setLineDash([]); x.fillStyle = '#a1a1aa'; x.fillText('ваш вход', 6, y - 8) }
    }
    const y = Y(f.m)
    x.fillStyle = '#fff'; x.fillRect(W - R + 1, y - 9, R - 2, 18); x.fillStyle = '#000'; x.fillText(mc(f.m), W - R + 5, y)
  }

  useEffect(() => {
    const t = setTimeout(() => setBoot(false), 900)
    const id = setInterval(() => { feed.current.step(); setM(feed.current.m); draw(); if (feed.current.n % 8 === 0) persist() }, TICK)
    const ro = new ResizeObserver(draw); ro.observe(cv.current)
    return () => { clearTimeout(t); clearInterval(id); ro.disconnect(); persist() }
  }, [])
  useEffect(() => { persist() }, [pos])

  const buy = () => {
    const s = Math.round(Number(amt) * 1000) / 1000
    if (!(s > 0)) return toast({ type: 'loss', title: 'Введите сумму в SOL' })
    if (!store.placeBet(s, 'sol')) return toast({ type: 'loss', title: 'Недостаточно SOL', msg: 'Пополните баланс в профиле' })
    const f = feed.current
    const got = (s * 0.99) / priceSol(f.m) // 1% fee
    f.impact(s * SOL_USD)
    f.trades.unshift({ id: 'me' + Date.now(), buy: true, sol: s, m: f.m, w: 'Вы', me: true, t: Date.now() })
    setPos((p) => ({ ...p, tokens: p.tokens + got, cost: p.cost + s, bought: p.bought + s }))
    setM(f.m); draw()
    toast({ type: 'info', title: `Куплено ${tok(got)} $GTA6`, msg: `${s} SOL · MC ${mc(f.m)}` })
  }
  const sell = (k = sellPct) => {
    const p = posRef.current
    if (!(p.tokens > 0)) return toast({ type: 'loss', title: 'Нет токенов для продажи' })
    const f = feed.current
    const qty = p.tokens * k, recv = qty * priceSol(f.m) * 0.99, costPart = p.cost * k
    f.impact(-recv * SOL_USD)
    f.trades.unshift({ id: 'me' + Date.now(), buy: false, sol: +recv.toFixed(3), m: f.m, w: 'Вы', me: true, t: Date.now() })
    store.credit(recv, 'sol')
    store.record({ game: 'Larp Axiom', bet: costPart, mult: costPart ? recv / costPart : 0, payout: recv, currency: 'sol' })
    setPos({ ...p, tokens: k >= 1 ? 0 : p.tokens - qty, cost: k >= 1 ? 0 : p.cost - costPart, sold: p.sold + recv })
    setM(f.m); draw()
    const pnl = recv - costPart
    toast({ type: pnl >= 0 ? 'win' : 'loss', title: `Продано на ${solf(recv)} SOL`, msg: `PnL ${pnl >= 0 ? '+' : ''}${solf(pnl)} SOL` })
  }

  const f = feed.current
  const ps = priceSol(m)
  const value = pos.tokens * ps
  const upnl = value - pos.cost
  const total = pos.sold + value - pos.bought
  const chg = m / f.open - 1
  const holders = 2400 + Math.round(Math.log(m) * 180) % 900
  const box = 'border border-[#1a1a1a] rounded-lg'

  return (
    <div className="relative max-w-[1400px] mx-auto text-[#e5e5e5]">
      {boot && (
        <div className="absolute inset-0 z-20 bg-black grid place-items-center min-h-[600px] rounded-lg">
          <div className="text-center fade-up"><Coin size={64} /><div className="mt-3 text-sm font-bold tracking-[0.3em]">LARP AXIOM</div><div className="text-xs text-[#666] mt-1 font-mono">загружаем $GTA6…</div></div>
        </div>
      )}
      <div className={`space-y-2 transition-opacity duration-500 ${boot ? 'opacity-0' : 'opacity-100'}`}>
        {/* token header */}
        <div className={`${box} bg-black px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-3`}>
          <div className="flex items-center gap-3">
            <Coin size={40} />
            <div>
              <div className="flex items-center gap-2"><span className="font-extrabold text-lg">GTA 6</span><span className="text-[#777] text-sm">$GTA6</span></div>
              <div className="text-[11px] font-mono text-[#555]">GTA6x…vIpump · Solana</div>
            </div>
          </div>
          <div><div className="text-[11px] text-[#666]">Market cap</div><div className="font-mono text-xl font-bold">{mc(m)}</div></div>
          <div><div className="text-[11px] text-[#666]">Изм.</div><div className="font-mono font-bold" style={{ color: chg >= 0 ? UP : DN }}>{pct(chg)}</div></div>
          <div><div className="text-[11px] text-[#666]">Цена</div><div className="font-mono text-sm">${(m / SUPPLY).toFixed(6)}</div></div>
          <Info icon={Droplets} k="Ликвидность" v={mc(m * 0.11)} /><Info icon={BarChart3} k="Объём" v={mc(m * 0.6)} /><Info icon={Users} k="Холдеры" v={holders.toLocaleString('en-US')} /><Info icon={Clock} k="ATH" v={mc(f.ath)} />
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_330px] gap-2">
          <div className="space-y-2 min-w-0">
            <div className={`${box} bg-black p-1`}><div className="relative h-[360px] sm:h-[440px]"><canvas ref={cv} className="absolute inset-0 w-full h-full" /></div></div>
            {/* trades */}
            <div className={`${box} bg-black overflow-hidden`}>
              <div className="px-4 py-2 border-b border-[#1a1a1a] text-xs text-[#888] flex gap-4"><span className="text-white font-bold">Сделки</span><span>live</span></div>
              <div className="max-h-[230px] overflow-y-auto font-mono text-xs">
                <div className="grid grid-cols-[60px_1fr_1fr_1fr] px-4 py-1.5 text-[#555]"><span>Тип</span><span>SOL</span><span>MC</span><span className="text-right">Кошелёк</span></div>
                {f.trades.slice(0, 30).map((t) => (
                  <div key={t.id} className={`grid grid-cols-[60px_1fr_1fr_1fr] px-4 py-1 ${t.me ? 'bg-white/5' : ''}`}>
                    <span style={{ color: t.buy ? UP : DN }}>{t.buy ? 'Buy' : 'Sell'}</span>
                    <span>{t.sol.toFixed(3)}</span><span className="text-[#888]">{mc(t.m)}</span><span className={`text-right ${t.me ? 'text-white font-bold' : 'text-[#666]'}`}>{t.w}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className={`${box} bg-black p-4 space-y-4`}>
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#0d0d0d] rounded-md">
                <button onClick={() => setTab('buy')} className={`btn py-2 text-sm rounded-md ${tab === 'buy' ? 'bg-[#22C55E] text-black' : 'text-[#888]'}`}>Купить</button>
                <button onClick={() => setTab('sell')} className={`btn py-2 text-sm rounded-md ${tab === 'sell' ? 'bg-[#EF4444] text-white' : 'text-[#888]'}`}>Продать</button>
              </div>
              {tab === 'buy' ? (<>
                <div>
                  <div className="flex justify-between text-xs mb-1.5 text-[#777]"><span>Сумма, SOL</span><span>Баланс <b className="text-white font-mono">{store.sol.toFixed(3)}</b></span></div>
                  <input type="number" min="0" step="0.1" value={amt} onChange={(e) => setAmt(e.target.value)} className="w-full bg-[#0a0a0a] border border-[#222] rounded-md px-3 py-2.5 font-mono text-base outline-none focus:border-white/40" />
                  <div className="grid grid-cols-4 gap-1.5 mt-2">{[0.1, 0.5, 1, 5].map((v) => <button key={v} onClick={() => setAmt(v)} className="btn py-1.5 text-xs bg-[#111] border border-[#222] hover:border-white/30">{v}</button>)}</div>
                  <div className="text-xs text-[#666] mt-2 font-mono">≈ {tok(((Number(amt) || 0) * 0.99) / ps)} $GTA6</div>
                </div>
                <button onClick={buy} className="btn w-full py-3.5 bg-[#22C55E] text-black hover:brightness-110">Купить $GTA6</button>
              </>) : (<>
                <div>
                  <div className="flex justify-between text-xs mb-1.5 text-[#777]"><span>Доля позиции</span><span>У вас <b className="text-white font-mono">{tok(pos.tokens)}</b></span></div>
                  <div className="grid grid-cols-4 gap-1.5">{[0.25, 0.5, 0.75, 1].map((v) => <button key={v} onClick={() => setSellPct(v)} className={`btn py-2 text-xs border ${sellPct === v ? 'bg-white text-black border-white' : 'bg-[#111] border-[#222]'}`}>{v * 100}%</button>)}</div>
                  <div className="text-xs text-[#666] mt-2 font-mono">≈ {solf(pos.tokens * sellPct * ps * 0.99)} SOL</div>
                </div>
                <button onClick={() => sell()} disabled={!pos.tokens} className="btn w-full py-3.5 bg-[#EF4444] text-white hover:brightness-110">Продать {sellPct * 100}%</button>
              </>)}
              <p className="text-[11px] text-[#555] leading-relaxed">Спотовая покупка за SOL, комиссия 1%. Монета вымышленная, график генерируется. Позиция сохраняется между заходами.</p>
            </div>

            <div className={`${box} bg-black p-4`}>
              <div className="flex items-center justify-between mb-2"><span className="text-xs text-[#777]">Ваш P&L</span>
                <button onClick={() => setShare(true)} className="btn text-xs px-2 py-1 bg-[#111] border border-[#222] hover:border-white/30"><Share2 size={12} /> Поделиться</button></div>
              <div className="font-mono text-3xl font-bold" style={{ color: total >= 0 ? UP : DN }}>{total >= 0 ? '+' : ''}{solf(total)} <span className="text-sm">SOL</span></div>
              <div className="grid grid-cols-2 gap-1.5 mt-3 font-mono text-[13px]">
                <Cell k="Bought" v={`${solf(pos.bought)} SOL`} /><Cell k="Sold" v={`${solf(pos.sold)} SOL`} />
                <Cell k="Holding" v={`${solf(value)} SOL`} sub={`${tok(pos.tokens)} $GTA6`} />
                <Cell k="Unrealized" v={`${upnl >= 0 ? '+' : ''}${solf(upnl)}`} sub={pos.cost ? pct(upnl / pos.cost) : '0.00%'} c={upnl >= 0 ? UP : DN} />
              </div>
              {pos.tokens > 0 && <button onClick={() => sell(1)} className="btn w-full mt-3 py-2 text-sm bg-white text-black">Продать всё</button>}
            </div>
          </div>
        </div>
      </div>
      {share && <ShareCard total={total} pct={pos.bought ? total / pos.bought : 0} m={m} nick={store.nick} avatar={store.avatar} onClose={() => setShare(false)} />}
    </div>
  )
}

function Coin({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <defs><linearGradient id="gta6c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F472B6" /><stop offset=".55" stopColor="#FB923C" /><stop offset="1" stopColor="#FACC15" /></linearGradient></defs>
      <circle cx="20" cy="20" r="19" fill="url(#gta6c)" /><circle cx="20" cy="20" r="15.5" fill="none" stroke="#000" strokeOpacity=".25" />
      <text x="20" y="26" textAnchor="middle" fontSize="16" fontWeight="900" fontFamily="Georgia, serif" fontStyle="italic" fill="#111">VI</text>
    </svg>
  )
}
const Info = ({ icon: I, k, v }) => <div className="hidden md:block"><div className="text-[11px] text-[#666] flex items-center gap-1"><I size={11} />{k}</div><div className="font-mono text-sm">{v}</div></div>
const Cell = ({ k, v, sub, c }) => <div className="bg-[#0a0a0a] border border-[#1a1a1a] rounded-md p-2.5"><div className="text-[10px] text-[#666] font-sans">{k}</div><div className="font-bold truncate" style={{ color: c }}>{v}</div>{sub && <div className="text-[11px] text-[#666] truncate" style={{ color: c }}>{sub}</div>}</div>

function ShareCard({ total, pct: p, m, nick, avatar, onClose }) {
  const toast = useToast()
  const up = total >= 0
  const text = `$GTA6 на LARP AXIOM: ${up ? '+' : ''}${total.toFixed(3)} SOL (${pct(p)}) · MC ${mc(m)}`
  return (
    <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="pop w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden rounded-2xl p-6 border border-[#222] bg-black text-white">
          <div className="absolute -right-12 -top-12 opacity-20"><Coin size={220} /></div>
          <div className="text-xs tracking-[0.3em] text-[#888]">LARP AXIOM</div>
          <div className="mt-6 flex items-center gap-2"><Coin size={28} /><b>$GTA6</b><span className="text-[#666] text-sm">MC {mc(m)}</span></div>
          <div className="mt-3 font-mono text-6xl font-bold" style={{ color: up ? UP : DN }}>{pct(p)}</div>
          <div className="font-mono text-xl mt-1">{up ? '+' : ''}{total.toFixed(3)} SOL</div>
          <div className="mt-6 pt-4 border-t border-white/10 flex items-center gap-2 text-sm"><Avatar src={avatar} size={26} /><b>{nick}</b><span className="ml-auto text-xs text-[#555]">демо · не финансовый совет</span></div>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={() => navigator.clipboard?.writeText(text).then(() => toast({ type: 'info', title: 'Скопировано' }), () => toast({ type: 'loss', title: 'Не удалось скопировать' }))} className="btn flex-1 py-2.5 bg-white text-black"><Copy size={15} /> Копировать текст</button>
          <button onClick={onClose} className="btn-ghost px-4"><X size={16} /></button>
        </div>
      </div>
    </div>
  )
}
