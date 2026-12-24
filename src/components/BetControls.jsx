import Dock from './Dock'
import { useStore } from '../store'
import { fmt, toDisp, fromDisp, curSym } from '../lib/format'

/** Shared stake input (in the bottom bar on phones, where `phoneHidden` frees its row). `value` is in USD (or SOL); the field shows the display currency. */
export default function BetControls({ value, onChange, disabled, currency = 'usd', label = 'Ставка', phoneHidden = false }) {
  const store = useStore()
  const bal = store[currency]
  const sol = currency === 'sol'
  const shown = value === '' ? '' : sol ? value : Math.round(toDisp(value) * 100) / 100
  const set = (v) => onChange(Math.max(0, Number(v) || 0))
  return (
    <Dock slot="bet">
    <div className={phoneHidden ? 'max-sm:hidden' : ''}>
      <div className="max-sm:hidden flex justify-between mb-1.5">
        <span className="label">{label}</span>
        <span className="label">Баланс: <span className="text-zinc-300">{sol ? fmt(bal, 'SOL') : fmt(bal)}</span></span>
      </div>
      <div className="flex gap-1.5">
        <div className="relative flex-1 min-w-0">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-volt font-bold">{sol ? '◎' : curSym()}</span>
          <input type="number" inputMode="decimal" aria-label={label} min="0" step="0.01" disabled={disabled} value={shown}
            onChange={(e) => onChange(e.target.value === '' ? '' : sol ? Number(e.target.value) : fromDisp(e.target.value))}
            onBlur={() => set(Number(value) || 0)}
            className="field pl-8 font-bold" />
        </div>
        {[['½', () => set((Number(value) || 0) / 2)], ['2x', () => set(Math.min(bal, (Number(value) || 0) * 2))], ['MAX', () => set(bal)]].map(([t, f]) => (
          <button key={t} type="button" disabled={disabled} onClick={f} className="btn-ghost px-3 max-sm:min-w-[44px] text-sm">{t}</button>
        ))}
      </div>
    </div>
    </Dock>
  )
}
