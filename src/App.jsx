import { Component, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Landing from './components/Landing'
import Shell from './components/Shell'
import { findGame } from './games/registry'
import { useStore } from './store'
import { BRAND } from './config'

const readHash = () => location.hash.replace('#', '')
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** clip-path that leaves only the (first visible) logo mark uncovered */
function logoClip() {
  const r = [...document.querySelectorAll('[data-logo]')].map((e) => e.getBoundingClientRect()).find((b) => b.width && b.right > 0)
  if (!r) return 'inset(50%)'
  return `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round ${r.width * 0.28}px)`
}
const FULL = 'inset(0px 0px 0px 0px round 0px)'

class Guard extends Component {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <div className="app-h grid place-items-center p-6 text-center">
        <div>
          <h1 className="font-display text-xl font-extrabold">Страница сломалась</h1>
          <p className="text-ink-mute mt-2">Баланс и инвентарь сохранены. Перезагрузите сайт, чтобы продолжить.</p>
          <button onClick={() => location.reload()} className="btn-volt px-5 py-3 mt-5">Перезагрузить</button>
        </div>
      </div>
    )
  }
}

export default function App() {
  const { patch } = useStore()
  const [route, setRoute] = useState(readHash() || 'lobby')
  const [view, setView] = useState(readHash() ? 'casino' : 'landing')
  const [entering, setEntering] = useState(false)
  const curtain = useRef(null)

  useEffect(() => {
    const onPop = () => { const h = readHash(); if (h) setRoute(h); setView(h ? 'casino' : 'landing') }
    // a page restored from the back/forward cache has already settled its open round: start clean
    const onShow = (e) => { if (e.persisted) location.reload() }
    addEventListener('popstate', onPop); addEventListener('pageshow', onShow)
    return () => { removeEventListener('popstate', onPop); removeEventListener('pageshow', onShow) }
  }, [])

  useEffect(() => {
    const g = view === 'casino' && findGame(route)
    document.title = g ? `${g.name} — ${BRAND}` : BRAND
    if (g) patch((s) => ({ recent: [g.id, ...s.recent.filter((x) => x !== g.id)].slice(0, 8) }))
  }, [route, view])

  const go = (r) => {
    if (r === route && view === 'casino') return
    setRoute(r); setView('casino')
    try { history.pushState(null, '', '#' + r) } catch { location.hash = r }
  }

  // The start screen ends with the car's yellow nose filling the view. The same yellow then shrinks into the logo.
  const enter = (r) => { setEntering(true); go(r) }
  useLayoutEffect(() => {
    if (!entering || view !== 'casino') return
    const el = curtain.current
    const done = () => setEntering(false)
    if (calm() || !el.animate) { done(); return }
    const a = el.animate([{ clipPath: FULL }, { clipPath: logoClip() }], { duration: 760, easing: 'cubic-bezier(.76,0,.2,1)', fill: 'both' })
    const t = setTimeout(done, 1150) // after the casino's own entrance
    return () => { clearTimeout(t); a.cancel() }
  }, [entering, view])

  const exit = () => {
    const leave = () => { try { history.pushState(null, '', location.pathname + location.search) } catch {} setView('landing') }
    const el = curtain.current
    if (calm() || !el.animate) return leave()
    el.style.display = 'block'
    const a = el.animate([{ clipPath: logoClip() }, { clipPath: FULL }], { duration: 480, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'both' })
    setTimeout(() => {
      leave(); a.cancel()
      el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' })
      setTimeout(() => { el.style.display = '' }, 400)
    }, 500)
  }

  return (
    <Guard>
      {view === 'landing' ? <Landing onStart={enter} /> : <Shell route={route} go={go} onExit={exit} entering={entering} />}
      <div ref={curtain} className={`fixed inset-0 z-[200] bg-volt pointer-events-none ${entering && view === 'casino' ? '' : 'hidden'}`} />
    </Guard>
  )
}
