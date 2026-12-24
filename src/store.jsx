import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { DEFAULT_PROFILE, STORAGE_KEY } from './config'
import { roundM as round2, fmt, setDisplay } from './lib/format'
import { applyTheme } from './lib/themes'

const StoreCtx = createContext(null)
const ToastCtx = createContext(null)

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return { ...DEFAULT_PROFILE, ...JSON.parse(raw) }
  } catch {}
  return { ...DEFAULT_PROFILE }
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const ref = useRef(state)
  ref.current = state
  setDisplay(state.cur)
  const themeSet = useRef(null)
  if (themeSet.current !== state.theme) { applyTheme(state.theme); themeSet.current = state.theme }

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch {}
  }, [state])

  const patch = useCallback((p) => setState((s) => {
    const next = { ...s, ...(typeof p === 'function' ? p(s) : p) }
    ref.current = next
    return next
  }), [])

  /** Deduct a stake. Returns false if balance is too low. currency: 'usd' | 'sol' */
  const placeBet = useCallback((amount, currency = 'usd') => {
    const a = round2(amount)
    if (!(a > 0) || ref.current[currency] < a - 1e-9) return false
    patch((s) => ({ [currency]: round2(s[currency] - a) }))
    return true
  }, [patch])

  const credit = useCallback((amount, currency = 'usd') => {
    const a = round2(amount)
    if (a > 0) patch((s) => ({ [currency]: round2(s[currency] + a) }))
  }, [patch])

  /** Log a finished round: { game, bet, mult, payout } */
  const record = useCallback((entry) => {
    patch((s) => ({ history: [{ ...entry, profit: round2(entry.payout - entry.bet), t: Date.now() }, ...s.history].slice(0, 60) }))
  }, [patch])

  /** CS inventory */
  const addItems = useCallback((items) => patch((s) => ({ inventory: [...items, ...s.inventory] })), [patch])
  const removeItems = useCallback((uids) => patch((s) => ({ inventory: s.inventory.filter((i) => !uids.includes(i.uid)) })), [patch])
  const sellItems = useCallback((uids) => {
    const items = ref.current.inventory.filter((i) => uids.includes(i.uid))
    const sum = round2(items.reduce((a, i) => a + i.price, 0))
    patch((s) => ({ inventory: s.inventory.filter((i) => !uids.includes(i.uid)), usd: round2(s.usd + sum) }))
    return sum
  }, [patch])

  const reset = useCallback(() => { try { localStorage.removeItem('larpbet.gta6'); localStorage.removeItem('larpbet.gta6.chart') } catch {} patch({ ...DEFAULT_PROFILE }) }, [patch])

  const api = useMemo(() => ({ ...state, patch, placeBet, credit, record, reset, addItems, removeItems, sellItems, get: () => ref.current }),
    [state, patch, placeBet, credit, record, reset, addItems, removeItems, sellItems])
  return <StoreCtx.Provider value={api}>{children}</StoreCtx.Provider>
}
export const useStore = () => useContext(StoreCtx)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const push = useCallback((t) => {
    const id = Math.random().toString(36).slice(2)
    setItems((x) => [...x.slice(-3), { id, ...t }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), t.ms || 2800)
  }, [])
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 max-sm:bottom-auto max-sm:top-[60px] max-sm:right-3 max-sm:left-3 max-sm:pointer-events-none z-[100] flex flex-col gap-2 sm:w-[340px]">
        {items.map((t) => (
          <div key={t.id} className={`fade-up card px-4 py-3 max-sm:px-3 max-sm:py-2 max-sm:[&:not(:last-child)]:hidden flex gap-3 items-start shadow-2xl ${t.type === 'win' ? 'border-volt/70' : t.type === 'loss' ? 'border-loss/50' : ''}`}>
            <div className={`mt-1 h-2.5 w-2.5 rounded-full shrink-0 ${t.type === 'win' ? 'bg-volt' : t.type === 'loss' ? 'bg-loss' : 'bg-zinc-400'}`} />
            <div className="min-w-0">
              <div className="font-bold text-sm">{t.title}</div>
              {t.msg && <div className="text-xs text-ink-mute mt-0.5">{t.msg}</div>}
            </div>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}
export const useToast = () => useContext(ToastCtx)

/** Helper used by every game: settle a round, credit payout, log, toast. */
export function useSettle() {
  const { credit, record } = useStore()
  const toast = useToast()
  return useCallback(({ game, bet, mult, currency = 'usd', silent = false }) => {
    const payout = Math.round(bet * mult * 1e6) / 1e6
    if (payout > 0) credit(payout, currency)
    record({ game, bet, mult: round2(mult), payout, currency })
    if (!silent) {
      const cash = (v) => (currency === 'sol' ? fmt(v, 'SOL') : fmt(v))
      if (payout > bet) toast({ type: 'win', title: `+${cash(payout - bet)} · ${mult.toFixed(2)}x`, msg: `${game}: выигрыш ${cash(payout)}` })
      else if (payout > 0) toast({ type: 'info', title: `Возврат ${cash(payout)}`, msg: `${game}: ${mult.toFixed(2)}x` })
      else toast({ type: 'loss', title: `−${cash(bet)}`, msg: `${game}: ставка проиграна` })
    }
    return payout
  }, [credit, record, toast])
}
