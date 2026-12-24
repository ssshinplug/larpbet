import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Share2, X, Copy, Star, Globe, Send, Heart, ChevronDown, ShieldCheck, Users, Crosshair, Flame, Boxes, Ghost, UserCheck, Clock, Wallet } from 'lucide-react'
import { useStore, useToast } from '../store'
import Avatar, { PresetAvatar } from '../components/Avatar'
import { rand, SOL_USD } from '../lib/format'
import { makeMarket, gauss } from '../lib/market'

// Fictional memecoin. Market cap walks randomly between $100K and $120M.
const MC_MIN = 1e5, MC_MAX = 1.2e8
const DEPTH = 4 // how strongly the player's own orders move the price
const SUPPLY = 1_000_000_000
const TICK = 250, PER_CANDLE = 8, VISIBLE = 90, CANDLE_MS = TICK * PER_CANDLE
const KEY = 'larpbet.gta6', CHART_KEY = 'larpbet.gta6.chart' // position and chart are stored apart: the small one must always fit
const FEE = 0.01, DAY = 900 // candles shown as the '24h' change
const UP = '#2ebd85', DN = '#f6465d', ACC = '#3fe0b0', BLUE = '#6b8afd'
const BG = '#0c0d10', LINE = '#1c1d23', MUTED = '#7c7f8b'
const TFS = [{ k: 1, l: '2s' }, { k: 5, l: '10s' }, { k: 15, l: '30s' }, { k: 30, l: '1m' }]
const short = (v) => { const a = Math.abs(v); return a >= 999.5e3 ? (v / 1e6).toFixed(a >= 1e7 ? 1 : 2) + 'M' : a >= 1e3 ? (v / 1e3).toFixed(a >= 1e5 ? 0 : 1) + 'K' : a >= 1 ? v.toFixed(2) : v.toFixed(3) }
const SUBS = '₀₁₂₃₄₅₆₇₈₉'
const tiny = (v) => {
  if (!v) return '0'
  if (v >= 1) return v.toFixed(2)
  const zeros = Math.floor(-Math.log10(v))
  const digits = Math.round(v * 10 ** (zeros + 3)).toString().replace(/0+$/, '') || '0'
  return zeros >= 3 ? `0.0${String(zeros).split('').map((d) => SUBS[d]).join('')}${digits}` : v.toFixed(zeros + 3)
}
const pct = (v) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(2) + '%'
const tok = (v) => (v >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(1) + 'K' : v.toFixed(0))
const ago = (t) => { const s = Math.max(0, Math.floor((Date.now() - t) / 1000)); return s < 60 ? s + 's' : s < 3600 ? Math.floor(s / 60) + 'm' : Math.floor(s / 3600) + 'h' }
const hms = (t) => new Date(t).toISOString().slice(11, 19)
const pick = (a) => a[Math.floor(rand() * a.length)]
const AL = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const trader = () => AL[Math.floor(rand() * AL.length)] + AL[Math.floor(rand() * AL.length)] + AL[Math.floor(rand() * AL.length)]

const NAMES = ['wokk1', 'sony sony', 'Darwinv', 'meqzzy', 'chill guy', 'DTGroup', 'philthyd', 'vicecity', 'lucia_fan', 'jasonbag', 'leonida', 'degen.sol', 'paperhand', 'moonboi', 'rockstar_ins', 'grinder']
const POSTS = [
  'Просто откупай просадки, всё будет хорошо 🙏', 'conviction never leaves', 'GTA 6 скоро получит трейлер 3, держу до релиза 👀',
  'Кто продаёт на 800K тот потом плачет на 8M', 'Дев не продал ни одного токена, это сигнал', 'just buy the dips all is good',
  'Слух: сюжет растянут на 10 глав, 5 новых выйдут разом. Если правда — это луна', 'Снова зашёл на 1 SOL, я не учусь',
  'Перестаньте говорить людям что делать. Хотят продавать — пусть продают, нам больше достанется',
  'Графики рисуют сами себя, а я держу', 'Леонида ждёт нас всех 🌴', 'просто буду и дальше постить контент lol',
  'кто тут с 4 месяцев? отзовитесь', 'ATH снова будет, это вопрос времени', 'Купил на хаях, продал на лоях. Классика',
]

const load = (key) => { try { return JSON.parse(localStorage.getItem(key)) || null } catch { return null } }

function makeFeed(start, saved) {
  const f = makeMarket({ lo: MC_MIN, hi: MC_MAX, start: start || Math.exp(Math.log(4e5) + rand() * Math.log(20)), sigma: 0.008, history: 2700, perCandle: PER_CANDLE, saved })
  const restored = !!saved && f.n === saved.n
  f.trades = restored ? saved.trades : []; f.fees = restored ? saved.fees : 6.45e3 + rand() * 2e3
  const now = Date.now()
  const addTrade = (buy, m, t) => {
    const sol = +(Math.exp(gauss() * 1.1) * 0.6).toFixed(3)
    f.fees += sol * SOL_USD * 0.01
    f.trades.unshift({ id: f.n + '-' + rand(), buy, sol, m, w: trader(), t, ci: f.ci })
    if (f.trades.length > 400) f.trades.length = 400
  }
  // the last candle is "now": the market stands still while the terminal is closed
  f.t0 = now - f.ci * CANDLE_MS
  if (!restored) f.candles.slice(-280).forEach((k, i, a) => addTrade(rand() < (k.c >= k.o ? 0.7 : 0.3), k.l + (k.h - k.l) * rand(), now - (a.length - i - rand()) * CANDLE_MS))
  const step = f.step
  f.step = () => { step(); if (rand() < 0.35) addTrade(rand() < (f.last >= 0 ? 0.8 : 0.2), f.m, Date.now()) }
  // Orders move the price along a curve, so splitting an order or buying and selling right back earns nothing.
  f.quoteBuy = (usd) => (SUPPLY / DEPTH) * Math.log(1 + (DEPTH * usd) / f.m) // tokens for usd
  f.quoteSell = (tokens) => (f.m / DEPTH) * (1 - Math.exp((-DEPTH * tokens) / SUPPLY)) // usd for tokens
  f.impact = (tokens) => f.push((DEPTH * tokens) / SUPPLY)
  if (restored && start && Math.abs(start / f.m - 1) > 1e-9) f.push(Math.log(start / f.m)) // chart is older than the position
  return f
}

