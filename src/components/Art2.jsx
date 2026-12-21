// Lobby card illustrations for the newer games (original inline SVG).
const Y = '#FACC15'
const Bg = ({ id, c = Y }) => (
  <>
    <defs><radialGradient id={id} cx=".5" cy=".55" r=".6"><stop offset="0" stopColor={c} stopOpacity=".32" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient></defs>
    <rect width="200" height="150" fill={`url(#${id})`} />
  </>
)
const S = ({ children }) => <svg viewBox="0 0 200 150" className="w-full h-full">{children}</svg>

export const CoinflipArt = () => (
  <S><Bg id="a-cf" />
    <ellipse cx="82" cy="72" rx="34" ry="34" fill="#eab308" stroke="#a16207" strokeWidth="4" /><text x="82" y="84" textAnchor="middle" fontSize="32" fontWeight="900" fill="#0b0b0d" fontFamily="Manrope">L</text>
    <ellipse cx="128" cy="64" rx="12" ry="32" fill="#a1a1aa" stroke="#52525b" strokeWidth="4" />
  </S>
)
export const KenoArt = () => (
  <S><Bg id="a-kn" />
    {Array.from({ length: 24 }).map((_, i) => { const hit = [3, 8, 13, 17, 20].includes(i); return <rect key={i} x={28 + (i % 6) * 25} y={18 + Math.floor(i / 6) * 25} width="20" height="20" rx="5" fill={hit ? Y : '#fff'} fillOpacity={hit ? 1 : 0.07} /> })}
  </S>
)
export const DragonTigerArt = () => (
  <S><Bg id="a-dt" c="#ef4444" />
    {[[56, -8, '#ef4444', 'K'], [144, 8, '#f59e0b', '7']].map(([x, r, c, t]) => (
      <g key={x} transform={`translate(${x} 72) rotate(${r})`}><rect x="-26" y="-38" width="52" height="76" rx="6" fill="#f4f4f5" stroke={c} strokeWidth="3" /><text y="12" textAnchor="middle" fontSize="30" fontWeight="900" fill={c} fontFamily="Manrope">{t}</text></g>
    ))}
    <text x="100" y="80" textAnchor="middle" fontSize="16" fontWeight="900" fill="#fff" fontFamily="Manrope">VS</text>
  </S>
)
export const ScratchArt = () => (
  <S><Bg id="a-sc" />
    <rect x="44" y="22" width="112" height="100" rx="10" fill={Y} />
    <rect x="54" y="34" width="92" height="78" rx="6" fill="#0b0b0d" />
    <path d="M54 34 H146 V80 Q120 70 100 90 Q80 110 54 96Z" fill="#9ca3af" />
    <text x="78" y="106" fontSize="16" fill={Y}>★</text><text x="108" y="106" fontSize="16" fill={Y}>★</text>
  </S>
)
export const ChickenArt = () => (
  <S><Bg id="a-ch" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={30 + i * 36} y="14" width="34" height="122" fill="#1c1c21" />)}
    {[0, 1, 2].map((i) => <line key={i} x1={64 + i * 36} x2={64 + i * 36} y1="14" y2="136" stroke="#52525b" strokeWidth="2" strokeDasharray="8 6" />)}
    {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={47 + i * 36} cy="75" r="13" fill={i < 2 ? Y : '#0b0b0d'} fillOpacity={i < 2 ? 0.25 : 0.8} stroke={i < 2 ? Y : '#52525b'} strokeWidth="2" /><text x={47 + i * 36} y="79" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" fontFamily="Manrope">{['1.1', '1.3', '1.5', '1.8'][i]}x</text></g>)}
    <rect x="106" y="22" width="14" height="26" rx="3" fill="#ef4444" />
  </S>
)
export const PumpArt = () => (
  <S><Bg id="a-pu" c="#f97316" />
    <path d="M100 16 C 136 16 150 46 150 70 C 150 98 124 114 104 118 L96 118 C 76 114 50 98 50 70 C 50 46 64 16 100 16Z" fill="#f97316" />
    <ellipse cx="80" cy="44" rx="8" ry="14" fill="#fff" opacity=".35" transform="rotate(25 80 44)" />
    <path d="M100 118 C 94 128 106 134 100 144" stroke="#a1a1aa" strokeWidth="2" fill="none" />
    <text x="100" y="76" textAnchor="middle" fontSize="20" fontWeight="900" fill="#0b0b0d" fontFamily="Manrope">3.4x</text>
  </S>
)
export const HiLoArt = () => (
  <S><Bg id="a-hl" />
    <rect x="74" y="28" width="52" height="76" rx="6" fill="#f4f4f5" stroke={Y} strokeWidth="3" /><text x="100" y="78" textAnchor="middle" fontSize="30" fontWeight="900" fill="#dc2626" fontFamily="Manrope">8</text>
    <path d="M150 56 l12 -16 l12 16Z" fill={Y} /><path d="M26 76 l12 16 l12 -16Z" fill="#fff" opacity=".5" />
  </S>
)
export const CupsArt = () => (
  <S><Bg id="a-cu" c="#22c55e" />
    {[40, 100, 160].map((x, i) => <g key={x} transform={`translate(${x} ${i === 1 ? 44 : 64})`}><path d="M-22 50 L-14 -6 Q0 -12 14 -6 L22 50Z" fill="#dc2626" stroke="#450a0a" strokeWidth="2" /><rect x="-22" y="38" width="44" height="6" fill={Y} /></g>)}
    <circle cx="100" cy="122" r="9" fill={Y} />
  </S>
)
export const JackpotArt = () => {
  const parts = [[0.42, Y], [0.22, '#3b82f6'], [0.18, '#22c55e'], [0.18, '#a855f7']]
  let a = 0
  return (
    <S><Bg id="a-jp" />
      <g transform="translate(100 76)">
        {parts.map(([p, c], i) => { const a0 = a, a1 = (a += p * Math.PI * 2); const big = a1 - a0 > Math.PI ? 1 : 0; return <path key={i} d={`M${50 * Math.sin(a0)} ${-50 * Math.cos(a0)} A50 50 0 ${big} 1 ${50 * Math.sin(a1)} ${-50 * Math.cos(a1)} L${32 * Math.sin(a1)} ${-32 * Math.cos(a1)} A32 32 0 ${big} 0 ${32 * Math.sin(a0)} ${-32 * Math.cos(a0)}Z`} fill={c} stroke="#0b0b0d" strokeWidth="2" /> })}
        <text y="6" textAnchor="middle" fontSize="14" fontWeight="900" fill="#fff" fontFamily="Manrope">42%</text>
      </g>
      <path d="M92 14 H108 L100 28Z" fill="#fff" />
    </S>
  )
}
export const AviaArt = () => (
  <S>
    <defs><linearGradient id="a-av" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d4ed8" /><stop offset=".75" stopColor="#fbbf24" /></linearGradient></defs>
    <rect width="200" height="112" fill="url(#a-av)" /><rect y="112" width="200" height="38" fill="#0e7490" />
    <path d="M128 112 L196 112 L190 124 L134 124Z" fill="#374151" /><rect x="170" y="98" width="10" height="14" fill="#6b7280" />
    <circle cx="70" cy="52" r="10" fill="#22c55e" stroke="#fff" strokeWidth="2" /><text x="70" y="56" textAnchor="middle" fontSize="9" fontWeight="900" fill="#fff" fontFamily="Manrope">+5</text>
    <g transform="translate(104 60) rotate(10)"><path d="M22 0 Q18 -5 4 -5 L-20 -4 L-22 0 L-20 3 L4 4 Q18 4 22 0Z" fill={Y} /><path d="M2 0 L-8 13 L-13 13 L-7 0Z" fill="#ca8a04" /><path d="M-16 -3 L-22 -12 L-25 -12 L-22 -1Z" fill="#ca8a04" /></g>
    <path d="M40 80 Q70 70 84 62" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
  </S>
)
export const EnchantArt = () => (
  <S><Bg id="a-en" c="#a855f7" />
    <rect x="60" y="92" width="80" height="40" fill="#1e1b2e" /><rect x="56" y="84" width="88" height="10" fill="#b91c1c" />
    <path d="M70 70 L100 62 L100 76 L70 82Z" fill="#fef3c7" /><path d="M130 70 L100 62 L100 76 L130 82Z" fill="#fde68a" />
    <g transform="translate(100 34) rotate(45)" style={{ filter: 'drop-shadow(0 0 6px #a855f7)' }}><rect x="-3" y="-26" width="6" height="34" fill="#7dd3fc" /><rect x="-10" y="8" width="20" height="4" fill="#a16207" /><rect x="-2" y="12" width="4" height="10" fill="#78350f" /></g>
    {['ᔑ', 'ᓵ', '⍑', 'ꖌ'].map((g, i) => <text key={i} x={30 + i * 46} y={30 + (i % 2) * 20} fontSize="14" fill="#c4b5fd">{g}</text>)}
  </S>
)
export const ContractArt = () => (
  <S><Bg id="a-co" c="#8847FF" />
    {['#4B69FF', '#8847FF', '#D32CE6', '#4B69FF', '#8847FF'].map((c, i) => <rect key={i} x={22 + i * 20} y={30 + i * 6} width="44" height="30" rx="4" fill="#18181c" stroke={c} strokeWidth="2" />)}
    <path d="M124 75 h20 l-6 -6 M144 75 l-6 6" stroke={Y} strokeWidth="3" fill="none" />
    <rect x="150" y="54" width="40" height="44" rx="6" fill="#18181c" stroke="#EB4B4B" strokeWidth="3" />
    <text x="170" y="82" textAnchor="middle" fontSize="16" fontWeight="900" fill="#EB4B4B" fontFamily="Manrope">?</text>
  </S>
)
export const DefuseArt = () => (
  <S><Bg id="a-df" c="#ef4444" />
    <rect x="46" y="30" width="108" height="90" rx="8" fill="#57534e" stroke="#292524" strokeWidth="3" />
    <rect x="72" y="38" width="56" height="18" rx="3" fill="#0b0b0d" /><text x="100" y="52" textAnchor="middle" fontSize="12" fontFamily="monospace" fill="#22c55e">00:13</text>
    {['#ef4444', '#3b82f6', '#22c55e', Y].map((c, i) => <path key={i} d={`M40 ${68 + i * 12} C 80 ${60 + i * 12}, 120 ${76 + i * 12}, 160 ${68 + i * 12}`} stroke={c} strokeWidth="4" fill="none" strokeDasharray={i === 1 ? '50 14 200' : undefined} />)}
  </S>
)
