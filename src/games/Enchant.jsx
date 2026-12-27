import Dock from '../components/Dock'
import { useEffect, useMemo, useRef, useState } from 'react'
import { WandSparkles } from 'lucide-react'
import GameLayout from '../components/GameLayout'
import BetControls from '../components/BetControls'
import { useStore, useSettle, useToast, useRound } from '../store'
import { rand, fmt, defaultBet, betError } from '../lib/format'

// Each table returns ~97%. `good` drives the purple glint.
export const TABLES = {
  1: [
    { name: 'Бич членистоногих I', m: 0, p: 0.3 },
    { name: 'Прочность I', m: 0.9, p: 0.3 },
    { name: 'Острота I', m: 1.5, p: 0.3 },
    { name: 'Острота II', m: 2, p: 0.08 },
    { name: 'Острота III', m: 4.5, p: 0.02, good: true },
  ],
  15: [
    { name: 'Бич членистоногих II', m: 0, p: 0.455 },
    { name: 'Прочность II', m: 0.7, p: 0.2 },
    { name: 'Острота II', m: 1.5, p: 0.22 },
    { name: 'Острота III', m: 3, p: 0.1, good: true },
    { name: 'Острота IV + Починка', m: 8, p: 0.025, good: true },
  ],
  30: [
    { name: 'Бич членистоногих V', m: 0, p: 0.595 },
    { name: 'Прочность III', m: 0.5, p: 0.16 },
    { name: 'Острота IV', m: 1.2, p: 0.13 },
    { name: 'Острота V', m: 3, p: 0.07, good: true },
    { name: 'Острота V + Починка', m: 8, p: 0.035, good: true },
    { name: 'Острота V + Починка + Заговор огня', m: 25, p: 0.01, good: true },
  ],
}
const LEVELS = [1, 15, 30]
const GLYPHS = 'ᔑʖᓵ↸ᒷ⎓⊣⍑╎⋮ꖌꖎᒲリ𝙹!¡ᑑ∷ᓭℸ⚍⍊∴̇/||⨅'.split('')
const glyphs = (n) => Array.from({ length: n }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('')

// 16×16 original pixel sword. k outline, b blade light, B blade, d blade dark, g guard, h handle, p pommel
const SWORD = [
  '.............kkk', '............kbBk', '...........kbBdk', '..........kbBdk.', '.........kbBdk..', '........kbBdk...',
  '.......kbBdk....', '..kk..kbBdk.....', '..kgk.kBdk......', '...kgkBdk.......', '....kggk........', '....khkgk.......',
  '...khk.kgk......', '..khk...kk......', '.kpk............', '.kk.............',
]
const PAL = { k: '#0b0b0d', b: '#e0f2fe', B: '#7dd3fc', d: '#0284c7', g: '#a16207', h: '#78350f', p: '#facc15' }

function Sword({ state }) {
  const rects = useMemo(() => SWORD.flatMap((row, y) => [...row].map((ch, x) => (PAL[ch] ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={PAL[ch]} /> : null))), [])
  return (
    <div className={`relative ${state === 'good' ? 'ench-glint' : state === 'bad' ? 'ench-gloom' : ''}`}>
      <svg viewBox="0 0 16 16" className="w-32 h-32 max-sm:w-20 max-sm:h-20 pixelated" shapeRendering="crispEdges">{rects}</svg>
    </div>
  )
}

function Table({ active }) {
  return (
    <svg viewBox="0 0 160 120" className="w-[300px] max-sm:w-[150px] max-w-full" shapeRendering="crispEdges">
      {/* obsidian base */}
      <rect x="20" y="58" width="120" height="58" fill="#1e1b2e" />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={20 + ((i * 37) % 116)} y={60 + ((i * 23) % 52)} width="4" height="4" fill={i % 3 ? '#2e2645' : '#3b2f5c'} />)}
      {/* red cloth top */}
      <rect x="16" y="46" width="128" height="14" fill="#b91c1c" />
      <rect x="16" y="56" width="128" height="4" fill="#7f1d1d" />
      {[16, 136].map((x) => <rect key={x} x={x} y="42" width="8" height="8" fill="#22d3ee" stroke="#0e7490" />)}
      {/* floating book */}
      <g style={{ animation: 'bookFloat 2.4s ease-in-out infinite', transformOrigin: '80px 30px' }}>
        <path d="M50 34 L80 26 L80 40 L50 46Z" fill={active ? '#fef3c7' : '#e7e5e4'} stroke="#57534e" />
        <path d="M110 34 L80 26 L80 40 L110 46Z" fill={active ? '#fde68a' : '#d6d3d1'} stroke="#57534e" />
        <path d="M50 46 L80 40 L110 46 L110 49 L80 43 L50 49Z" fill="#7c2d12" />
        {[0, 1, 2].map((i) => <line key={i} x1={56 + i * 2} y1={36 + i * 3} x2={74} y2={31 + i * 3} stroke="#a8a29e" strokeWidth=".8" />)}
      </g>
    </svg>
  )
}

