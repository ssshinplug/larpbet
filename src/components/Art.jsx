// Original card illustrations for the lobby (inline SVG).
const Y = '#FACC15'
const defs = (id) => (
  <defs>
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FDE68A" /><stop offset="1" stopColor="#EAB308" /></linearGradient>
    <radialGradient id={id + 'g'} cx=".5" cy=".55" r=".55"><stop offset="0" stopColor={Y} stopOpacity=".35" /><stop offset="1" stopColor={Y} stopOpacity="0" /></radialGradient>
  </defs>
)
export function CrashArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('cr')}
      <rect width="200" height="150" fill="url(#crg)" />
      {[30, 60, 90, 120].map((y) => <line key={y} x1="20" x2="190" y1={y} y2={y} stroke="#fff" strokeOpacity=".05" />)}
      <path d="M20 135 C 90 130, 130 100, 160 40 L160 135 Z" fill={Y} fillOpacity=".12" />
      <path d="M20 135 C 90 130, 130 100, 160 40" stroke={Y} strokeWidth="4" fill="none" strokeLinecap="round" />
      <g transform="translate(160 40) rotate(-35)">
        <path d="M-6 -10 Q 0 -30 6 -10 L6 10 L-6 10 Z" fill="url(#cr)" />
        <circle cx="0" cy="-8" r="3" fill="#0B0B0D" />
        <path d="M-6 4 L-13 13 L-6 10Z M6 4 L13 13 L6 10Z" fill="#EAB308" />
        <path d="M-4 11 Q0 26 4 11Z" fill="#F97316" />
      </g>
      <text x="26" y="34" fill="#fff" fontSize="18" fontWeight="800" fontFamily="Manrope">2.48x</text>
    </svg>
  )
}
export function MinesArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('mi')}
      <rect width="200" height="150" fill="url(#mig)" />
      {Array.from({ length: 15 }).map((_, i) => <rect key={i} x={18 + (i % 5) * 34} y={14 + Math.floor(i / 5) * 42} width="28" height="28" rx="6" fill="#fff" fillOpacity=".04" />)}
      <g transform="translate(78 78)">
        <path d="M-34 -14 L-20 -30 H20 L34 -14 L0 30 Z" fill="url(#mi)" />
        <path d="M-34 -14 H34 M-20 -30 L-10 -14 L0 30 M20 -30 L10 -14 L0 30 M-10 -14 L0 -30 L10 -14" stroke="#B45309" strokeOpacity=".5" fill="none" />
      </g>
      <g transform="translate(135 88)">
        <circle r="24" fill="#18181B" stroke="#3f3f46" />
        <circle cx="-8" cy="-8" r="6" fill="#fff" fillOpacity=".12" />
        <path d="M14 -18 Q 22 -30 30 -28" stroke="#a1a1aa" strokeWidth="3" fill="none" />
        <circle cx="31" cy="-29" r="4" fill="#F97316" /><circle cx="31" cy="-29" r="2" fill={Y} />
      </g>
    </svg>
  )
}
export function PlinkoArt() {
  const pegs = []
  for (let r = 0; r < 6; r++) for (let c = 0; c <= r + 2; c++) pegs.push([100 - (r + 2) * 11 + c * 22, 22 + r * 16])
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('pl')}
      <rect width="200" height="150" fill="url(#plg)" />
      {pegs.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.6" fill="#fff" fillOpacity=".7" />)}
      <circle cx="111" cy="70" r="7" fill="url(#pl)" />
      {[...'987654321'].map((_, i) => <rect key={i} x={12 + i * 20} y="124" width="17" height="12" rx="3" fill={Y} fillOpacity={0.25 + Math.abs(i - 4) * 0.18} />)}
    </svg>
  )
}
export function DiceArt() {
  const Die = ({ x, y, r, dots }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-26" y="-26" width="52" height="52" rx="12" fill="url(#di)" />
      {dots.map(([a, b], i) => <circle key={i} cx={a} cy={b} r="5" fill="#0B0B0D" />)}
    </g>
  )
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('di')}
      <rect width="200" height="150" fill="url(#dig)" />
      <Die x={78} y={82} r={-14} dots={[[-12, -12], [0, 0], [12, 12]]} />
      <Die x={130} y={66} r={18} dots={[[-12, -12], [12, -12], [-12, 12], [12, 12], [0, 0]]} />
    </svg>
  )
}
export function RouletteArt() {
  const cols = ['#EF4444', '#18181B', '#EF4444', '#22C55E', '#18181B', '#EF4444', '#18181B']
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('ro')}
      <rect width="200" height="150" fill="url(#rog)" />
      {cols.map((c, i) => <rect key={i} x={-10 + i * 32} y="52" width="28" height="46" rx="7" fill={c} stroke="#ffffff22" />)}
      <path d="M100 40 l-7 -10 h14z M100 110 l-7 10 h14z" fill={Y} />
      <rect x="99" y="44" width="2" height="62" fill={Y} />
    </svg>
  )
}
export function BattleArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('ba')}
      <rect width="200" height="150" fill="url(#bag)" />
      <g transform="translate(40 40)"><rect width="50" height="36" rx="6" fill="#EB4B4B" stroke="#0b0b0d" strokeWidth="2" /><rect y="-6" width="50" height="12" rx="4" fill="#f87171" stroke="#0b0b0d" strokeWidth="2" /><rect x="19" y="6" width="12" height="10" rx="2" fill="#0b0b0d" /></g>
      <g transform="translate(110 40)"><rect width="50" height="36" rx="6" fill="url(#ba)" stroke="#0b0b0d" strokeWidth="2" /><rect y="-6" width="50" height="12" rx="4" fill="#FDE68A" stroke="#0b0b0d" strokeWidth="2" /><rect x="19" y="6" width="12" height="10" rx="2" fill="#0b0b0d" /></g>
      <text x="100" y="66" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800" fontFamily="Manrope">VS</text>
    </svg>
  )
}
export function UpgradeArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('up')}
      <rect width="200" height="150" fill="url(#upg)" />
      <circle cx="100" cy="62" r="40" fill="none" stroke="#26262B" strokeWidth="9" />
      <circle cx="100" cy="62" r="40" fill="none" stroke={Y} strokeWidth="9" strokeDasharray="70 252" transform="rotate(-125 100 62)" />
      <path d="M100 18 l-6 -10 h12z" fill="#fff" />
      <text x="100" y="68" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800" fontFamily="Manrope">28%</text>
    </svg>
  )
}
export function DragArt() {
  const cols = ['#FF8000', '#27F4D2', '#3B5BDB', '#E8002D', '#0A3EBF']
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('dr')}
      <rect width="200" height="150" fill="url(#drg)" />
      {cols.map((c, i) => <g key={i}><line x1="10" x2="190" y1={20 + i * 20} y2={20 + i * 20} stroke="#fff" strokeOpacity=".07" strokeDasharray="6 6" /><rect x={40 + [80, 52, 66, 30, 44][i]} y={24 + i * 20} width="26" height="8" rx="3" fill={c} /></g>)}
      {Array.from({ length: 10 }).map((_, i) => <rect key={i} x={176 + (i % 2) * 5} y={16 + i * 10} width="5" height="10" fill={i % 2 ? '#fff' : '#0b0b0d'} />)}
    </svg>
  )
}
export function F1Art() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('f1')}
      <rect width="200" height="150" fill="url(#f1g)" />
      <path d="M40 100 C 30 60, 60 30, 100 34 S 170 40, 160 80 S 120 90, 110 106 S 60 120, 40 100Z" fill="none" stroke="#3a3a42" strokeWidth="12" />
      <path d="M40 100 C 30 60, 60 30, 100 34 S 170 40, 160 80 S 120 90, 110 106 S 60 120, 40 100Z" fill="none" stroke="#1d1d22" strokeWidth="8" />
      {[['#3671C6', 98, 34], ['#FF8000', 84, 36], ['#E8002D', 70, 40], ['#27F4D2', 150, 56], ['#229971', 158, 84]].map(([c, x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill={c} stroke="#0b0b0d" />)}
    </svg>
  )
}
export function AxiomArt() {
  const c = [[20, 90, 70, 1], [32, 80, 60, 1], [44, 75, 82, 0], [56, 70, 50, 1], [68, 55, 40, 1], [80, 60, 75, 0], [92, 45, 30, 1], [104, 35, 25, 1], [116, 50, 70, 0], [128, 40, 22, 1], [140, 28, 20, 1], [152, 22, 40, 0], [164, 15, 10, 1]]
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">
      <rect width="200" height="150" fill="#07090d" />
      {c.map(([x, a, b, up], i) => <g key={i}><line x1={x} x2={x} y1={Math.min(a, b) - 6 + 20} y2={Math.max(a, b) + 6 + 20} stroke={up ? '#16C784' : '#EA3943'} /><rect x={x - 3} y={Math.min(a, b) + 20} width="6" height={Math.abs(a - b) + 2} fill={up ? '#16C784' : '#EA3943'} /></g>)}
      <text x="18" y="22" fill="#5eead4" fontSize="10" fontFamily="monospace" letterSpacing="2">LARP AXIOM · SOL</text>
    </svg>
  )
}
export function GtaArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">
      <rect width="200" height="150" fill="#000" />
      <path d="M10 120 L40 110 L60 116 L80 96 L100 104 L120 70 L140 80 L160 30 L175 52 L190 40" fill="none" stroke="#22c55e" strokeWidth="3" />
      <path d="M10 120 L40 110 L60 116 L80 96 L100 104 L120 70 L140 80 L160 30 L175 52 L190 40 V150 H10Z" fill="#22c55e" opacity=".12" />
      <circle cx="40" cy="40" r="20" fill="url(#gtag)" />
      <defs><linearGradient id="gtag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f472b6" /><stop offset="1" stopColor="#f97316" /></linearGradient></defs>
      <text x="40" y="47" textAnchor="middle" fontSize="18" fontWeight="900" fontFamily="Manrope" fill="#000">VI</text>
      <text x="68" y="36" fill="#fff" fontSize="13" fontWeight="800" fontFamily="Manrope">$GTA6</text>
      <text x="68" y="52" fill="#a1a1aa" fontSize="10" fontFamily="monospace">MC $1.4M</text>
    </svg>
  )
}
export function LimboArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('lb')}
      <rect width="200" height="150" fill="url(#lbg)" />
      <circle cx="100" cy="70" r="46" fill="none" stroke={Y} strokeOpacity=".25" strokeWidth="2" />
      <circle cx="100" cy="70" r="30" fill="none" stroke={Y} strokeOpacity=".45" strokeWidth="2" />
      <circle cx="100" cy="70" r="14" fill="url(#lb)" />
      <text x="100" y="128" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="800" fontFamily="Manrope">100.00x</text>
    </svg>
  )
}
export function TowerArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('tw')}
      <rect width="200" height="150" fill="url(#twg)" />
      {Array.from({ length: 6 }).map((_, r) => Array.from({ length: 3 }).map((_, c) => {
        const lit = r >= 3 && c === [1, 0, 2][r - 3]
        return <rect key={r + '-' + c} x={52 + c * 34} y={14 + r * 21} width="28" height="16" rx="4" fill={lit ? 'url(#tw)' : '#fff'} fillOpacity={lit ? 1 : 0.07} />
      }))}
    </svg>
  )
}
export function WheelArt() {
  const n = 16
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('wh')}
      <rect width="200" height="150" fill="url(#whg)" />
      <g transform="translate(100 80)">
        {Array.from({ length: n }).map((_, i) => {
          const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, r = 56
          const col = i === 0 ? Y : i % 2 ? '#2a2a31' : ['#22c55e', '#3b82f6', '#a855f7'][i % 3]
          return <path key={i} d={`M0 0 L${r * Math.sin(a0)} ${-r * Math.cos(a0)} A${r} ${r} 0 0 1 ${r * Math.sin(a1)} ${-r * Math.cos(a1)}Z`} fill={col} stroke="#0b0b0d" strokeWidth="1.5" />
        })}
        <circle r="34" fill="#121215" />
        <text y="6" textAnchor="middle" fill={Y} fontSize="16" fontWeight="800" fontFamily="Manrope">49.5x</text>
      </g>
      <path d="M92 14 H108 L100 28Z" fill={Y} stroke="#0b0b0d" />
    </svg>
  )
}
export function PitStopArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('ps')}
      <rect width="200" height="150" fill="url(#psg)" />
      <rect x="40" y="38" width="120" height="56" rx="6" fill="none" stroke={Y} strokeOpacity=".5" strokeDasharray="6 5" />
      <path d="M58 60 Q 90 54 120 56 L 150 62 Q 160 66 150 70 L 120 76 Q 90 78 58 72Z" fill="#FF8000" stroke="#0b0b0d" strokeWidth="2" />
      {[[66, 48], [66, 78], [128, 48], [128, 78]].map(([x, y], i) => <rect key={i} x={x} y={y} width="18" height="8" rx="2" fill="#111" />)}
      <rect x="30" y="112" width="140" height="14" rx="7" fill="#fff" fillOpacity=".08" />
      <rect x="94" y="112" width="12" height="14" fill="#fff" fillOpacity=".25" />
      <rect x="97" y="110" width="6" height="18" rx="3" fill="#22c55e" />
      <text x="100" y="26" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800" fontFamily="Manrope">1.82 s</text>
    </svg>
  )
}
export function PenaltyArt() {
  return (
    <svg viewBox="0 0 200 150" className="w-full h-full">{defs('pn')}
      <rect width="200" height="150" fill="url(#png)" />
      <path d="M30 100 V30 H170 V100" fill="none" stroke="#fff" strokeWidth="4" />
      {[76, 123].map((x) => <line key={x} x1={x} x2={x} y1="32" y2="100" stroke="#fff" strokeOpacity=".12" />)}
      <line x1="32" x2="168" y1="65" y2="65" stroke="#fff" strokeOpacity=".12" />
      <g transform="translate(70 62) rotate(-30)"><rect x="-8" y="-10" width="16" height="24" rx="4" fill="url(#pn)" /><circle cy="-16" r="6" fill="#f5d0a9" /></g>
      <circle cx="146" cy="46" r="9" fill="#fff" stroke="#111" strokeWidth="1.5" />
      <path d="M100 130 Q 130 90 146 46" stroke={Y} strokeOpacity=".5" strokeWidth="2" strokeDasharray="4 4" fill="none" />
    </svg>
  )
}
