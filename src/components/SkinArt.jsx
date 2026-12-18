import { useId } from 'react'

// Original weapon silhouettes (viewBox 0 0 120 48), built from simple parts.
const P = (pts) => ({ t: 'p', pts })
const Rc = (x, y, w, h) => ({ t: 'r', x, y, w, h })
const WEAPONS = {
  ak: [P('4,18 22,16 26,22 24,30 6,34 2,28'), P('24,16 70,15 70,25 26,26'), P('70,16 92,17 92,23 70,24'), Rc(92, 18.5, 24, 2.6), P('70,12.5 96,13 96,15.5 70,15.5'), Rc(109, 14, 2.5, 5), P('46,25 56,25 61,36 57,45 49,43 52,34'), P('35,25 42,25 40,37 33,36')],
  m4: [P('2,17 20,16 22,27 4,30'), Rc(18, 19, 12, 4), P('28,14 66,14 66,26 28,26'), Rc(30, 10.5, 34, 3.5), P('66,15 92,15 92,24 66,24'), Rc(92, 18, 24, 2.6), P('88,9 91,9 92,15 88,15'), P('48,26 56,26 58,41 50,41'), P('34,26 40,26 38,37 32,36')],
  rifle: [P('3,19 24,16 26,27 6,31'), P('24,15 74,14 74,26 26,26'), P('74,16 96,16 96,23 74,23'), Rc(96, 18, 20, 2.6), Rc(36, 10.5, 30, 3.5), P('52,26 60,26 62,38 54,38'), P('38,26 44,26 42,36 36,35')],
  awp: [P('2,16 26,16 28,30 20,35 16,26 6,32'), P('26,17 72,17 72,26 28,26'), P('34,8 64,8 66,13 32,13'), Rc(30, 9, 4, 3.5), Rc(64, 9, 4, 3.5), Rc(41, 13, 3, 4), Rc(55, 13, 3, 4), Rc(72, 19, 40, 3.2), Rc(110, 17.5, 8, 6), P('50,26 58,26 58,34 50,34'), P('30,26 36,26 34,37 28,35')],
  sniper: [P('2,17 24,16 26,30 4,30'), P('24,16 70,16 70,26 26,26'), P('32,9 60,9 62,13 30,13'), Rc(42, 13, 3, 3), Rc(52, 13, 3, 3), Rc(70, 19, 42, 3), P('48,26 56,26 56,36 48,36'), P('30,26 36,26 34,37 28,35')],
  smg: [P('4,16 26,16 26,21 8,24'), P('26,14 80,14 80,26 26,26'), Rc(80, 18, 24, 3.2), Rc(32, 11, 30, 3), P('44,26 52,26 52,43 44,43'), P('58,26 64,26 62,37 56,37')],
  deagle: [P('28,13 98,13 98,22 28,22'), Rc(92, 11, 4, 2), P('34,22 76,22 74,27 38,27'), P('38,26 53,26 49,43 33,41'), P('54,27 64,27 62,33 56,33')],
  pistol: [P('32,15 88,15 88,23 32,23'), P('36,23 50,23 46,41 33,39'), P('50,23 60,23 58,29 52,29')],
  usp: [P('30,15 84,15 84,23 30,23'), Rc(84, 16, 30, 6), P('34,23 48,23 44,41 31,39'), P('48,23 58,23 56,29 50,29')],
  knife: [P('42,20 104,17 117,22 104,27 42,27'), P('6,19 40,19 41,28 6,29'), Rc(38, 15, 4.5, 17)],
  karambit: [{ t: 'd', d: 'M44 27 C 70 30, 96 26, 112 8 C 106 26, 86 40, 44 35 Z' }, P('10,21 46,25 46,35 12,33'), { t: 'c', cx: 8, cy: 27, r: 6 }],
  butterfly: [P('48,20 108,20 117,23 108,27 48,27'), P('6,16 48,18 48,21 6,21'), P('6,26 48,26 48,29 6,31')],
  gloves: [{ t: 'd', d: 'M38 40 L32 24 C31 19 37 18 38 22 L41 30 L42 12 C42 7 48 7 48 12 L49 28 L51 9 C51 4 57 4 57 9 L57 28 L60 12 C60 7 66 8 66 12 L64 30 L70 22 C73 19 78 22 75 26 L64 42 Z' }, Rc(36, 40, 30, 7)],
}
export function weaponKey(skin) {
  const w = skin.name.split(' | ')[0]
  if (skin.type === 'gloves') return 'gloves'
  if (/Karambit|Talon/.test(w)) return 'karambit'
  if (/Butterfly/.test(w)) return 'butterfly'
  if (skin.type === 'knife') return 'knife'
  if (/AK-47|Galil/.test(w)) return 'ak'
  if (/M4A/.test(w)) return 'm4'
  if (/AWP/.test(w)) return 'awp'
  if (/SSG|SCAR/.test(w)) return 'sniper'
  if (/Desert Eagle/.test(w)) return 'deagle'
  if (/USP/.test(w)) return 'usp'
  if (/Glock|P250/.test(w)) return 'pistol'
  if (/MP9|UMP|P90|MAC/.test(w)) return 'smg'
  return 'rifle'
}
const PALETTES = [
  [/Asiimov/, ['#f4f4f5', '#f97316', '#18181b']], [/Redline/, ['#18181b', '#dc2626', '#3f3f46']], [/Gamma/, ['#22c55e', '#06b6d4', '#065f46']],
  [/Doppler/, ['#7c3aed', '#ec4899', '#111827']], [/Fade/, ['#f472b6', '#a855f7', '#facc15']], [/Emerald/, ['#10b981', '#064e3b', '#a7f3d0']],
  [/Lore/, ['#facc15', '#92400e', '#fde68a']], [/Dragon/, ['#d4d4d8', '#16a34a', '#b91c1c']], [/Howl/, ['#f97316', '#7f1d1d', '#fbbf24']],
  [/Neon|Cyber/, ['#e879f9', '#22d3ee', '#1e1b4b']], [/Printstream/, ['#f5f5f5', '#18181b', '#a1a1aa']], [/Vulcan/, ['#e5e7eb', '#2563eb', '#0f172a']],
  [/Serpent/, ['#15803d', '#f59e0b', '#052e16']], [/Medusa/, ['#a3a3a3', '#16a34a', '#e7e5e4']], [/Gungnir/, ['#3b82f6', '#e5e7eb', '#1e3a8a']],
  [/Lotus/, ['#14532d', '#facc15', '#ec4899']], [/Hyper Beast/, ['#22c55e', '#ec4899', '#facc15']], [/Kimono/, ['#dc2626', '#18181b', '#fca5a5']],
  [/Pandora/, ['#a855f7', '#18181b', '#e9d5ff']], [/King Snake/, ['#d6d3d1', '#18181b', '#78716c']], [/Crimson/, ['#991b1b', '#27272a', '#ef4444']],
  [/Marble/, ['#ef4444', '#facc15', '#3b82f6']], [/Night/, ['#27272a', '#52525b', '#18181b']], [/Safari|Sand/, ['#a8a29e', '#78716c', '#d6d3d1']],
  [/Slaughter/, ['#fca5a5', '#e5e7eb', '#dc2626']], [/Emperor/, ['#1d4ed8', '#fbbf24', '#0f172a']], [/Cobalt/, ['#1d4ed8', '#e5e7eb', '#0f172a']],
  [/Vice/, ['#ec4899', '#22d3ee', '#fafafa']], [/Polygon/, ['#18181b', '#f4f4f5', '#71717a']], [/Atheris/, ['#18181b', '#22d3ee', '#a3e635']],
]
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 }
function rng(seed) { let s = seed || 1; return () => ((s = Math.imul(s ^ (s >>> 15), 2246822507) ^ Math.imul(s ^ (s >>> 13), 3266489909)) >>> 0) / 4294967296 }

