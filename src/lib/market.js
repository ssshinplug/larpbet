// Price feed shared by the trading terminals.
// Direction is a fair coin at every step: no trend, no mean reversion, no scripted pumps, so past candles say
// nothing about the next one. Realism comes from volatility only: it clusters, bursts and has fat tails.

const SUB = 4 // price moves inside one tick, so candles get natural wicks

// same crypto randomness as format.js, drawn in blocks: the history needs a few hundred thousand numbers
const pool = new Uint32Array(8192)
let left = 0
const rand = () => { if (!left) { crypto.getRandomValues(pool); left = pool.length } return pool[--left] / 2 ** 32 }

export const gauss = () => Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())

/**
 * lo / hi     hard price bounds (the walk is reflected at them)
 * start       price at "now"; the generated history leads exactly to it
 * sigma       typical log-move per tick
 * history     candles to pre-generate, keep = max candles held
 * saved       result of snapshot(): continue that chart instead of generating a new one
 */
export function makeMarket({ lo, hi, start, sigma, history, perCandle, keep = 3000, saved }) {
  const LO = Math.log(lo), HI = Math.log(hi)
  const clampX = (x) => Math.min(HI, Math.max(LO, x))
  const reflect = (x) => clampX(x > HI ? 2 * HI - x : x < LO ? 2 * LO - x : x)
  const f = { m: 0, last: 0, candles: [], cur: null, n: 0, ci: 0, ath: 0 }
  let logVol = 0, burst = 0
  const tickVol = () => {
    logVol += -0.01 * logVol + 0.07 * gauss()
    if (burst) { if (rand() < 0.03) burst = 0 } else if (rand() < 0.003) burst = 2.5 + rand() * 2.5
    return (sigma * Math.exp(logVol) * (burst || 1)) / Math.sqrt(SUB)
  }
  const move = (x, vol) => reflect(x + gauss() * vol * (rand() < 0.004 ? 6 : 1))

  /** Put a price on the chart. A new candle always opens at the previous close, so candles never tear apart. */
  const put = (price, volume = 0) => {
    const o = f.cur ? f.cur.c : f.candles.length ? f.candles[f.candles.length - 1].c : price
    if (!f.cur) f.cur = { o, h: o, l: o, c: o, v: 0, i: f.ci }
    const k = f.cur
    k.c = f.m = price; k.h = Math.max(k.h, price); k.l = Math.min(k.l, price); k.v += volume
    f.ath = Math.max(f.ath, price)
  }
  const volumeOf = (from, to) => Math.exp(gauss() * 0.8) * (0.4 + Math.abs(Math.log(to / from)) / sigma)
  const tick = (prices) => {
    const from = f.m || prices[0]
    prices.forEach((p) => put(p))
    f.cur.v += volumeOf(from, f.m)
    f.last = Math.log(f.m / from)
    if (++f.n % perCandle === 0) { f.candles.push(f.cur); if (f.candles.length > keep) f.candles.shift(); f.cur = null; f.ci++ }
  }

  f.step = () => {
    const vol = tickVol(), out = []
    let x = Math.log(f.m)
    for (let i = 0; i < SUB; i++) out.push(Math.exp((x = move(x, vol))))
    tick(out)
  }
  /** Shift the price by an outside order (log units). */
  f.push = (dx) => put(Math.exp(clampX(Math.log(f.m) + dx)))

  const r2 = (v) => Math.round(v * 100) / 100
  // opens are not stored: every candle opens at the previous close
  f.snapshot = () => ({ o: r2(f.candles[0].o), k: f.candles.map((k) => [r2(k.c), r2(k.h), r2(k.l), r2(k.v)]), cur: f.cur, m: f.m, n: f.n, ci: f.ci, ath: f.ath })
  if (saved?.k?.length && saved.m >= lo && saved.m <= hi) {
    let o = saved.o
    f.candles = saved.k.map(([c, h, l, v], i) => { const k = { o, c, h, l, v, i: saved.ci - saved.k.length + i }; o = c; return k })
    Object.assign(f, { cur: saved.cur, m: saved.m, n: saved.n, ci: saved.ci, ath: saved.ath })
    return f
  }

  // The walk is symmetric in time: walk away from the start price, then play it backwards.
  let x = clampX(Math.log(start))
  const path = []
  for (let i = 0; i < history * perCandle; i++) { const vol = tickVol(); for (let j = 0; j < SUB; j++) { path.push(Math.exp(x)); x = move(x, vol) } }
  path.reverse()
  for (let i = 0; i < path.length; i += SUB) tick(path.slice(i, i + SUB))
  return f
}
