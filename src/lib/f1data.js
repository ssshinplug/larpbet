// Stylised top-down circuit outlines (normalised 0..1 control points, closed Catmull-Rom).
export const TRACKS = [
  { id: 'monza', name: 'Monza', note: 'Скоростная, длинные прямые', pts: [[0.12, 0.78], [0.55, 0.8], [0.6, 0.76], [0.64, 0.8], [0.86, 0.79], [0.93, 0.7], [0.9, 0.56], [0.8, 0.5], [0.83, 0.38], [0.88, 0.22], [0.8, 0.13], [0.62, 0.16], [0.5, 0.2], [0.46, 0.25], [0.42, 0.2], [0.22, 0.22], [0.1, 0.32], [0.07, 0.55], [0.08, 0.7]] },
  { id: 'monaco', name: 'Monaco', note: 'Узкие улицы и шпильки', pts: [[0.15, 0.7], [0.4, 0.72], [0.46, 0.62], [0.55, 0.6], [0.6, 0.7], [0.75, 0.74], [0.88, 0.66], [0.9, 0.5], [0.8, 0.42], [0.85, 0.3], [0.78, 0.2], [0.66, 0.24], [0.6, 0.15], [0.48, 0.12], [0.44, 0.24], [0.34, 0.3], [0.3, 0.2], [0.18, 0.2], [0.12, 0.32], [0.2, 0.42], [0.1, 0.55]] },
  { id: 'silverstone', name: 'Silverstone', note: 'Быстрые связки поворотов', pts: [[0.2, 0.82], [0.42, 0.86], [0.55, 0.78], [0.72, 0.84], [0.88, 0.74], [0.86, 0.6], [0.74, 0.55], [0.8, 0.42], [0.92, 0.32], [0.84, 0.16], [0.66, 0.18], [0.56, 0.3], [0.44, 0.22], [0.3, 0.12], [0.14, 0.2], [0.18, 0.36], [0.3, 0.44], [0.22, 0.56], [0.1, 0.62], [0.1, 0.76]] },
]
export const TEAMS = [
  { id: 'rbr', name: 'Red Bull', color: '#3671C6' }, { id: 'fer', name: 'Ferrari', color: '#E8002D' },
  { id: 'mer', name: 'Mercedes', color: '#27F4D2' }, { id: 'mcl', name: 'McLaren', color: '#FF8000' },
  { id: 'ast', name: 'Aston Martin', color: '#229971' }, { id: 'alp', name: 'Alpine', color: '#FF87BC' },
  { id: 'wil', name: 'Williams', color: '#64C4FF' }, { id: 'rb', name: 'Racing Bulls', color: '#B5C7F2' },
  { id: 'has', name: 'Haas', color: '#B6BABD' }, { id: 'aud', name: 'Audi', color: '#C0C0C0' },
  { id: 'cad', name: 'Cadillac', color: '#D4AF37' },
]
export const DRIVERS = [
  ['VER', 'rbr', 0.98], ['HAD', 'rbr', 0.84], ['LEC', 'fer', 0.94], ['HAM', 'fer', 0.92], ['RUS', 'mer', 0.93], ['ANT', 'mer', 0.88],
  ['NOR', 'mcl', 0.96], ['PIA', 'mcl', 0.95], ['ALO', 'ast', 0.86], ['STR', 'ast', 0.75], ['GAS', 'alp', 0.82], ['COL', 'alp', 0.75],
  ['ALB', 'wil', 0.83], ['SAI', 'wil', 0.86], ['LAW', 'rb', 0.8], ['LIN', 'rb', 0.76], ['OCO', 'has', 0.79], ['BEA', 'has', 0.8],
  ['HUL', 'aud', 0.79], ['BOR', 'aud', 0.78], ['PER', 'cad', 0.78], ['BOT', 'cad', 0.77],
].map(([tag, team, skill]) => ({ tag, team, skill, color: TEAMS.find((t) => t.id === team).color }))

export const LAPS = 3
const BASE = 12.2
export function gauss(rnd) { return Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd()) }
/** Lap times for each driver: [driver][lap] (seconds). */
export function simulate(rnd) {
  // qualifying decides the grid; each grid slot starts 0.06s later
  const grid = DRIVERS.map((d, i) => [d.skill + gauss(rnd) * 0.04, i]).sort((a, b) => b[0] - a[0]).map((v) => v[1])
  const delay = new Array(DRIVERS.length); grid.forEach((di, slot) => (delay[di] = slot * 0.06))
  const laps = DRIVERS.map((d) => {
    const form = gauss(rnd) * 0.22
    return Array.from({ length: LAPS }, () => BASE * (1 + (1 - d.skill) * 0.06) + form + gauss(rnd) * 0.25)
  })
  return { laps, delay }
}
/** Monte Carlo win probabilities -> odds (with ~7% margin). */
export function computeOdds(n = 4000) {
  const wins = new Array(DRIVERS.length).fill(0)
  for (let s = 0; s < n; s++) {
    const { laps, delay } = simulate(Math.random)
    let best = 0, bt = Infinity
    laps.forEach((l, i) => { const t = delay[i] + l[0] + l[1] + l[2]; if (t < bt) { bt = t; best = i } })
    wins[best]++
  }
  const p = wins.map((w) => (w + 0.5) / (n + 11))
  const odds = (q) => Math.min(500, Math.max(1.15, Math.round((0.93 / q) * 100) / 100))
  const driver = p.map(odds)
  const team = Object.fromEntries(TEAMS.map((t) => [t.id, odds(DRIVERS.reduce((a, d, i) => a + (d.team === t.id ? p[i] : 0), 0))]))
  return { driver, team }
}

/** Build a sampled closed spline with arc-length lookup. */
export function buildTrack(pts, samples = 800) {
  const n = pts.length, out = []
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n]
    const steps = Math.ceil(samples / n)
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)))
    }
  }
  const cum = [0]
  for (let i = 1; i <= out.length; i++) { const a = out[i - 1], b = out[i % out.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])) }
  const L = cum[cum.length - 1]
  const at = (f) => { // f in [0,1)
    const d = (((f % 1) + 1) % 1) * L
    let lo = 0, hi = cum.length - 1
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= d) lo = m; else hi = m }
    const a = out[lo], b = out[(lo + 1) % out.length], u = (d - cum[lo]) / (cum[lo + 1] - cum[lo] || 1)
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, dx: b[0] - a[0], dy: b[1] - a[1] }
  }
  return { pts: out, at }
}