function makePost(f, mine) {
  const holdUsd = Math.exp(gauss() * 1.6 + 3.5)
  return { id: 'p' + Date.now() + rand(), name: pick(NAMES), av: Math.floor(rand() * 8), likes: Math.floor(rand() * 5), hold: holdUsd, pnl: -0.95 + rand() * 1.4, text: pick(POSTS), t: Date.now() - (mine ? 0 : rand() * 3.6e6 * 2), ...(mine || {}) }
}

export default function Axiom() {
  const store = useStore()
  const toast = useToast()
  const saved = useRef(load(KEY))
  const chartSaved = useRef(null)
  const feed = useRef(null)
  if (!feed.current) feed.current = makeFeed(saved.current?.m, (chartSaved.current = load(CHART_KEY)))
  const [m, setM] = useState(feed.current.m)
  const [tab, setTab] = useState('buy')
  const [amt, setAmt] = useState('0.5')
  const [pos, setPos] = useState(() => ({ tokens: 0, cost: 0, bought: 0, sold: 0, ...(saved.current?.pos || {}) }))
  const [share, setShare] = useState(false)
  const [boot, setBoot] = useState(true)
  const [unit, setUnit] = useState('USD') // chart / table unit
  const [metric, setMetric] = useState('mc') // 'mc' | 'price'
  const [tf, setTf] = useState(1)
  const [logScale, setLogScale] = useState(false)
  const [tradeTab, setTradeTab] = useState('all')
  const [posts, setPosts] = useState(() => chartSaved.current?.posts || Array.from({ length: 9 }, () => makePost(feed.current)).sort((a, b) => b.t - a.t))
  const [pane, setPane] = useState('trades') // phones show one block under the chart: trades | posts | info
  const [draft, setDraft] = useState('')
  const [fav, setFav] = useState(false)
  const [, force] = useState(0)
  const cv = useRef(null)
  const hover = useRef(null)
  const posRef = useRef(pos)
  const updatePos = (p) => { posRef.current = p; setPos(p); persist() }
  const postsRef = useRef(posts); postsRef.current = posts
  const view = useRef({}); view.current = { unit, metric, tf, logScale }

  const priceSol = (mcap) => mcap / SUPPLY / SOL_USD
  const conv = (mcapUsd, v = view.current) => (v.metric === 'price' ? mcapUsd / SUPPLY : mcapUsd) / (v.unit === 'SOL' ? SOL_USD : 1)
  const fv = (x, v = view.current) => (v.metric === 'price' ? tiny(x) : short(x))
  const pre = (v = view.current) => (v.unit === 'USD' ? '$' : '')
  const suf = (v = view.current) => (v.unit === 'SOL' ? ' SOL' : '')
  const persist = () => {
    const f = feed.current
    try { localStorage.setItem(KEY, JSON.stringify({ m: f.m, pos: posRef.current })) } catch {}
    try { localStorage.setItem(CHART_KEY, JSON.stringify({ ...f.snapshot(), trades: f.trades, fees: f.fees, posts: postsRef.current })) } catch {}
  }
  /** SOL received if `tokens` were sold right now, after price impact and fee. Used for the sale itself and for PnL, so they always agree. */
  const saleValue = (tokens) => (feed.current.quoteSell(tokens) / SOL_USD) * (1 - FEE)

  const draw = () => {
    const c = cv.current; if (!c) return
    const v = view.current, f = feed.current
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (!W || !H) return
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.fillStyle = BG; x.fillRect(0, 0, W, H)
    // aggregate base candles into the selected timeframe
    const base = [...f.candles, f.cur || { o: f.m, h: f.m, l: f.m, c: f.m, v: 0, i: f.ci }]
    const cs = []
    for (const k of base) {
      const gi = Math.floor(k.i / v.tf), last = cs[cs.length - 1]
      if (last && last.g === gi) { last.h = Math.max(last.h, k.h); last.l = Math.min(last.l, k.l); last.c = k.c; last.v += k.v }
      else cs.push({ g: gi, o: k.o, h: k.h, l: k.l, c: k.c, v: k.v })
    }
    const N = W < 560 ? 48 : VISIBLE // fewer, wider candles on phones
    const vis = cs.slice(-N).map((k) => ({ ...k, o: conv(k.o), h: conv(k.h), l: conv(k.l), c: conv(k.c) }))
    const R = W < 560 ? 58 : 70, B = 24, T = 30
    let lo = Math.min(...vis.map((k) => k.l)), hi = Math.max(...vis.map((k) => k.h))
    const tr = (val) => (v.logScale ? Math.log(val) : val)
    let a = tr(lo), b = tr(hi); const pad = (b - a) * 0.08 || 1; a -= pad; b += pad
    if (!v.logScale) a = Math.max(0, a)
    const cw = (W - R) / N
    const Y = (val) => T + (1 - (tr(val) - a) / (b - a)) * (H - T - B)
    const inv = (y) => { const t = a + (1 - (y - T) / (H - T - B)) * (b - a); return v.logScale ? Math.exp(t) : t }
    const X = (i) => i * cw + cw / 2
    x.font = '500 11px Manrope, system-ui, sans-serif'; x.textBaseline = 'middle'
    // grid + price axis
    const rows = 8
    for (let i = 0; i <= rows; i++) {
      const y = T + ((H - T - B) * i) / rows
      x.strokeStyle = '#15161b'; x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke()
      x.fillStyle = '#9a9daa'; x.fillText(pre() + fv(inv(y)), W - R + 8, y)
    }
    // time axis
    const every = Math.max(Math.round(N / 8), Math.ceil(66 / cw)) // labels must not overlap
    x.textAlign = 'center'
    vis.forEach((k, i) => {
      if (k.g % every) return
      const xx = X(i)
      x.strokeStyle = '#15161b'; x.beginPath(); x.moveTo(xx, T); x.lineTo(xx, H - B); x.stroke()
      if (xx < 26 || xx > W - R - 26) return
      x.fillStyle = '#9a9daa'; x.fillText(hms(f.t0 + k.g * v.tf * CANDLE_MS).slice(0, v.tf >= 30 ? 5 : 8), xx, H - B / 2)
    })
    x.textAlign = 'left'
    x.strokeStyle = LINE; x.beginPath(); x.moveTo(W - R + 0.5, 0); x.lineTo(W - R + 0.5, H); x.moveTo(0, H - B + 0.5); x.lineTo(W, H - B + 0.5); x.stroke()
    // volume
    const vMax = Math.max(...vis.map((k) => k.v)) || 1
    vis.forEach((k, i) => {
      const h = (k.v / vMax) * (H - T - B) * 0.16
      x.fillStyle = (k.c >= k.o ? UP : DN) + '38'; x.fillRect(i * cw + cw * 0.1, H - B - h, cw * 0.8, h)
    })
    // candles
    vis.forEach((k, i) => {
      const cx = X(i), col = k.c >= k.o ? UP : DN
      x.strokeStyle = col; x.fillStyle = col
      x.beginPath(); x.moveTo(Math.round(cx) + 0.5, Y(k.h)); x.lineTo(Math.round(cx) + 0.5, Y(k.l)); x.stroke()
      const y1 = Y(Math.max(k.o, k.c)), y2 = Y(Math.min(k.o, k.c))
      x.fillRect(cx - cw * 0.42, y1, cw * 0.84, Math.max(1, y2 - y1))
    })
    // average entry line
    const p = posRef.current
    if (p.tokens > 0) {
      const avg = conv((p.cost / p.tokens) * SOL_USD * SUPPLY)
      if (avg > inv(H - B) && avg < inv(T)) { const y = Y(avg); x.strokeStyle = BLUE; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(0, y); x.lineTo(W - R, y); x.stroke(); x.setLineDash([]); x.fillStyle = BLUE; x.fillText('Средний вход', 8, y - 9) }
    }
    // my trade markers
    const g0 = vis[0]?.g ?? 0
    f.trades.filter((t) => t.me).forEach((t) => {
      const i = Math.floor(t.ci / v.tf) - g0; if (i < 0 || i >= vis.length) return
      const cx = X(i), cy = Y(conv(t.m))
      x.fillStyle = t.buy ? UP : DN; x.beginPath(); x.arc(cx, cy, 8, 0, Math.PI * 2); x.fill()
      x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.stroke(); x.lineWidth = 1
      x.fillStyle = '#fff'; x.font = '800 10px system-ui'; x.textAlign = 'center'; x.fillText(t.buy ? 'B' : 'S', cx, cy + 0.5); x.textAlign = 'left'; x.font = '500 11px Manrope, system-ui, sans-serif'
    })
    // current value line + tag
    const lastK = vis[vis.length - 1], cy = Y(lastK.c), lc = lastK.c >= lastK.o ? UP : DN
    x.strokeStyle = lc; x.setLineDash([1, 3]); x.beginPath(); x.moveTo(0, cy); x.lineTo(W - R, cy); x.stroke(); x.setLineDash([])
    x.fillStyle = lc; x.fillRect(W - R + 1, cy - 9, R - 2, 18); x.fillStyle = '#fff'; x.fillText(pre() + fv(lastK.c), W - R + 6, cy)
    // crosshair
    const hv = hover.current
    let lk = lastK
    if (hv && hv.x < W - R && hv.y > T && hv.y < H - B) {
      const i = Math.min(vis.length - 1, Math.max(0, Math.floor(hv.x / cw))); lk = vis[i]
      x.strokeStyle = '#5b5e6b'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(X(i), T); x.lineTo(X(i), H - B); x.moveTo(0, hv.y); x.lineTo(W - R, hv.y); x.stroke(); x.setLineDash([])
      x.fillStyle = '#2a2c35'; x.fillRect(W - R + 1, hv.y - 9, R - 2, 18); x.fillStyle = '#fff'; x.fillText(pre() + fv(inv(hv.y)), W - R + 6, hv.y)
      const ts = hms(f.t0 + lk.g * v.tf * CANDLE_MS); x.fillStyle = '#2a2c35'; x.fillRect(X(i) - 32, H - B + 2, 64, B - 4); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fillText(ts, X(i), H - B / 2); x.textAlign = 'left'
    }
    // legend
    const tfl = TFS.find((t) => t.k === v.tf)?.l
    x.font = '600 13px system-ui, sans-serif'; x.fillStyle = '#d6d8e0'
    const title = W < 560 ? `${v.unit} · ${tfl}` : `GTA VI/${v.unit} · ${tfl} · larpbet`
    x.fillText(title, 10, 15)
    let lx = 10 + x.measureText(title).width + 12
    x.font = '500 11px Manrope, system-ui, sans-serif'
    const col = lk.c >= lk.o ? UP : DN
    for (const [k, val] of [['O', lk.o], ['H', lk.h], ['L', lk.l], ['C', lk.c]]) {
      x.fillStyle = MUTED; x.fillText(k, lx, 15); lx += 9
      const s = fv(val); x.fillStyle = col; x.fillText(s, lx, 15); lx += x.measureText(s).width + 8
    }
    x.fillStyle = col; x.fillText(`(${pct(lk.c / lk.o - 1)})`, lx, 15)
  }

  useEffect(() => {
    const t = setTimeout(() => setBoot(false), 700)
    let k = 0
    const id = setInterval(() => {
      feed.current.step(); setM(feed.current.m); draw()
      if (feed.current.n % 16 === 0) persist()
      if (++k % 4 === 0) force((n) => n + 1) // refresh ages
      if (rand() < 0.012) setPosts((ps) => [makePost(feed.current, { t: Date.now() }), ...ps].slice(0, 40))
    }, TICK)
    const ro = new ResizeObserver(draw); ro.observe(cv.current)
    addEventListener('pagehide', persist)
    return () => { removeEventListener('pagehide', persist); clearTimeout(t); clearInterval(id); ro.disconnect(); persist() }
  }, [])
  useEffect(() => { persist() }, [posts])
  useEffect(() => { draw() }, [unit, metric, tf, logScale])

  const onMove = (e) => { const r = cv.current.getBoundingClientRect(); hover.current = { x: e.clientX - r.left, y: e.clientY - r.top }; draw() }
  const onLeave = () => { hover.current = null; draw() }
  const onLift = (e) => { if (e.pointerType !== 'mouse') onLeave() }

  const buy = () => {
    const s = Math.round(Number(amt) * 1000) / 1000
    if (!(s > 0)) return toast({ type: 'loss', title: 'Введите сумму в SOL' })
    if (!store.placeBet(s, 'sol')) return toast({ type: 'loss', title: 'Недостаточно SOL', msg: 'Пополните баланс в профиле' })
    const f = feed.current
    const got = f.quoteBuy(s * (1 - FEE) * SOL_USD)
    f.impact(got)
    f.trades.unshift({ id: 'me' + Date.now(), buy: true, sol: s, m: f.m, w: 'Вы', me: true, t: Date.now(), ci: f.ci })
    const p = posRef.current
    updatePos({ ...p, tokens: p.tokens + got, cost: p.cost + s, bought: p.bought + s })
    setM(f.m); draw()
    toast({ type: 'info', title: `Куплено ${tok(got)} $GTA6`, msg: `${s} SOL · MC $${short(f.m)}` })
  }
  const sell = (k) => {
    const p = posRef.current
    if (!(p.tokens > 0)) return toast({ type: 'loss', title: 'Нет токенов для продажи' })
    const f = feed.current
    const qty = p.tokens * k, recv = saleValue(qty), costPart = p.cost * k
    f.impact(-qty)
    f.trades.unshift({ id: 'me' + Date.now(), buy: false, sol: +recv.toFixed(3), m: f.m, w: 'Вы', me: true, t: Date.now(), ci: f.ci })
    store.credit(recv, 'sol')
    store.record({ game: 'Larp Axiom', bet: costPart, mult: costPart ? recv / costPart : 0, payout: recv, currency: 'sol' })
    updatePos({ ...p, tokens: k >= 1 ? 0 : p.tokens - qty, cost: k >= 1 ? 0 : p.cost - costPart, sold: p.sold + recv })
    setM(f.m); draw()
    const pnl = recv - costPart
    toast({ type: pnl >= 0 ? 'win' : 'loss', title: `Продано на ${recv.toFixed(3)} SOL`, msg: `PnL ${pnl >= 0 ? '+' : ''}${pnl.toFixed(3)} SOL` })
  }
  const submit = () => {
    const s = Math.round(Number(amt) * 1000) / 1000
    if (tab === 'buy') return buy()
    const k = Math.min(1, s / 100)
    if (!(k > 0)) return toast({ type: 'loss', title: 'Выберите долю позиции' })
    sell(k)
  }
  const postComment = () => {
    const t = draft.trim(); if (!t) return
    const worth = saleValue(pos.tokens)
    setPosts((ps) => [makePost(feed.current, { name: store.nick, me: true, likes: 0, hold: worth * SOL_USD, pnl: pos.cost ? worth / pos.cost - 1 : 0, text: t.slice(0, 280), t: Date.now() }), ...ps])
    setDraft('')
  }

  const f = feed.current
  const ps = priceSol(m)
  const value = saleValue(pos.tokens)
  const total = pos.sold + value - pos.bought
  const totalPct = pos.bought ? total / pos.bought : 0
  const chg = m / f.candles[Math.max(0, f.candles.length - DAY)].o - 1
  const holders = 2400 + (Math.round(Math.log(m) * 180) % 900)
  const recent = f.trades.filter((t) => Date.now() - t.t < 5 * 60e3)
  const bVol = recent.filter((t) => t.buy).reduce((s, t) => s + t.sol * SOL_USD, 0)
  const sVol = recent.filter((t) => !t.buy).reduce((s, t) => s + t.sol * SOL_USD, 0)
  const nB = recent.filter((t) => t.buy).length, nS = recent.length - nB
  const sol = (vSol) => (unit === 'SOL' ? `${vSol.toFixed(3)}` : `$${short(vSol * SOL_USD)}`)
  const money = (vSol, sign) => `${sign && vSol > 0 ? '+' : ''}${vSol < 0 ? '−' : ''}${unit === 'SOL' ? Math.abs(vSol).toFixed(3) + ' SOL' : '$' + short(Math.abs(vSol) * SOL_USD)}`
  const rows = tradeTab === 'mine' ? f.trades.filter((t) => t.me) : f.trades
  const presets = tab === 'buy' ? ['0.01', '0.1', '1', '10'] : ['10', '25', '50', '100']
  const amtNum = Number(amt) || 0
  const col = 'bg-[#0c0d10] border-[#1c1d23]'

  return (
    <div className="relative -m-3 sm:-m-5 text-[#e4e5ea] text-[13px]" style={{ background: BG }}>
      {boot && (
        <div className="absolute inset-0 z-20 grid place-items-center min-h-[600px]" style={{ background: BG }}>
          <div className="text-center fade-up"><Coin size={64} /><div className="mt-3 text-sm font-bold tracking-[0.3em]">LARP AXIOM</div><div className="text-xs text-[#666] mt-1 tabular-nums">загружаем $GTA6…</div></div>
        </div>
      )}
      <div className={`xl:h-[calc(100vh-64px)] xl:min-h-[680px] flex flex-col transition-opacity duration-500 ${boot ? 'opacity-0' : 'opacity-100'}`}>
        <div className="flex-1 min-h-0 grid xl:grid-cols-[minmax(0,1fr)_300px_320px] 2xl:grid-cols-[minmax(0,1fr)_290px_310px_320px]">
          {/* ===== left: header + chart ===== */}
          <div className="flex flex-col min-w-0 min-h-0 border-r border-[#1c1d23]">
            {/* token header */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-3 py-2.5 max-sm:py-2 border-b border-[#1c1d23]">
              <div className="flex items-center gap-2.5">
                <div className="relative"><div className="rounded-md overflow-hidden ring-1 ring-[#2a2c35]"><Coin size={42} square /></div><span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-[#0c0d10]" style={{ background: ACC }} /></div>
                <div>
                  <div className="flex items-center gap-1.5"><b className="text-[15px]">GTA6</b><span className="text-[#7c7f8b]">GTA VI</span>
                    <button onClick={() => navigator.clipboard?.writeText('GTA6xLarpbetVIpump').then(() => toast({ type: 'info', title: 'Адрес скопирован' }), () => {})} className="text-[#7c7f8b] hover:text-white"><Copy size={12} /></button>
                    <button onClick={() => setFav((v) => !v)} className={fav ? 'text-[#facc15]' : 'text-[#7c7f8b] hover:text-white'}><Star size={13} fill={fav ? 'currentColor' : 'none'} /></button>
                  </div>
                  <div className="flex items-center gap-2 text-[12px]"><span style={{ color: ACC }}>4mo</span><Globe size={12} className="text-[#7c7f8b]" /><span className="flex items-center gap-1 text-[#7c7f8b]"><Users size={12} />{holders.toLocaleString('en-US')}</span></div>
                </div>
              </div>
              <div className="leading-tight max-sm:ml-auto max-sm:text-right"><div className="tabular-nums text-[22px] font-bold">${short(m)}</div><div className="tabular-nums text-[12px] font-semibold" style={{ color: chg >= 0 ? UP : DN }}>{pct(chg)} 24ч</div></div>
              <Stat k="Цена" v={`$${tiny(m / SUPPLY)}`} />
              <Stat k="Ликвидность" v={`$${short(m * 0.068)}`} />
              <Stat k="Supply" v="1B" wide />
              <Stat k="Global Fees Paid" v={`≡ ${short(f.fees / SOL_USD)}`} wide />
              <Stat k="ATH" v={`$${short(f.ath)}`} />
            </div>
            {/* chart toolbar */}
            <div className="flex flex-wrap items-center gap-1 px-2 py-1.5 max-sm:py-1 border-b border-[#1c1d23] text-[13px] max-sm:text-[12px] max-sm:justify-between">
              {TFS.map((t) => <button key={t.k} onClick={() => setTf(t.k)} className={`px-2 py-1 max-sm:px-1.5 max-sm:py-2 rounded ${tf === t.k ? 'text-white bg-[#1c1d23]' : 'text-[#7c7f8b] hover:text-white'}`}>{t.l}</button>)}
              <span className="max-sm:hidden w-px h-4 bg-[#2a2c35] mx-2" />
              <Toggle a="USD" b="SOL" v={unit} set={setUnit} />
              <span className="max-sm:hidden w-px h-4 bg-[#2a2c35] mx-2" />
              <Toggle a="MarketCap" b="Price" v={metric === 'mc' ? 'MarketCap' : 'Price'} set={(x) => setMetric(x === 'Price' ? 'price' : 'mc')} />
              <button aria-label="Share PnL" onClick={() => setShare(true)} className="ml-auto max-sm:ml-0 max-sm:py-2 flex items-center gap-1.5 px-2 font-bold text-[13px] hover:brightness-125" style={{ color: ACC }}><Share2 size={14} /> <span className="max-sm:hidden">Share PnL</span></button>
            </div>
            <div className="relative flex-1 min-h-[clamp(240px,calc(100dvh-452px),460px)] sm:min-h-[380px]">
              <canvas ref={cv} onPointerDown={onMove} onPointerMove={onMove} onPointerUp={onLift} onPointerCancel={onLeave} onPointerLeave={onLeave} className="absolute inset-0 w-full h-full cursor-crosshair touch-pan-y" />
            </div>
            <div className="max-sm:hidden flex items-center gap-3 px-3 py-1.5 border-t border-[#1c1d23] text-[12px] text-[#9a9daa]">
              <span className="tabular-nums">{hms(Date.now())} UTC</span>
              <button onClick={() => setLogScale((v) => !v)} className={`ml-auto px-1.5 rounded ${logScale ? 'text-white bg-[#1c1d23]' : 'hover:text-white'}`}>log</button>
              <span className="px-1.5 rounded bg-[#1f2a4a] text-[#8ea6ff]">auto</span>
            </div>
          </div>

          {/* ===== phone tabs ===== */}
          <div className="sm:hidden order-2 grid grid-cols-3 border-b border-[#1c1d23]">
            {[['trades', 'Сделки'], ['posts', 'Комментарии'], ['info', 'О токене']].map(([id, l]) => <button key={id} onClick={() => setPane(id)} className={`h-11 border-b-2 ${pane === id ? 'text-white font-semibold border-white' : 'text-[#7c7f8b] border-transparent'}`}>{l}</button>)}
          </div>
          {/* ===== trades ===== */}
          <div className={`${pane === 'trades' ? '' : 'max-sm:hidden'} max-sm:order-3 flex flex-col min-h-0 border-r ${col} max-xl:border-t max-xl:max-h-[480px]`}>
            <div className="flex items-center gap-4 px-3 h-10 border-b border-[#1c1d23]">
              {[['all', 'Сделки'], ['mine', 'Мои']].map(([id, l]) => <button key={id} onClick={() => setTradeTab(id)} className={tradeTab === id ? 'text-white font-semibold' : 'text-[#7c7f8b] hover:text-white'}>{l}</button>)}
            </div>
            <div className="grid grid-cols-[1fr_1fr_44px_40px] gap-1 px-3 py-1.5 text-[12px] text-[#7c7f8b] border-b border-[#1c1d23]">
              <span>Amnt</span><button onClick={() => setUnit((u) => (u === 'USD' ? 'SOL' : 'USD'))} className="text-left hover:text-white">MC ⇄</button><span>Trader</span><span className="text-right" style={{ color: BLUE }}>Age ↓</span>
            </div>
            <div className="flex-1 overflow-y-auto tabular-nums text-[12.5px]">
              {rows.slice(0, 80).map((t) => (
                <div key={t.id} className={`grid grid-cols-[1fr_1fr_44px_40px] gap-1 px-3 py-[5px] ${t.me ? 'bg-white/[0.04]' : ''}`}>
                  <span style={{ color: t.buy ? UP : DN }}>{sol(t.sol)}</span>
                  <span className="text-[#c5c7d0]">{unit === 'USD' ? '$' : ''}{short(unit === 'SOL' ? t.m / SOL_USD : t.m)}</span>
                  <span className={t.me ? 'text-white font-bold' : 'text-[#c5c7d0]'}>{t.w}</span>
                  <span className="text-right text-[#7c7f8b]">{ago(t.t)}</span>
                </div>
              ))}
              {!rows.length && <div className="p-6 text-center text-[#7c7f8b] font-sans">У вас пока нет сделок</div>}
            </div>
          </div>

          {/* ===== comments ===== */}
          <div className={`hidden ${pane === 'posts' ? 'max-sm:flex' : ''} max-sm:order-3 2xl:flex flex-col min-h-0 border-r ${col}`}>
            <div className="flex items-center justify-between px-3 h-10 border-b border-[#1c1d23]">
              <span className="font-semibold">Комментарии</span><span className="text-[12px] text-[#7c7f8b]">{posts.length}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {posts.map((p) => (
                <div key={p.id} className="px-3 py-2.5 border-b border-[#1c1d23]">
                  <div className="flex items-center gap-2 text-[12px]">
                    <div className="w-5 h-5 rounded-full overflow-hidden shrink-0">{p.me ? <Avatar src={store.avatar} size={20} /> : <PresetAvatar i={p.av} />}</div>
                    <b className="truncate max-w-[90px] text-[13px]">{p.name}</b>
                    <span className="ml-auto flex items-center gap-1 text-[#9a9daa]"><Heart size={11} />{p.likes}</span>
                    <span className="tabular-nums">${short(p.hold)}</span>
                    <span className="tabular-nums" style={{ color: p.pnl >= 0 ? UP : DN }}>{pct(p.pnl).replace('.00', '')}</span>
                    <span className="text-[#7c7f8b]">· {ago(p.t)}</span>
                  </div>
                  <div className="mt-1.5 text-[13px] leading-snug text-[#d6d8e0] break-words">{p.text}</div>
                </div>
              ))}
            </div>
            <div className="p-3 border-t border-[#1c1d23] max-sm:order-first">
              <div className="flex items-center gap-2 rounded-xl border border-[#2a2c35] px-3 py-2 focus-within:border-[#4b4e5c]">
                <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && postComment()} placeholder="Почему держишь?" className="flex-1 min-w-0 bg-transparent outline-none placeholder:text-[#666a77]" />
                <button onClick={postComment} aria-label="Отправить" className="max-sm:p-2 max-sm:-m-2 text-[#9a9daa] hover:text-white"><Send size={15} /></button>
              </div>
            </div>
          </div>

          {/* ===== trade panel ===== */}
          <div className="flex flex-col min-h-0 overflow-y-auto max-xl:border-t border-[#1c1d23] max-sm:contents">
            <div className="max-sm:order-1 max-sm:py-2 grid grid-cols-4 gap-1 px-3 py-2.5 border-b border-[#1c1d23] text-[12px]">
              <MiniStat k="5m Vol" v={`$${short(bVol + sVol)}`} />
              <MiniStat k="Buys" v={<><span style={{ color: UP }}>{nB}</span><span className="text-[#7c7f8b]">/</span><span style={{ color: UP }}>${short(bVol)}</span></>} />
              <MiniStat k="Sells" v={<><span style={{ color: DN }}>{nS}</span><span className="text-[#7c7f8b]">/</span><span style={{ color: DN }}>${short(sVol)}</span></>} />
              <MiniStat k="Net Vol." v={<span style={{ color: bVol >= sVol ? UP : DN }}>{bVol >= sVol ? '+' : '−'}${short(Math.abs(bVol - sVol))}</span>} />
            </div>
            <Dock slot="bet"><div className="p-3 max-sm:p-0 space-y-3 max-sm:space-y-2 border-b max-sm:border-0 border-[#1c1d23] text-[13px] text-[#e4e5ea]">
              <div className="grid grid-cols-2 gap-1 p-1 max-sm:p-0.5 rounded-full bg-[#15161b]">
                <button onClick={() => { setTab('buy'); setAmt('0.5') }} className={`py-2 max-sm:py-1.5 rounded-full font-semibold transition ${tab === 'buy' ? 'text-black' : 'text-[#9a9daa] hover:text-white'}`} style={tab === 'buy' ? { background: ACC } : {}}>Buy</button>
                <button onClick={() => { setTab('sell'); setAmt('100') }} className={`py-2 max-sm:py-1.5 rounded-full font-semibold transition ${tab === 'sell' ? 'text-white' : 'text-[#9a9daa] hover:text-white'}`} style={tab === 'sell' ? { background: DN } : {}}>Sell</button>
              </div>
              <div className="max-sm:hidden flex items-center justify-between">
                <span className="font-semibold border-b-2 border-white pb-1">Market</span>
                <span className="flex items-center gap-1.5 text-[12px] text-[#c5c7d0]"><Wallet size={13} className="text-[#7c7f8b]" /><span className="tabular-nums">≡ {tab === 'buy' ? store.sol.toFixed(3) : tok(pos.tokens) + ' GTA6'}</span></span>
              </div>
              <div className="rounded-lg border border-[#2a2c35] overflow-hidden max-sm:flex">
                <div className="flex items-center gap-2 max-sm:gap-1 px-3 py-2.5 max-sm:py-2 max-sm:flex-1 max-sm:min-w-0 border-b max-sm:border-b-0 max-sm:border-r border-[#2a2c35]">
                  <span className="max-sm:hidden text-[12px] text-[#9a9daa] font-semibold">{tab === 'buy' ? 'AMOUNT' : 'SELL %'}</span>
                  <input type="number" inputMode="decimal" aria-label={tab === 'buy' ? 'Сумма в SOL' : 'Доля позиции, %'} min="0" step={tab === 'buy' ? '0.1' : '1'} value={amt} onChange={(e) => setAmt(e.target.value)} className="flex-1 min-w-0 bg-transparent outline-none tabular-nums text-[14px]" />
                  <span className="text-[12px] text-[#9a9daa]">{tab === 'buy' ? 'SOL' : '%'}</span>
                </div>
                <div className="grid grid-cols-4 divide-x divide-[#2a2c35]">
                  {presets.map((v) => <button key={v} onClick={() => setAmt(v)} className={`py-2 max-sm:min-w-[44px] tabular-nums text-[13px] hover:bg-white/5 ${amt === v ? 'text-white bg-white/5' : 'text-[#c5c7d0]'}`}>{v}{tab === 'sell' ? '%' : ''}</button>)}
                </div>
              </div>
              <div className="text-[12px] max-sm:text-[11px] max-sm:leading-none text-[#7c7f8b] tabular-nums">
                {tab === 'buy' ? `≈ ${tok(f.quoteBuy(amtNum * (1 - FEE) * SOL_USD))} GTA6` : `≈ ${saleValue(pos.tokens * Math.min(1, amtNum / 100)).toFixed(3)} SOL`} · комиссия 1%
              </div>
              <button onClick={submit} disabled={tab === 'sell' && !pos.tokens} className="w-full py-3 max-sm:py-2.5 rounded-full font-bold text-[15px] transition hover:brightness-110 active:scale-[.98] disabled:opacity-40" style={{ background: tab === 'buy' ? ACC : DN, color: tab === 'buy' ? '#000' : '#fff' }}>{tab === 'buy' ? 'Buy GTA6' : 'Sell GTA6'}</button>
            </div></Dock>
            <div className="max-sm:py-2 grid grid-cols-4 gap-1 px-3 py-3 border-b border-[#1c1d23] text-[12px]">
              <MiniStat k="Bought" v={<span style={{ color: UP }}>{money(pos.bought)}</span>} />
              <MiniStat k="Sold" v={<span style={{ color: DN }}>{money(pos.sold)}</span>} />
              <MiniStat k="Holding" v={money(value)} />
              <MiniStat k="PnL" v={<span style={{ color: total >= 0 ? UP : DN }}>{money(total, true)}<span className="block text-[11px]">({pct(totalPct)})</span></span>} />
            </div>
            <div className={`p-3 space-y-3 max-sm:order-3 ${pane === 'info' ? '' : 'max-sm:hidden'}`}>
              <div className="flex items-center justify-between"><span className="font-semibold">Token Info</span><ChevronDown size={14} className="text-[#7c7f8b]" /></div>
              <div className="grid grid-cols-3 gap-2">
                <Tile icon={UserCheck} v="13.09%" k="Top 10 H." c={UP} />
                <Tile icon={Ghost} v="0%" k="Dev H." c={UP} />
                <Tile icon={Crosshair} v="0%" k="Snipers H." c={UP} />
                <Tile icon={Boxes} v="13.33%" k="Insiders" c={DN} />
                <Tile icon={Flame} v="100%" k="LP Burned" c={UP} />
                <Tile icon={ShieldCheck} v="Safe" k="Audit" c={UP} />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Tile icon={Users} v={holders.toLocaleString('en-US')} k="Holders" c="#fff" />
                <Tile icon={Clock} v="4 мес" k="Возраст" c="#fff" />
              </div>
              <div className="flex items-center gap-2 rounded-lg border border-[#2a2c35] px-3 py-2 text-[12px] text-[#9a9daa]">
                <span>CA:</span><span className="tabular-nums text-[#c5c7d0] truncate">GTA6xLarpbetVIpump</span>
                <button onClick={() => navigator.clipboard?.writeText('GTA6xLarpbetVIpump').then(() => toast({ type: 'info', title: 'Адрес скопирован' }), () => {})} className="ml-auto hover:text-white"><Copy size={12} /></button>
              </div>
              <p className="text-[11px] text-[#5d606c] leading-relaxed">Монета вымышленная, график генерируется. Покупка за SOL с баланса LARPBET, позиция сохраняется между заходами.</p>
            </div>
          </div>
        </div>
      </div>
      {share && <ShareCard total={total} pct={totalPct} m={m} nick={store.nick} avatar={store.avatar} onClose={() => setShare(false)} />}
    </div>
  )
}

function Coin({ size = 40, square }) {
  const id = 'gta6c' + (square ? 's' : '')
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={{ display: 'block' }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F472B6" /><stop offset=".55" stopColor="#FB923C" /><stop offset="1" stopColor="#FACC15" /></linearGradient></defs>
      {square ? <rect width="40" height="40" fill={`url(#${id})`} /> : <><circle cx="20" cy="20" r="19" fill={`url(#${id})`} /><circle cx="20" cy="20" r="15.5" fill="none" stroke="#000" strokeOpacity=".25" /></>}
      <text x="20" y="26" textAnchor="middle" fontSize="16" fontWeight="900" fontFamily="Georgia, serif" fontStyle="italic" fill="#111">VI</text>
    </svg>
  )
}
const Stat = ({ k, v, c }) => <div className="hidden sm:block leading-tight"><div className="text-[12px] text-[#9a9daa]">{k}</div><div className="tabular-nums text-[14px] font-semibold" style={{ color: c }}>{v}</div></div>
const MiniStat = ({ k, v }) => <div className="min-w-0 leading-tight"><div className="text-[#9a9daa] text-[11.5px]">{k}</div><div className="tabular-nums font-semibold mt-0.5 truncate">{v}</div></div>
const Tile = ({ icon: I, v, k, c }) => <div className="rounded-lg border border-[#2a2c35] py-2 text-center"><div className="flex items-center justify-center gap-1 tabular-nums font-semibold" style={{ color: c }}><I size={13} />{v}</div><div className="text-[11px] text-[#9a9daa] mt-0.5">{k}</div></div>
const Toggle = ({ a, b, v, set }) => (
  <span className="flex items-center gap-0.5 px-1 max-sm:px-0 [&>button]:max-sm:py-2">
    <button onClick={() => set(a)} className={v === a ? 'text-[#8ea6ff]' : 'text-[#7c7f8b] hover:text-white'}>{a}</button><span className="text-[#4b4e5c]">/</span>
    <button onClick={() => set(b)} className={v === b ? 'text-[#8ea6ff]' : 'text-[#7c7f8b] hover:text-white'}>{b}</button>
  </span>
)

function ShareCard({ total, pct: p, m, nick, avatar, onClose }) {
  const toast = useToast()
  const up = total >= 0
  const text = `$GTA6 на LARP AXIOM: ${up ? '+' : ''}${total.toFixed(3)} SOL (${pct(p)}) · MC $${short(m)}`
  return (
    <div className="fixed inset-0 z-[90] bg-black/80 backdrop-blur-sm grid place-items-center p-4" onClick={onClose}>
      <div className="pop w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <div className="relative overflow-hidden rounded-2xl p-6 border border-[#222] bg-black text-white">
          <div className="absolute -right-12 -top-12 opacity-20"><Coin size={220} /></div>
          <div className="text-xs tracking-[0.3em] text-[#888]">LARP AXIOM</div>
          <div className="mt-6 flex items-center gap-2"><Coin size={28} /><b>$GTA6</b><span className="text-[#666] text-sm">MC ${short(m)}</span></div>
          <div className="mt-3 font-mono text-6xl max-sm:text-5xl font-bold" style={{ color: up ? UP : DN }}>{pct(p)}</div>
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
