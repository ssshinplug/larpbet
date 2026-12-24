import { createContext, useContext, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

const mq = matchMedia('(max-width: 639px)') // same breakpoint as Tailwind's `max-sm`
const subscribe = (f) => { mq.addEventListener('change', f); return () => mq.removeEventListener('change', f) }
export const usePhone = () => useSyncExternalStore(subscribe, () => mq.matches)

/** DOM nodes of the bar above the bottom navigation, provided by Shell: { bet, action } */
export const DockCtx = createContext({})

/** On phones moves its children (stake input or main button) into the bar that is always on screen; elsewhere renders them in place. */
export default function Dock({ slot = 'action', children }) {
  const node = useContext(DockCtx)[slot]
  const phone = usePhone()
  if (!phone) return children
  return node ? createPortal(children, node) : null
}