const Part = ({ p, ...rest }) => p.t === 'r' ? <rect x={p.x} y={p.y} width={p.w} height={p.h} {...rest} />
  : p.t === 'c' ? <circle cx={p.cx} cy={p.cy} r={p.r} {...rest} />
  : p.t === 'd' ? <path d={p.d} {...rest} /> : <polygon points={p.pts} {...rest} />

/** CS-style weapon finish render: silhouette clipped over a patterned finish, tinted by rarity. */
export default function SkinArt({ skin, rarityColor, className = '' }) {
  const id = useId().replace(/:/g, '')
  const parts = WEAPONS[weaponKey(skin)]
  const pal = (PALETTES.find(([re]) => re.test(skin.name)) || [null, [rarityColor, '#3f3f46', '#a1a1aa']])[1]
  const h = hash(skin.name), r = rng(h)
  const kind = /Fade|Doppler|Gamma|Marble/.test(skin.name) ? 'fade' : ['camo', 'stripes', 'geo', 'camo'][h % 4]
  const blobs = Array.from({ length: 14 }, () => [r() * 120, r() * 48, 4 + r() * 10, Math.floor(r() * 3)])
  return (
    <svg viewBox="0 0 120 48" className={className}>
      <defs>
        <clipPath id={`c${id}`}>{parts.map((p, i) => <Part key={i} p={p} />)}</clipPath>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={pal[0]} /><stop offset={kind === 'fade' ? '.5' : '1'} stopColor={kind === 'fade' ? pal[1] : pal[0]} /><stop offset="1" stopColor={kind === 'fade' ? pal[2] : pal[0]} />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset=".45" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" /></linearGradient>
      </defs>
      <g transform="translate(2 3)" opacity=".5">{parts.map((p, i) => <Part key={i} p={p} fill="#000" />)}</g>
      <g clipPath={`url(#c${id})`}>
        <rect width="120" height="48" fill={`url(#g${id})`} />
        {kind === 'camo' && blobs.map(([x, y, s, c], i) => <ellipse key={i} cx={x} cy={y} rx={s} ry={s * 0.6} fill={pal[1 + (c % 2)]} opacity=".85" transform={`rotate(${(x * 7) % 90} ${x} ${y})`} />)}
        {kind === 'stripes' && Array.from({ length: 16 }, (_, i) => <rect key={i} x={i * 9 - 20} y="-10" width="4" height="80" fill={pal[1 + (i % 2)]} transform="rotate(30 60 24)" opacity=".9" />)}
        {kind === 'geo' && blobs.map(([x, y, s, c], i) => <polygon key={i} points={`${x},${y - s} ${x + s},${y + s * 0.6} ${x - s},${y + s * 0.6}`} fill={pal[1 + (c % 2)]} opacity=".9" />)}
        <rect width="120" height="48" fill={`url(#s${id})`} />
      </g>
      {parts.map((p, i) => <Part key={i} p={p} fill="none" stroke="#0b0b0d" strokeWidth=".9" strokeLinejoin="round" />)}
    </svg>
  )
}
