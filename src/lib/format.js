// Display currency: balances are stored in USD and converted for display.
// Rates (NBK, 14.12.2026): 1 USD = 469.33 KZT, 1 RUB = 5.66 KZT → 1 USD ≈ 82.9 RUB. Edit freely.
export const CURRENCIES = {
  USD: { rate: 1, sym: '$', pre: true, name: 'Доллары' },
  RUB: { rate: 82.9, sym: '₽', pre: false, name: 'Рубли' },
  KZT: { rate: 469.33, sym: '₸', pre: false, name: 'Тенге' },
}
let display = 'USD'
export const setDisplay = (c) => { display = CURRENCIES[c] ? c : 'USD' }
export const getDisplay = () => display
export const curSym = () => CURRENCIES[display].sym
export const toDisp = (usd) => (Number(usd) || 0) * CURRENCIES[display].rate
export const fromDisp = (v) => (Number(v) || 0) / CURRENCIES[display].rate

/** fmt(usdAmount) → in the display currency; fmt(x, 'SOL') → SOL */
export const fmt = (n, cur) => {
  const v0 = Number(n) || 0
  if (cur === 'SOL') return `${v0.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 })} SOL`
  const c = CURRENCIES[display], v = v0 * c.rate
  const s = Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return `${v < 0 ? '-' : ''}${c.pre ? c.sym + s : s + ' ' + c.sym}`
}
/** short label for a value already in display units, e.g. chip buttons */
export const dispLabel = (v) => { const c = CURRENCIES[display]; const s = Number(v).toLocaleString('en-US'); return c.pre ? c.sym + s : s + c.sym }
export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100
export const roundM = (n) => Math.round((Number(n) || 0) * 1e6) / 1e6
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const rand = () => {
  const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 2 ** 32
}
export const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1))
export const pickWeighted = (items, weightKey = 'w') => {
  const total = items.reduce((s, i) => s + i[weightKey], 0)
  let r = rand() * total
  for (const it of items) { if ((r -= it[weightKey]) < 0) return it }
  return items[items.length - 1]
}
/** Demo SOL price in USD, used by the SOL ⇄ USD exchange and the Axiom terminal. */
export const SOL_USD = 190
/** Default stake per display currency: a round number in whatever currency the player sees. */
export const DEFAULT_BET = { USD: 10, RUB: 1000, KZT: 5000 }
export const defaultBet = () => fromDisp(DEFAULT_BET[display] ?? 10)
/** Toast for a stake that placeBet() refused. */
export const betError = (amount) => (Number(amount) > 0
  ? { type: 'loss', title: 'Недостаточно средств', msg: 'Пополнить баланс можно в профиле' }
  : { type: 'loss', title: 'Введите ставку больше нуля' })
/** Russian plural: plural(5, 'кейс', 'кейса', 'кейсов') */
export const plural = (n, one, few, many) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many }
/** Fisher–Yates shuffle (in place) using the crypto RNG. */
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
