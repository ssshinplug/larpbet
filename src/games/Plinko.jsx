import Dock from '../components/Dock'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Triangle } from 'lucide-react'
import { accent } from '../lib/themes'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, defaultBet, betError } from '../lib/format'

const RTP = 0.98
const EDGE = { low: { 8: 5.6, 12: 11, 16: 16 }, medium: { 8: 13, 12: 33, 16: 110 }, high: { 8: 29, 12: 170, 16: 1000 } }
const CENTER = { low: 0.5, medium: 0.4, high: 0.2 }
const binom = (n) => { const p = [1]; for (let i = 0; i < n; i++) { for (let j = p.length; j > 0; j--) p[j] = (p[j] || 0) + p[j - 1] } return p.map((v) => v / 2 ** n) }

/** Payout table: edge pinned, shape exponent solved so the centre hits its target and RTP = 98%. */
export function plinkoTable(rows, risk) {
  const P = binom(rows), h = rows / 2, edge = EDGE[risk][rows]
  const make = (q) => {
    const s = P.map((_, k) => (Math.abs(k - h) / h) ** q)
    const Es = s.reduce((a, v, k) => a + v * P[k], 0)
    const lo = (RTP - edge * Es) / (1 - Es)
    return { lo, s }
  }
  let a = 0.3, b = 30
  for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (make(m).lo < CENTER[risk]) a = m; else b = m }
  const { lo, s } = make((a + b) / 2)
  return s.map((v) => { const m = lo + (edge - lo) * v; return m >= 10 ? Math.round(m) : Math.round(m * 10) / 10 })
}

const slotColor = (k, rows) => {
  const t = Math.abs(k - rows / 2) / (rows / 2)
  const c = [[63, 63, 70], [234, 179, 8], [250, 204, 21], [249, 115, 22]]
  const seg = t * 3, i = Math.min(2, Math.floor(seg)), f = seg - i
  return `rgb(${c[i].map((v, j) => Math.round(v + (c[i + 1][j] - v) * f)).join(',')})`
}

