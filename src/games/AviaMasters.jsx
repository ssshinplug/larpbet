import Dock from '../components/Dock'
import { useEffect, useRef, useState } from 'react'
import { Plane } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'
import { AV, createFlight, step, pickSeed, simulate } from '../lib/aviaSim'

const DT = 1 / 60
const SPEEDS = [1, 2, 4]
const DECK = 280 // deck length in world units, starts at AV.L - 20

// static decoration, generated once
const CLOUDS = Array.from({ length: 26 }, (_, i) => ({ x: i * 260 + ((i * 97) % 140), y: 250 + ((i * 53) % 190), s: 0.6 + ((i * 31) % 10) / 12 }))
const ISLANDS = Array.from({ length: 8 }, (_, i) => ({ x: i * 900 + 300, w: 160 + ((i * 71) % 160), h: 14 + ((i * 37) % 24) }))

function objStyle(type) {
  if (type === 'rocket') return null
  if (type[0] === '×') return { fill: type === '×5' ? '#f59e0b' : '#a855f7', glow: type === '×5' ? '#fde047' : '#d8b4fe' }
  return { fill: type === '+10' ? '#ef4444' : type === '+5' ? '#06b6d4' : '#22c55e', glow: '#ffffff' }
}

export default function AviaMasters() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [speed, setSpeed] = useState(1)
  const [phase, setPhase] = useState('idle') // idle | fly | deck | water
  const [hud, setHud] = useState({ mult: 1, alt: 210, dist: AV.L })
  const [hist, setHist] = useState([])
  const cv = useRef(null)
  const g = useRef({ s: null, raf: 0, acc: 0, last: 0, speed: 1, trail: [], pops: [], shake: 0, end: 0, splash: [], stake: 0, t: 0 })

  g.current.speed = speed

  const draw = () => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1
    const W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0)
    const st = g.current
    const s = st.s || createFlight(1)
    const now = performance.now() / 1000
    const seaY = H * 0.8
    const k = (seaY - 24) / 470 // px per world unit
    let px = s.x
    if (st.end && s.done === 'deck') px = Math.min(AV.L + DECK - 60, s.x + Math.min(1, (now - st.end) / 1.4) * 170)
    let camX = px - (W * 0.32) / k
    camX = Math.min(camX, AV.L + DECK + 120 - W / k)
    let sx = 0, sy = 0
    if (st.shake > now) { sx = (Math.random() - 0.5) * 10; sy = (Math.random() - 0.5) * 10 }
    const X = (wx) => (wx - camX) * k + sx
    const Y = (wy) => seaY - wy * k + sy

    // sky
    const sky = x.createLinearGradient(0, 0, 0, seaY)
    sky.addColorStop(0, '#0c1a3a'); sky.addColorStop(0.55, '#1d4ed8'); sky.addColorStop(1, '#fbbf24')
    x.fillStyle = sky; x.fillRect(0, 0, W, seaY)
    // sun
    const sunX = W * 0.78 - camX * k * 0.02, sunY = seaY - 70
    const sun = x.createRadialGradient(sunX, sunY, 4, sunX, sunY, 140)
    sun.addColorStop(0, 'rgba(255,244,200,1)'); sun.addColorStop(0.15, 'rgba(253,224,71,.9)'); sun.addColorStop(1, 'rgba(253,224,71,0)')
    x.fillStyle = sun; x.fillRect(sunX - 140, sunY - 140, 280, 280)
    // islands (parallax)
    x.fillStyle = '#1e3a5f'
    for (const isl of ISLANDS) {
      const ix = (isl.x - camX * 0.25) * k * 0.6
      if (ix < -400 || ix > W + 50) continue
      x.beginPath(); x.moveTo(ix, seaY); x.quadraticCurveTo(ix + isl.w * 0.5, seaY - isl.h * 2.2, ix + isl.w, seaY); x.fill()
    }
    // clouds (parallax)
    for (const cl of CLOUDS) {
      const cx = (cl.x - camX * 0.5) * k, cy = Y(cl.y) - sy
      if (cx < -200 || cx > W + 200) continue
      x.fillStyle = 'rgba(255,255,255,.14)'
      for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(cx + i * 26 * cl.s, cy - (i % 2) * 10 * cl.s, 34 * cl.s, 16 * cl.s, 0, 0, 7); x.fill() }
    }
    // sea
    const sea = x.createLinearGradient(0, seaY, 0, H)
    sea.addColorStop(0, '#0e7490'); sea.addColorStop(1, '#082f49')
    x.fillStyle = sea; x.fillRect(0, seaY + sy, W, H - seaY)
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 2
    for (let row = 0; row < 5; row++) {
      const yy = seaY + 10 + row * ((H - seaY) / 5) + sy, off = ((camX * k * (0.6 + row * 0.12)) + now * 30) % 60
      x.beginPath()
      for (let wx = -off; wx < W + 60; wx += 60) { x.moveTo(wx, yy); x.quadraticCurveTo(wx + 15, yy - 4, wx + 30, yy) }
      x.stroke()
    }
    // sun glare on water
    x.fillStyle = 'rgba(253,224,71,.18)'; x.fillRect(sunX - 50, seaY + sy, 100, H - seaY)

    // carrier
    const cx0 = X(AV.L - 20), cx1 = X(AV.L + DECK)
    if (cx1 > -50 && cx0 < W + 50) {
      const deckY = Y(0) - 2
      x.fillStyle = '#374151'
      x.beginPath(); x.moveTo(cx0 - 20, deckY); x.lineTo(cx1 + 30, deckY); x.lineTo(cx1 + 5, deckY + 34); x.lineTo(cx0 + 10, deckY + 34); x.closePath(); x.fill()
      x.fillStyle = '#4b5563'; x.fillRect(cx0 - 20, deckY - 6, cx1 - cx0 + 50, 7)
      x.strokeStyle = '#facc15'; x.setLineDash([12, 10]); x.lineWidth = 2
      x.beginPath(); x.moveTo(cx0, deckY - 3); x.lineTo(cx1, deckY - 3); x.stroke(); x.setLineDash([])
      x.fillStyle = '#fff'; x.font = '900 14px Manrope'; x.fillText('LB', cx0 + 30, deckY + 22)
      // island tower
      const tx = cx0 + (cx1 - cx0) * 0.72
      x.fillStyle = '#6b7280'; x.fillRect(tx, deckY - 46, 34, 40); x.fillRect(tx + 8, deckY - 66, 16, 22)
      x.fillStyle = '#93c5fd'; x.fillRect(tx + 4, deckY - 40, 26, 6)
      x.strokeStyle = '#9ca3af'; x.beginPath(); x.moveTo(tx + 16, deckY - 66); x.lineTo(tx + 16, deckY - 86); x.stroke()
      x.fillStyle = Math.sin(now * 6) > 0 ? '#ef4444' : '#7f1d1d'; x.beginPath(); x.arc(tx + 16, deckY - 88, 3, 0, 7); x.fill()
      // finish banner
      x.fillStyle = 'rgba(250,204,21,.85)'; x.font = '800 12px Manrope'; x.fillText('ФИНИШ', cx0 - 10, deckY - 14)
    }

    // objects
    for (const o of s.objs) {
      if (o.hit) continue
      const ox = X(o.x), oy = Y(o.y + Math.sin(now * 2 + o.phase) * 4)
      if (ox < -40 || ox > W + 40) continue
      if (o.type === 'rocket') {
        x.save(); x.translate(ox, oy)
        x.fillStyle = '#f97316'; x.beginPath(); x.moveTo(18, -4); x.lineTo(30 + Math.random() * 8, 0); x.lineTo(18, 4); x.fill()
        x.fillStyle = '#e5e7eb'; x.beginPath(); x.moveTo(-20, 0); x.quadraticCurveTo(-14, -6, -6, -5); x.lineTo(18, -5); x.lineTo(18, 5); x.lineTo(-6, 5); x.quadraticCurveTo(-14, 6, -20, 0); x.fill()
        x.fillStyle = '#ef4444'; x.fillRect(-6, -5, 4, 10)
        x.fillStyle = '#9ca3af'; x.beginPath(); x.moveTo(10, -5); x.lineTo(18, -12); x.lineTo(18, -5); x.fill(); x.beginPath(); x.moveTo(10, 5); x.lineTo(18, 12); x.lineTo(18, 5); x.fill()
        x.restore()
      } else {
        const st2 = objStyle(o.type)
        const r = 17
        const gl = x.createRadialGradient(ox, oy, 2, ox, oy, r * 2)
        gl.addColorStop(0, st2.glow + 'aa'); gl.addColorStop(1, st2.glow + '00')
        x.fillStyle = gl; x.beginPath(); x.arc(ox, oy, r * 2, 0, 7); x.fill()
        x.fillStyle = st2.fill; x.beginPath(); x.arc(ox, oy, r, 0, 7); x.fill()
        x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke()
        x.fillStyle = '#fff'; x.font = '900 13px Manrope'; x.textAlign = 'center'; x.textBaseline = 'middle'
        x.fillText(o.type, ox, oy + 1); x.textAlign = 'start'; x.textBaseline = 'alphabetic'
      }
    }

    // trail
    const tr = st.trail
    if (tr.length > 1) {
      for (const off of [-9, 9]) {
        x.beginPath()
        tr.forEach((p, i) => { const tx = X(p.x), ty = Y(p.y) + off * 0.5; i ? x.lineTo(tx, ty) : x.moveTo(tx, ty) })
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.stroke()
      }
    }

    // plane
    const land = st.end && s.done === 'deck' ? Math.min(1, (now - st.end) / 1.1) : 0
    const py = s.y * (1 - land)
    if (!(s.done === 'water' && now - st.end > 0.15)) {
      const ang = land ? (1 - land) * 0.25 : Math.atan2(-s.vy, AV.VX)
      x.save(); x.translate(X(px), Y(py) - land * 12); x.rotate(ang * 0.8)
      x.fillStyle = '#facc15'
      x.beginPath(); x.moveTo(30, 0); x.quadraticCurveTo(24, -7, 6, -7); x.lineTo(-26, -5); x.lineTo(-30, 0); x.lineTo(-26, 4); x.lineTo(6, 6); x.quadraticCurveTo(24, 6, 30, 0); x.fill()
      x.fillStyle = '#ca8a04'; x.beginPath(); x.moveTo(4, 0); x.lineTo(-10, 18); x.lineTo(-18, 18); x.lineTo(-10, 0); x.fill()
      x.fillStyle = '#eab308'; x.beginPath(); x.moveTo(2, -1); x.lineTo(-12, -16); x.lineTo(-18, -16); x.lineTo(-10, -1); x.fill()
      x.fillStyle = '#ca8a04'; x.beginPath(); x.moveTo(-22, -4); x.lineTo(-30, -16); x.lineTo(-34, -16); x.lineTo(-30, -2); x.fill()
      x.fillStyle = '#0b0b0d'; x.beginPath(); x.ellipse(14, -3, 7, 3.5, 0, 0, 7); x.fill()
      x.fillStyle = '#38bdf8'; x.beginPath(); x.ellipse(15, -3.5, 5, 2.2, 0, 0, 7); x.fill()
      x.fillStyle = 'rgba(255,255,255,.6)'; x.fillRect(30, -10 + ((now * 60) % 20), 2, 6)
      x.restore()
    }
    // splash
    for (const p of st.splash) { x.fillStyle = `rgba(224,242,254,${Math.max(0, p.life)})`; x.beginPath(); x.arc(X(p.x), Y(p.y), p.r, 0, 7); x.fill() }
    // popups
    x.textAlign = 'center'
    for (const p of st.pops) {
      const a = Math.max(0, 1 - (now - p.t) / 1.1)
      if (!a) continue
      x.globalAlpha = a; x.font = '900 22px Manrope'; x.fillStyle = p.bad ? '#ef4444' : '#facc15'
      x.fillText(p.text, X(p.x), Y(p.y) - 26 - (1 - a) * 40)
    }
    x.globalAlpha = 1; x.textAlign = 'start'
  }

  useEffect(() => {
    const ro = new ResizeObserver(draw); ro.observe(cv.current)
    // idle shimmer
    const idle = () => { if (!g.current.s || g.current.s.done) draw(); g.current.idleRaf = requestAnimationFrame(idle) }
    g.current.idleRaf = requestAnimationFrame(idle)
    return () => { ro.disconnect(); cancelAnimationFrame(g.current.raf); cancelAnimationFrame(g.current.idleRaf) }
  }, [])

  const finish = (s) => {
    const st = g.current
    st.end = performance.now() / 1000
    const landed = s.done === 'deck'
    if (!landed) st.splash = Array.from({ length: 26 }, () => ({ x: s.x + (Math.random() - 0.5) * 30, y: 0, vx: (Math.random() - 0.5) * 120, vy: 60 + Math.random() * 120, r: 2 + Math.random() * 4, life: 1 }))
    setPhase(landed ? 'deck' : 'water')
    setHist((h) => [{ m: landed ? s.mult : 0, mult: s.mult }, ...h].slice(0, 12))
    round.finish()
    // let the splash play out
    const t0 = performance.now()
    const tail = () => {
      const dt = 1 / 60
      for (const p of st.splash) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy -= 260 * dt; p.life -= dt * 0.9 }
      if (performance.now() - t0 < 1600) st.raf = requestAnimationFrame(tail)
    }
    st.raf = requestAnimationFrame(tail)
  }

  const loop = (nowMs) => {
    const st = g.current, s = st.s
    st.acc += Math.min(0.1, (nowMs - st.last) / 1000) * st.speed; st.last = nowMs
    let n = 0
    while (st.acc >= DT && !s.done && n++ < 40) {
      step(s, DT); st.acc -= DT
      if (++st.t % 3 === 0) { st.trail.push({ x: s.x - 26, y: s.y }); if (st.trail.length > 90) st.trail.shift() }
    }
    if (s.events.length) {
      const now = performance.now() / 1000
      for (const e of s.events) {
        const bad = e.type === 'rocket'
        st.pops.push({ text: bad ? '÷2' : e.type, x: e.x, y: e.y, t: now, bad })
        if (bad) st.shake = now + 0.45
      }
      s.events.length = 0
      st.pops = st.pops.filter((p) => now - p.t < 1.2)
    }
    setHud({ mult: s.mult, alt: s.y, dist: Math.max(0, AV.L - s.x) })
    if (s.done) { finish(s); draw(); return }
    draw()
    st.raf = requestAnimationFrame(loop)
  }

  const launch = () => {
    const stake = Number(bet)
    if (!placeBet(stake)) return toast(betError(stake))
    const st = g.current
    cancelAnimationFrame(st.raf)
    const seed = pickSeed(rand)
    round.open(() => settle({ game: 'Avia Masters', bet: stake, mult: simulate(seed).mult })) // the seed decides the whole flight
    Object.assign(st, { s: createFlight(seed), acc: 0, last: performance.now(), trail: [], pops: [], splash: [], end: 0, stake, t: 0 })
    setPhase('fly'); setHud({ mult: 1, alt: st.s.y, dist: AV.L })
    st.raf = requestAnimationFrame(loop)
  }

  const flying = phase === 'fly'
  const prog = 1 - hud.dist / AV.L

  return (
    <GameLayout title="Avia Masters" icon={Plane} badge="Самолётик"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={flying} />
        <div>
          <div className="label mb-1.5">Скорость полёта</div>
          <div className="grid grid-cols-3 gap-1.5">{SPEEDS.map((v) => <button key={v} onClick={() => setSpeed(v)} className={`btn py-2 text-sm ${speed === v ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{v}x</button>)}</div>
        </div>
        <Dock><button onClick={launch} disabled={flying} className="btn-volt py-4 text-lg">{flying ? 'В полёте…' : 'Взлёт'}</button></Dock>
        <div className="text-xs text-ink-mute space-y-1">
          <p>Самолётик летит сам. Бонусы <b className="text-win">+1 +2 +5 +10</b> и <b className="text-purple-400">×2 ×5</b> подкидывают его вверх и растят множитель, ракеты режут его пополам и роняют вниз.</p>
          <p>Сел на палубу авианосца — забираете ставку × множитель. Упал в океан — ставка сгорает.</p>
        </div>
        {!!hist.length && <div>
          <div className="label mb-1.5">Последние вылеты</div>
          <div className="flex flex-wrap gap-1.5">{hist.map((h, i) => <span key={i} className={`chip ${h.m ? 'bg-volt/15 text-volt' : 'bg-loss/15 text-loss'}`}>{h.m ? `${h.m.toFixed(2)}x` : `✕ ${h.mult.toFixed(2)}x`}</span>)}</div>
        </div>}
      </>}>
      <div className="relative stage-h sm:h-[520px] -m-1 rounded-xl overflow-hidden">
        <canvas ref={cv} className="absolute inset-0 w-full h-full" />
        <div className="absolute top-3 left-3 right-3 flex flex-wrap gap-2 max-sm:gap-1.5 pointer-events-none">
          <div className="bg-black/55 backdrop-blur rounded-xl px-3 py-2 max-sm:px-2 max-sm:py-1 max-sm:flex-1 max-sm:whitespace-nowrap">
            <div className="text-[10px] max-sm:text-[9px] font-bold text-white/60">МНОЖИТЕЛЬ</div>
            <div key={hud.mult} className="pop text-2xl max-sm:text-lg font-extrabold text-volt tabular-nums">{hud.mult.toFixed(2)}x</div>
          </div>
          <div className="bg-black/55 backdrop-blur rounded-xl px-3 py-2 max-sm:px-2 max-sm:py-1 max-sm:flex-1 max-sm:whitespace-nowrap">
            <div className="text-[10px] max-sm:text-[9px] font-bold text-white/60">БАЛАНС ПОЛЁТА</div>
            <div className="text-lg max-sm:text-sm font-extrabold tabular-nums">{fmt((g.current.stake || Number(bet) || 0) * hud.mult)}</div>
          </div>
          <div className="bg-black/55 backdrop-blur rounded-xl px-3 py-2 max-sm:px-2 max-sm:py-1 max-sm:flex-1 max-sm:hidden">
            <div className="text-[10px] max-sm:text-[9px] font-bold text-white/60">ВЫСОТА</div>
            <div className="text-lg max-sm:text-sm font-extrabold tabular-nums">{Math.round(hud.alt * 2.5)} м</div>
          </div>
          <div className="bg-black/55 backdrop-blur rounded-xl px-3 py-2 max-sm:px-2 max-sm:py-1 max-sm:flex-1 max-sm:whitespace-nowrap">
            <div className="text-[10px] max-sm:text-[9px] font-bold text-white/60">ДО АВИАНОСЦА</div>
            <div className="text-lg max-sm:text-sm font-extrabold tabular-nums">{Math.round(hud.dist)} м</div>
          </div>
        </div>
        <div className="absolute bottom-3 left-3 right-3 h-1.5 rounded bg-black/40 overflow-hidden pointer-events-none"><div className="h-full bg-volt" style={{ width: `${prog * 100}%` }} /></div>
        {phase === 'deck' && <div className="pop absolute inset-0 grid place-items-center pointer-events-none"><div className="bg-black/70 backdrop-blur rounded-2xl px-8 py-5 text-center border border-volt"><div className="text-sm font-bold text-white/70">ПОСАДКА НА ПАЛУБУ</div><div className="text-4xl font-extrabold text-volt">{hud.mult.toFixed(2)}x</div><div className="font-bold">+{fmt(g.current.stake * hud.mult)}</div></div></div>}
        {phase === 'water' && <div className="pop absolute inset-0 grid place-items-center pointer-events-none"><div className="bg-black/70 backdrop-blur rounded-2xl px-8 py-5 text-center border border-loss"><div className="text-sm font-bold text-white/70">УПАЛ В ОКЕАН</div><div className="text-3xl font-extrabold text-loss">−{fmt(g.current.stake)}</div></div></div>}
        {phase === 'idle' && <div className="absolute inset-0 grid place-items-center pointer-events-none"><div className="bg-black/50 backdrop-blur rounded-2xl px-6 py-4 text-center"><div className="text-xl font-extrabold">Долетите до авианосца</div><div className="text-sm text-white/70">Сделайте ставку и нажмите «Взлёт»</div></div></div>}
      </div>
    </GameLayout>
  )
}
