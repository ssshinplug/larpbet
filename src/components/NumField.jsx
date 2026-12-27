import { useState } from 'react'

/** Number input for a derived value: while it is being edited it shows what was typed, not the recalculated value. */
export default function NumField({ value, onValue, className = 'field font-bold', ...rest }) {
  const [draft, setDraft] = useState(null)
  return (
    <input type="number" inputMode="decimal" className={className} {...rest} value={draft ?? value}
      onChange={(e) => { setDraft(e.target.value); if (e.target.value !== '') onValue(Number(e.target.value)) }}
      onBlur={() => setDraft(null)} />
  )
}
