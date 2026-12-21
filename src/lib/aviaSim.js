// Deterministic Avia Masters flight. The same step() drives the live canvas and the RTP tuning,
// so a flight is fully decided by its seed.
export const AV = {
  L: 3000,        // distance to the carrier deck
  VX: 150,        // horizontal speed, units/s at 1x
  G: 45,          // gravity
  VMIN: -65,      // max sink rate
  CEIL: 420,
  KICK: 92,       // upward impulse from a bonus
  DROP: -60,      // vy after a rocket hit
  HIT_X: 24, HIT_Y: 30,
  AHEAD: 520,
  SPREAD: 220,   // vertical scatter of spawned objects around the predicted path     // objects spawn this far ahead of the plane
  CLEAR: 320,     // no objects in the last stretch before the carrier
}
export const TYPES = [
  { id: '+1', w: 50, add: 1 }, { id: '+2', w: 10, add: 2 }, { id: '+5', w: 2, add: 5 }, { id: '+10', w: 0.5, add: 10 },
  { id: '×2', w: 2, mul: 2 }, { id: '×5', w: 0.3, mul: 5 },
  { id: 'rocket', w: 40, rocket: true },
]
const TW = TYPES.reduce((a, t) => a + t.w, 0)

export function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function createFlight(seed) {
  return { rng: mulberry32(seed), x: 0, y: 210, vy: 30, mult: 1, objs: [], next: 260, done: null, events: [], t: 0, hits: 0 }
}

/** Advance the flight by dt seconds. Pushes {type, x, y} into s.events for hits. */
export function step(s, dt) {
  if (s.done) return s
  const r = s.rng
  // spawn ahead
  while (s.next < Math.min(s.x + AV.AHEAD, AV.L - AV.CLEAR)) {
    let k = r() * TW, type = TYPES[TYPES.length - 1]
    for (const t of TYPES) { if ((k -= t.w) < 0) { type = t; break } }
    // aim roughly at where the plane will be when it gets there
    const tt = (s.next - s.x) / AV.VX
    const pred = s.y + Math.max(AV.VMIN * tt, s.vy * tt - (AV.G / 2) * tt * tt)
    const y = Math.max(28, Math.min(AV.CEIL - 30, pred + (r() - 0.5) * AV.SPREAD))
    s.objs.push({ x: s.next, y, type: type.id, phase: r() * 6.28, hit: false })
    s.next += 70 + r() * 95
  }
  s.t += dt
  s.x += AV.VX * dt
  s.vy = Math.max(AV.VMIN, s.vy - AV.G * dt)
  s.y += s.vy * dt
  if (s.y > AV.CEIL) { s.y = AV.CEIL; s.vy = Math.min(0, s.vy) }
  for (const o of s.objs) {
    if (o.hit || Math.abs(o.x - s.x) > AV.HIT_X || Math.abs(o.y - s.y) > AV.HIT_Y) continue
    o.hit = true; s.hits++
    const t = TYPES.find((q) => q.id === o.type)
    if (t.rocket) { s.mult = Math.max(0.1, Math.round((s.mult / 2) * 100) / 100); s.vy = AV.DROP }
    else { s.mult = Math.round((t.mul ? s.mult * t.mul : s.mult + t.add) * 100) / 100; s.vy = Math.max(s.vy, 0) + AV.KICK * 0.6 + 0.4 * AV.KICK }
    s.events.push({ type: o.type, x: o.x, y: o.y })
  }
  s.objs = s.objs.filter((o) => o.x > s.x - 900)
  if (s.y <= 0) { s.y = 0; s.done = 'water' }
  else if (s.x >= AV.L) { s.x = AV.L; s.done = 'deck' }
  return s
}

export function simulate(seed, dt = 1 / 60) {
  const s = createFlight(seed)
  while (!s.done) step(s, dt)
  return { done: s.done, mult: s.done === 'deck' ? s.mult : 0, hits: s.hits }
}

/** Share of flights that reach the deck. Landed flights average ~5.6x (measured over 40k
 *  seeds), so 0.173 · 5.6 ≈ 97% return. */
export const P_LAND = 0.173
/** Pick a seed whose natural outcome matches a pre-rolled land/no-land result. */
export function pickSeed(rnd) {
  const wantLand = rnd() < P_LAND
  for (let i = 0; i < 400; i++) {
    const seed = Math.floor(rnd() * 2 ** 31)
    if ((simulate(seed).done === 'deck') === wantLand) return seed
  }
  return Math.floor(rnd() * 2 ** 31)
}
