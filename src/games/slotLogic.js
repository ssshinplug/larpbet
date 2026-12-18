// Pays are in line-bet units (line bet = total bet / 10). Simulated RTP ≈ 97%.
// Pure logic for the Block Fortune slot (5 reels × 3 rows, 10 lines). No DOM.
export const SYMBOLS = [
  { id: 'dirt', name: 'Блок травы', w: 26, pay: [0, 0, 0, 6, 18, 45] },
  { id: 'cobble', name: 'Булыжник', w: 23, pay: [0, 0, 0, 9, 24, 70] },
  { id: 'iron', name: 'Железо', w: 18, pay: [0, 0, 0, 14, 45, 140] },
  { id: 'gold', name: 'Золото', w: 13, pay: [0, 0, 0, 24, 70, 300] },
  { id: 'diamond', name: 'Алмаз', w: 8, pay: [0, 0, 0, 45, 180, 700] },
  { id: 'emerald', name: 'Изумруд', w: 6, pay: [0, 0, 0, 70, 300, 1400] },
  { id: 'netherite', name: 'Незерит', w: 4, pay: [0, 0, 0, 120, 600, 3000] },
  { id: 'apple', name: 'Зачарованное яблоко', w: 2.2, pay: [0, 0, 0, 300, 1800, 10000] },
  { id: 'totem', name: 'Тотем (wild)', w: 2.4, pay: [0, 0, 0, 180, 900, 5000], wild: true },
]
export const LINES = [
  [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
  [0, 0, 1, 2, 2], [2, 2, 1, 0, 0], [1, 0, 0, 0, 1], [1, 2, 2, 2, 1], [0, 1, 1, 1, 0],
]
const byId = Object.fromEntries(SYMBOLS.map((s) => [s.id, s]))
const TOTAL_W = SYMBOLS.reduce((a, s) => a + s.w, 0)
export const randomSymbol = (rnd = Math.random) => {
  let r = rnd() * TOTAL_W
  for (const s of SYMBOLS) if ((r -= s.w) < 0) return s.id
  return 'dirt'
}
/** grid[reel][row] */
export const spinGrid = (rnd) => Array.from({ length: 5 }, () => Array.from({ length: 3 }, () => randomSymbol(rnd)))

/** Returns { total (in line-bet units), wins: [{ line, sym, count, pay, cells }] } */
export function evaluate(grid) {
  const wins = []
  LINES.forEach((ln, li) => {
    const syms = ln.map((row, reel) => grid[reel][row])
    let wildRun = 0; while (wildRun < 5 && byId[syms[wildRun]].wild) wildRun++
    const base = syms.find((s) => !byId[s].wild)
    let run = 0
    if (base) while (run < 5 && (syms[run] === base || byId[syms[run]].wild)) run++
    const payBase = base ? byId[base].pay[run] : 0
    const payWild = byId.totem.pay[wildRun]
    const best = payWild > payBase ? { sym: 'totem', count: wildRun, pay: payWild } : { sym: base, count: run, pay: payBase }
    if (best.pay > 0) wins.push({ line: li, ...best, cells: ln.slice(0, best.count).map((row, reel) => `${reel}-${row}`) })
  })
  return { total: wins.reduce((a, w) => a + w.pay, 0), wins }
}
export const symbolName = (id) => byId[id]?.name