export default function Plinko() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [rows, setRows] = useState(12)
  const [risk, setRisk] = useState('medium')
  const [last, setLast] = useState([])
  const table = useMemo(() => plinkoTable(rows, risk), [rows, risk])
  const cv = useRef(null)
  const falling = useRef(new Set()) // unpaid balls
  const st = useRef({ balls: [], hits: {}, raf: 0 })
  const geo = useRef(null)
  const cfg = useRef({ rows, table })
  cfg.current = { rows, table }

  const layout = () => {
    const c = cv.current, W = c.clientWidth, H = c.clientHeight
    const R = cfg.current.rows
    const sp = Math.min(W / (R + 2), (H - 50) / (R * 0.92 + 1.2))
    return { W, H, sp, top: 26, vs: sp * 0.92, pegR: Math.max(2.5, sp * 0.09), ballR: Math.max(4, sp * 0.22) }
  }

  const draw = (now = performance.now()) => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1, g = (geo.current = layout())
    if (c.width !== Math.round(g.W * dpr) || c.height !== Math.round(g.H * dpr)) { c.width = g.W * dpr; c.height = g.H * dpr }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, g.W, g.H)
    const { rows: R, table: T } = cfg.current
    const cx = g.W / 2
    x.fillStyle = '#e4e4e7'
    for (let r = 0; r < R; r++) for (let k = 0; k < r + 3; k++) { x.beginPath(); x.arc(cx + (k - (r + 2) / 2) * g.sp, g.top + r * g.vs, g.pegR, 0, 7); x.fill() }
    const sy = g.top + (R - 1) * g.vs + g.sp * 0.6
    x.font = `800 ${Math.max(9, Math.min(13, g.sp * 0.3))}px Manrope`; x.textAlign = 'center'; x.textBaseline = 'middle'
    T.forEach((m, k) => {
      const sx = cx + (k - R / 2) * g.sp, hit = st.current.hits[k], age = hit ? (now - hit) / 300 : 9
      const dy = age < 1 ? Math.sin(age * Math.PI) * 6 : 0
      x.fillStyle = slotColor(k, R); x.globalAlpha = age < 1 ? 1 : 0.9
      x.beginPath(); x.roundRect(sx - g.sp * 0.46, sy + dy, g.sp * 0.92, g.sp * 0.75, 5); x.fill(); x.globalAlpha = 1
      x.fillStyle = '#0B0B0D'; x.fillText(m >= 100 ? m : m + (m < 10 ? 'x' : ''), sx, sy + dy + g.sp * 0.38)
    })
    // balls
    for (const b of st.current.balls) {
      const seg = (now - b.t0) / b.step, i = Math.floor(seg), u = Math.min(1, seg - i)
      const pos = (j) => { // position at path index j
        if (j < 0) return { x: cx, y: g.top - g.sp * 0.9 }
        if (j >= R) return { x: cx + (b.k - R / 2) * g.sp, y: sy + 4 }
        const k = b.path.slice(0, j).reduce((a, v) => a + v, 0)
        return { x: cx + (k - j / 2) * g.sp, y: g.top + j * g.vs - g.pegR - g.ballR }
      }
      const A = pos(i - 1), B = pos(i)
      const bx = A.x + (B.x - A.x) * u, by = A.y + (B.y - A.y) * u * u - (i >= 1 ? Math.sin(Math.PI * u) * g.sp * 0.35 : 0)
      x.shadowColor = accent(); x.shadowBlur = 12; x.fillStyle = accent()
      x.beginPath(); x.arc(bx, by, g.ballR, 0, 7); x.fill(); x.shadowBlur = 0
    }
  }

  const loop = () => {
    const now = performance.now(), s = st.current
    s.balls = s.balls.filter((b) => {
      if ((now - b.t0) / b.step >= cfg.current.rows + 1) { s.hits[b.k] = now; b.done(); return false }
      return true
    })
    draw(now)
    const anim = s.balls.length || Object.values(s.hits).some((t) => now - t < 300)
    s.raf = anim ? requestAnimationFrame(loop) : 0
  }

  useEffect(() => {
    const ro = new ResizeObserver(() => draw()); ro.observe(cv.current)
    return () => { ro.disconnect(); cancelAnimationFrame(st.current.raf) }
  }, [])
  useEffect(() => { draw() }, [rows, risk])

  const drop = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    const path = Array.from({ length: rows }, () => (rand() < 0.5 ? 0 : 1))
    const k = path.reduce((a, v) => a + v, 0), m = table[k]
    const pay = () => { if (falling.current.delete(pay)) settle({ game: 'Plinko', bet: s, mult: m, silent: m < 2 && m >= 1 }) }
    falling.current.add(pay)
    round.open(() => falling.current.forEach((f) => f()))
    st.current.balls.push({ path, k, t0: performance.now(), step: 150, done: () => {
      pay()
      setLast((l) => [{ m, k }, ...l].slice(0, 12))
    } })
    if (!st.current.raf) st.current.raf = requestAnimationFrame(loop)
  }
  const busy = st.current.balls.length > 0

  return (
    <GameLayout title="Plinko" icon={Triangle} badge="Originals"
      controls={<>
        <BetControls value={bet} onChange={setBet} />
        <div>
          <div className="label mb-1.5">Риск</div>
          <div className="grid grid-cols-3 gap-1.5">{[['low', 'Низкий'], ['medium', 'Средний'], ['high', 'Высокий']].map(([k, n]) => (
            <button key={k} disabled={busy} onClick={() => setRisk(k)} className={`btn py-2 text-sm ${risk === k ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{n}</button>))}</div>
        </div>
        <div>
          <div className="label mb-1.5">Ряды</div>
          <div className="grid grid-cols-3 gap-1.5">{[8, 12, 16].map((r) => (
            <button key={r} disabled={busy} onClick={() => setRows(r)} className={`btn py-2 text-sm ${rows === r ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{r}</button>))}</div>
        </div>
        <Dock><button onClick={drop} className="btn-volt py-4 text-lg">Бросить шар</button></Dock>
        <p className="text-xs text-ink-mute">Можно бросать несколько шаров подряд. Края дают до {table[0]}x.</p>
      </>}>
      <div className="flex gap-1.5 overflow-x-auto pb-2 min-h-[30px]">
        {last.map((l, i) => <span key={i} className="chip shrink-0 text-ink-950" style={{ background: slotColor(l.k, rows) }}>{l.m}x</span>)}
      </div>
      <div className="relative stage-h sm:h-[520px]"><canvas ref={cv} className="absolute inset-0 w-full h-full" /></div>
    </GameLayout>
  )
}
