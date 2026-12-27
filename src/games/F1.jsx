import Dock from '../components/Dock'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Flag } from 'lucide-react'
import { accent } from '../lib/themes'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'
import { TRACKS, TEAMS, DRIVERS, LAPS, simulate, computeOdds, buildTrack } from '../lib/f1data'

const teamName = (id) => TEAMS.find((t) => t.id === id).name

export default function F1() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [trackId, setTrackId] = useState('monza')
  const [kind, setKind] = useState('driver') // driver | team
  const [pick, setPick] = useState(0)        // driver index
  const [team, setTeam] = useState('mcl')
  const [bet, setBet] = useState(defaultBet)
  const [phase, setPhase] = useState('idle') // idle | race | done
  const [board, setBoard] = useState(() => DRIVERS.map((_, i) => ({ i, d: 0, fin: null })))
  const [lap, setLap] = useState(0)
  const [speed, setSpeed] = useState(1)
  const odds = useMemo(() => computeOdds(), [])
  const track = useMemo(() => buildTrack(TRACKS.find((t) => t.id === trackId).pts), [trackId])
  const cv = useRef(null)
  const st = useRef({ race: null, t: 0, last: 0, raf: 0, speed: 1, phis: DRIVERS.map(() => rand() * 6.28) })
  st.current.speed = speed
  const trackRef = useRef(track); trackRef.current = track
  const selRef = useRef({}); selRef.current = { kind, pick, team }

  const distances = () => {
    const s = st.current
    return DRIVERS.map((_, i) => {
      if (!s.race) return { i, d: -i * 0.004, fin: null }
      const laps = s.race.laps[i]; let t = s.t - s.race.delay[i], k = 0
      if (t < 0) return { i, d: -s.race.delay[i] * 0.05, fin: null }
      while (k < LAPS && t >= laps[k]) { t -= laps[k]; k++ }
      if (k >= LAPS) return { i, d: LAPS, fin: s.race.total[i] }
      const f = t / laps[k]
      return { i, d: k + f + 0.012 * Math.sin(2 * Math.PI * 3 * f + s.phis[i]) * Math.min(1, f * 10) * Math.min(1, (1 - f) * 10), fin: null }
    })
  }

  const draw = () => {
    const c = cv.current; if (!c) return
    const dpr = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight
    if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = W * dpr; c.height = H * dpr }
    const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H)
    const tr = trackRef.current, pad = 28
    const xs = tr.pts.map((p) => p[0]), ys = tr.pts.map((p) => p[1])
    const mx = Math.min(...xs), Mx = Math.max(...xs), my = Math.min(...ys), My = Math.max(...ys)
    const k = Math.min((W - 2 * pad) / (Mx - mx), (H - 2 * pad) / (My - my))
    const ox = (W - (Mx - mx) * k) / 2 - mx * k, oy = (H - (My - my) * k) / 2 - my * k
    const P = (p) => [ox + p[0] * k, oy + p[1] * k]
    const path = () => { x.beginPath(); tr.pts.forEach((p, i) => { const [a, b] = P(p); i ? x.lineTo(a, b) : x.moveTo(a, b) }); x.closePath() }
    x.lineJoin = 'round'
    path(); x.strokeStyle = '#3a3a42'; x.lineWidth = 26; x.stroke()
    path(); x.strokeStyle = '#1d1d22'; x.lineWidth = 20; x.stroke()
    path(); x.strokeStyle = '#ffffff10'; x.lineWidth = 1; x.setLineDash([6, 8]); x.stroke(); x.setLineDash([])
    // start/finish
    const s0 = tr.at(0), [sx, sy] = P([s0.x, s0.y]), len = Math.hypot(s0.dx, s0.dy) || 1
    const nx = -s0.dy / len, ny = s0.dx / len
    x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(sx - nx * 12, sy - ny * 12); x.lineTo(sx + nx * 12, sy + ny * 12); x.stroke()
    // cars
    const ds = distances(), sel = selRef.current
    ds.slice().sort((a, b) => a.d - b.d).forEach(({ i, d }) => {
      const p = tr.at(d), l = Math.hypot(p.dx, p.dy) || 1
      const lane = ((i % 3) - 1) * 4
      const [cx, cy] = P([p.x, p.y]); const px = cx + (-p.dy / l) * lane, py = cy + (p.dx / l) * lane
      const mine = sel.kind === 'driver' ? sel.pick === i : DRIVERS[i].team === sel.team
      x.fillStyle = DRIVERS[i].color; x.beginPath(); x.arc(px, py, mine ? 7 : 5.5, 0, 7); x.fill()
      x.lineWidth = mine ? 2.5 : 1; x.strokeStyle = mine ? accent() : '#0b0b0d'; x.stroke()
      x.font = `${mine ? 800 : 700} ${mine ? 11 : 9}px Manrope`; x.fillStyle = mine ? accent() : '#d4d4d8'
      x.fillText(DRIVERS[i].tag, px + 8, py - 6)
    })
    return ds
  }

  const sortBoard = (ds) => ds.slice().sort((a, b) => (a.fin != null && b.fin != null ? a.fin - b.fin : b.d - a.d))

  const loop = (now) => {
    const s = st.current
    s.t += ((now - s.last) / 1000) * s.speed; s.last = now
    const ds = draw()
    const sorted = sortBoard(ds)
    setBoard(sorted); setLap(Math.min(LAPS, Math.floor(sorted[0].d) + 1))
    if (ds.every((d) => d.fin != null)) { setPhase('done'); round.finish(); return }
    s.raf = requestAnimationFrame(loop)
  }

  useEffect(() => {
    const ro = new ResizeObserver(() => draw()); ro.observe(cv.current)
    return () => { ro.disconnect(); cancelAnimationFrame(st.current.raf) }
  }, [])
  useEffect(() => { draw() }, [trackId, kind, pick, team])

  const myOdds = kind === 'driver' ? odds.driver[pick] : odds.team[team]
  const start = () => {
    const stake = Number(bet)
    if (!placeBet(stake)) return toast(betError(stake))
    const { laps, delay } = simulate(rand)
    const s = st.current
    s.race = { laps, delay, total: laps.map((l, i) => delay[i] + l.reduce((a, b) => a + b, 0)), bet: { kind, pick, team, stake, odds: myOdds } }
    round.open(() => {
      const b = s.race.bet, w = s.race.total.indexOf(Math.min(...s.race.total))
      settle({ game: 'F1 Grand Prix', bet: b.stake, mult: (b.kind === 'driver' ? b.pick === w : DRIVERS[w].team === b.team) ? b.odds : 0 })
    })
    s.t = 0; s.last = performance.now(); s.phis = DRIVERS.map(() => rand() * 6.28)
    setPhase('race')
    s.raf = requestAnimationFrame(loop)
  }
  const reset = () => { st.current.race = null; setPhase('idle'); setLap(0); setBoard(DRIVERS.map((_, i) => ({ i, d: 0, fin: null }))); draw() }
  const busy = phase === 'race'
  const leader = board[0]

  return (
    <GameLayout title="F1 Grand Prix" icon={Flag} badge={`${LAPS} круга · 22 пилота`}
      controls={<>
        <div>
          <div className="label mb-1.5">Трасса</div>
          <div className="grid grid-cols-3 gap-1.5">{TRACKS.map((t) => <button key={t.id} disabled={busy} onClick={() => { setTrackId(t.id); if (phase === 'done') reset() }} className={`btn py-2 text-xs ${trackId === t.id ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t.name}</button>)}</div>
        </div>
        <div>
          <div className="grid grid-cols-2 gap-1.5 mb-2">{[['driver', 'На пилота'], ['team', 'На команду']].map(([k, t]) => <button key={k} disabled={busy} onClick={() => setKind(k)} className={`btn py-2 text-sm ${kind === k ? 'bg-white text-ink-950' : 'bg-ink-800 text-zinc-300'}`}>{t}</button>)}</div>
          <div className="max-h-56 overflow-y-auto space-y-1 pr-1">
            {kind === 'driver' ? DRIVERS.map((d, i) => (
              <button key={d.tag} disabled={busy} onClick={() => setPick(i)} className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 max-sm:py-2.5 text-sm border ${pick === i ? 'border-volt bg-volt/10' : 'border-transparent hover:bg-ink-800'}`}>
                <span className="h-3 w-1.5 rounded" style={{ background: d.color }} /><b className="w-9 text-left">{d.tag}</b><span className="text-xs text-ink-mute truncate">{teamName(d.team)}</span>
                <span className="ml-auto text-volt font-extrabold tabular-nums">{odds.driver[i].toFixed(2)}x</span>
              </button>
            )) : TEAMS.map((t) => (
              <button key={t.id} disabled={busy} onClick={() => setTeam(t.id)} className={`w-full flex items-center gap-2 rounded-lg px-2 py-1.5 max-sm:py-2.5 text-sm border ${team === t.id ? 'border-volt bg-volt/10' : 'border-transparent hover:bg-ink-800'}`}>
                <span className="h-3 w-1.5 rounded" style={{ background: t.color }} /><b className="truncate">{t.name}</b>
                <span className="ml-auto text-volt font-extrabold tabular-nums">{odds.team[t.id].toFixed(2)}x</span>
              </button>
            ))}
          </div>
        </div>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <Dock>{phase === 'done' ? <button onClick={reset} className="btn-volt py-4 text-lg">Новая гонка</button>
          : <button onClick={start} disabled={busy} className="btn-volt py-4 text-lg">{busy ? 'Гонка идёт…' : `Старт · выплата ${fmt(Number(bet) * myOdds)}`}</button>}</Dock>
        <div className="flex items-center gap-2 text-xs"><span className="label">Скорость</span>{[1, 2, 4].map((v) => <button key={v} onClick={() => setSpeed(v)} className={`chip max-sm:px-4 max-sm:py-2 ${speed === v ? 'bg-volt text-ink-950' : 'bg-ink-800 text-zinc-400'}`}>x{v}</button>)}</div>
      </>}>
      <div className="grid xl:grid-cols-[minmax(0,1fr)_230px] gap-3">
        <div className="relative stage-h sm:h-[500px] rounded-xl bg-[radial-gradient(circle_at_50%_50%,#17331f,#0d1a10)] overflow-hidden">
          <canvas ref={cv} className="absolute inset-0 w-full h-full" />
          <div className="absolute top-3 left-3 flex gap-2">
            <span className="chip bg-black/60 text-white">{TRACKS.find((t) => t.id === trackId).name}</span>
            <span className="chip bg-volt text-ink-950">Круг {Math.max(1, lap)}/{LAPS}</span>
          </div>
          {phase === 'done' && <div className="absolute inset-x-0 bottom-4 grid place-items-center pop"><div className="card px-5 py-3 text-center border-volt"><div className="label">Победитель</div><div className="text-2xl font-extrabold" style={{ color: DRIVERS[leader.i].color }}>{DRIVERS[leader.i].tag} · {teamName(DRIVERS[leader.i].team)}</div></div></div>}
        </div>
        <div className={`bg-ink-950 border border-ink-line rounded-xl overflow-hidden ${phase === 'idle' ? 'max-sm:hidden' : ''}`}>
          <div className="px-3 py-2 border-b border-ink-line text-xs font-bold text-ink-mute flex justify-between"><span>Позиции</span><span>Круг {Math.max(1, lap)}/{LAPS}</span></div>
          <div className="max-h-[456px] max-sm:max-h-[180px] overflow-y-auto">
            {board.map((b, pos) => {
              const d = DRIVERS[b.i]
              const mine = kind === 'driver' ? pick === b.i : d.team === team
              const gap = pos === 0 ? 'Лидер' : b.fin != null && board[0].fin != null ? `+${(b.fin - board[0].fin).toFixed(2)}s` : phase === 'idle' ? '' : `+${((board[0].d - b.d) * 12.2).toFixed(2)}s`
              return (
                <div key={b.i} className={`flex items-center gap-2 px-3 py-[3px] text-xs transition-all ${mine ? 'bg-volt/10' : ''}`}>
                  <span className="w-5 text-ink-mute tabular-nums">{pos + 1}</span>
                  <span className="h-3 w-1 rounded" style={{ background: d.color }} />
                  <b className={mine ? 'text-volt' : ''}>{d.tag}</b>
                  <span className="ml-auto tabular-nums text-ink-mute">{gap}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </GameLayout>
  )
}