export default function Enchant() {
  const { placeBet } = useStore()
  const settle = useSettle()
  const round = useRound()
  const toast = useToast()
  const [bet, setBet] = useState(defaultBet)
  const [lvl, setLvl] = useState(30)
  const [busy, setBusy] = useState(false)
  const [res, setRes] = useState(null)
  const [rows, setRows] = useState(() => [glyphs(9), glyphs(9), glyphs(9)])
  const [stake, setStake] = useState(0)
  const [hist, setHist] = useState([])
  const t = useRef(0)
  const iv = useRef(0)
  useEffect(() => () => { clearInterval(iv.current); clearTimeout(t.current) }, [])
  const table = TABLES[lvl]
  const ev = table.reduce((a, r) => a + r.m * r.p, 0)

  const go = () => {
    const s = Number(bet)
    if (!placeBet(s)) return toast(betError(s))
    let r = rand(), out = table[0]
    for (const row of table) { if ((r -= row.p) < 0) { out = row; break } }
    round.open(() => settle({ game: 'Стол зачарований', bet: s, mult: out.m }))
    setBusy(true); setRes(null); setStake(s)
    clearInterval(iv.current); clearTimeout(t.current)
    iv.current = setInterval(() => setRows([glyphs(9), glyphs(9), glyphs(9)]), 90)
    t.current = setTimeout(() => {
      clearInterval(iv.current)
      setBusy(false); setRes(out); setHist((h) => [out, ...h].slice(0, 10))
      round.finish()
    }, 1800)
  }
  const state = res ? (res.m === 0 ? 'bad' : res.good ? 'good' : 'ok') : null

  return (
    <GameLayout title="Стол зачарований" icon={WandSparkles} badge="Minecraft"
      controls={<>
        <BetControls value={bet} onChange={setBet} disabled={busy} />
        <div>
          <div className="label mb-1.5">Уровень зачарования</div>
          <div className="grid grid-cols-3 gap-1.5">{LEVELS.map((l) => (
            <button key={l} disabled={busy} onClick={() => { setLvl(l); setRes(null) }} className={`btn py-2.5 font-pixel text-lg ${lvl === l ? 'bg-[#80ff20] text-ink-950' : 'bg-ink-800 text-[#80ff20]'}`}>{l}</button>
          ))}</div>
        </div>
        <Dock><button onClick={go} disabled={busy} className="btn-volt py-4 text-lg">{busy ? 'Зачаровываем…' : 'Зачаровать'}</button></Dock>
        <div className="space-y-1">
          <div className="label">Что может выпасть · возврат {(ev * 100).toFixed(0)}%</div>
          {table.map((r) => (
            <div key={r.name} className={`flex items-center gap-2 text-xs rounded-lg px-2.5 py-1.5 border ${res?.name === r.name ? 'border-volt bg-volt/10' : 'border-ink-line bg-ink-950'}`}>
              <span className={r.m === 0 ? 'text-loss' : r.good ? 'text-purple-300' : 'text-zinc-300'}>{r.name}</span>
              <span className="ml-auto font-extrabold tabular-nums">{r.m}x</span>
              <span className="text-ink-mute w-11 text-right">{(r.p * 100).toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </>}>
      <div className="relative stage-min sm:min-h-[460px] rounded-2xl overflow-hidden flex flex-col items-center justify-center gap-4 p-4 max-sm:gap-2 max-sm:p-2" style={{ background: 'radial-gradient(ellipse at 50% 40%, #2e1065 0%, #0b0b0d 70%)' }}>
        {/* bookshelves */}
        {[0, 1].map((side) => (
          <div key={side} className={`absolute top-6 ${side ? 'right-4' : 'left-4'} hidden sm:grid gap-1`}>
            {Array.from({ length: 4 }).map((_, r) => <div key={r} className="h-8 w-16 bg-[#7c4a1e] border-2 border-[#4a2a0e] flex items-end gap-0.5 px-1 pb-0.5">{Array.from({ length: 6 }).map((_, b) => <span key={b} className="w-1.5" style={{ height: 14 + ((b * 7 + r * 3) % 10), background: ['#b91c1c', '#1d4ed8', '#15803d', '#a16207'][(b + r) % 4] }} />)}</div>)}
          </div>
        ))}
        {busy && Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className="absolute font-pixel text-[#c4b5fd] text-lg pointer-events-none" style={{ left: `${i % 2 ? 8 + (i * 3) % 12 : 80 + (i * 5) % 12}%`, top: `${15 + (i * 13) % 40}%`, animation: `glyphFly 1.4s ${(i % 7) * 0.12}s ease-in infinite`, '--tx': `${i % 2 ? 260 : -260}px` }}>{GLYPHS[i % GLYPHS.length]}</span>
        ))}
        <Sword state={state} />
        <Table active={busy} />
        <div className="w-full max-w-[420px] bg-[#c6c6c6] border-4 border-t-white border-l-white border-b-[#555] border-r-[#555] p-2 space-y-1.5 font-pixel">
          {rows.map((g, i) => {
            const lv = [Math.max(1, Math.round(lvl / 3)), Math.max(1, Math.round((lvl * 2) / 3)), lvl][i]
            const sel = i === 2
            return (
              <div key={i} className={`flex items-center gap-2 h-9 max-sm:h-7 px-2 border-2 ${sel ? 'bg-[#6d5a8c] border-[#b9a6ff]' : 'bg-[#8b8b8b] border-[#555] opacity-60'}`}>
                <span className="text-[#3f2d1f] text-xs w-6 text-center">{i + 1}</span>
                <span className="flex-1 truncate text-sm text-[#d6cfe8] tracking-wider">{res && sel ? res.name : g}</span>
                <span className="text-[#80ff20] text-sm drop-shadow-[1px_1px_0_#1a3a06]">{lv}</span>
              </div>
            )
          })}
        </div>
        {res && <div className={`pop text-xl font-extrabold text-center ${state === 'bad' ? 'text-loss' : state === 'good' ? 'text-purple-300' : 'text-zinc-200'}`}>
          {res.name} · {res.m}x {res.m ? `· +${fmt(stake * res.m)}` : '· ставка сгорела'}
        </div>}
        {!!hist.length && <div className="flex flex-wrap justify-center gap-1">{hist.map((h, i) => <span key={i} className={`chip ${h.m === 0 ? 'bg-loss/15 text-loss' : h.good ? 'bg-purple-500/20 text-purple-300' : 'bg-ink-800 text-zinc-300'}`}>{h.m}x</span>)}</div>}
      </div>
      <style>{`
        @keyframes bookFloat{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-6px) rotate(2deg)}}
        @keyframes glyphFly{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(var(--tx),120px) scale(.6)}}
        .ench-glint{animation:enchPulse 1.1s ease-in-out infinite}
        @keyframes enchPulse{0%,100%{filter:drop-shadow(0 0 8px #a855f7) drop-shadow(0 0 18px #7c3aed) brightness(1.05) hue-rotate(0deg)}50%{filter:drop-shadow(0 0 18px #d8b4fe) drop-shadow(0 0 40px #a855f7) brightness(1.35) hue-rotate(40deg)}}
        .ench-gloom{filter:grayscale(.6) drop-shadow(0 0 12px #3f6212)}
      `}</style>
    </GameLayout>
  )
}
