export const PRESETS = [
  ['#FACC15', '#0B0B0D'], ['#0B0B0D', '#FACC15'], ['#22C55E', '#052e16'], ['#3B82F6', '#0b1a33'],
  ['#EF4444', '#2a0a0a'], ['#A855F7', '#1d0b2e'], ['#F97316', '#2a1405'], ['#E4E4E7', '#18181B'],
]
const SHAPES = [
  (c) => <path d="M16 6l10 10-10 10L6 16z" fill={c} />,
  (c) => <circle cx="16" cy="16" r="9" fill="none" stroke={c} strokeWidth="4" />,
  (c) => <path d="M7 24L16 7l9 17z" fill={c} />,
  (c) => <path d="M8 8h16v16H8z" fill={c} transform="rotate(12 16 16)" />,
  (c) => <path d="M16 5l3 8h8l-6.5 5 2.5 8-7-5-7 5 2.5-8L5 13h8z" fill={c} />,
  (c) => <g fill={c}><circle cx="11" cy="11" r="4" /><circle cx="21" cy="11" r="4" /><circle cx="11" cy="21" r="4" /><circle cx="21" cy="21" r="4" /></g>,
  (c) => <path d="M6 18c4-8 16-8 20 0-4 6-16 6-20 0z" fill={c} />,
  (c) => <path d="M16 5v22M5 16h22" stroke={c} strokeWidth="5" />,
]
export function PresetAvatar({ i }) {
  const [bg, fg] = PRESETS[i % PRESETS.length]
  return <svg viewBox="0 0 32 32" className="h-full w-full"><rect width="32" height="32" fill={bg} />{SHAPES[i % SHAPES.length](fg)}</svg>
}
export default function Avatar({ src, size = 36, className = '' }) {
  const isPreset = !src || src.startsWith('preset:')
  return (
    <div className={`overflow-hidden rounded-full shrink-0 ring-1 ring-ink-line ${className}`} style={{ width: size, height: size }}>
      {isPreset ? <PresetAvatar i={Number((src || 'preset:0').split(':')[1]) || 0} /> : <img src={src} alt="" className="h-full w-full object-cover" />}
    </div>
  )
}
