import { useEffect, useState } from 'react'
import Landing from './components/Landing'
import Shell from './components/Shell'

const readHash = () => location.hash.replace('#', '')

export default function App() {
  const [route, setRoute] = useState(readHash() || 'lobby')
  const [view, setView] = useState(readHash() ? 'casino' : 'landing')
  const [wipe, setWipe] = useState(false)

  useEffect(() => {
    const on = () => { const h = readHash(); if (h) { setRoute(h); setView('casino') } }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])

  const go = (r) => { setRoute(r); try { history.replaceState(null, '', '#' + r) } catch { location.hash = r } }

  const enter = () => {
    setWipe(true)
    setTimeout(() => { setView('casino'); go('lobby') }, 520)
    setTimeout(() => setWipe(false), 1150)
  }
  const exit = () => {
    try { history.replaceState(null, '', location.pathname + location.search) } catch {}
    setView('landing')
  }

  return (
    <>
      {view === 'landing' ? <Landing onStart={enter} leaving={wipe} /> : <Shell route={route} go={go} onExit={exit} />}
      {wipe && <div className="fixed inset-0 z-[200] bg-volt wipe-enter pointer-events-none" />}
    </>
  )
}
