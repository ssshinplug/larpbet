import { Menu, ArrowRight } from 'lucide-react'
import { BRAND, LANDING_BG } from '../config'

export default function Landing({ onStart, leaving }) {
  return (
    <div className={`min-h-full bg-[#0a0a0c] p-3 sm:p-6 lg:p-10 flex ${leaving ? 'landing-exit' : ''}`}>
      <section className="relative flex-1 min-h-[calc(100dvh-1.5rem)] sm:min-h-[calc(100vh-3rem)] lg:min-h-[calc(100vh-5rem)] overflow-hidden border border-white/10 bg-black shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)]">
        <img src={LANDING_BG} alt="Болид Формулы 1 на мокром пит-лейне" className="absolute inset-0 h-full w-full object-cover ken-burns" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/50" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-transparent to-transparent" />

        {/* top bar */}
        <header className="relative z-10 grid grid-cols-[56px_1fr_56px] sm:grid-cols-[56px_1fr_auto] items-stretch border-b border-white/15 text-white/85 h-14">
          <div className="grid place-items-center border-r border-white/15"><Menu size={18} strokeWidth={1.25} /></div>
          <div className="grid place-items-center font-serif text-xl tracking-[0.5em] pl-[0.5em]">{BRAND}</div>
          <div className="hidden sm:flex items-center border-l border-white/15 px-6 text-xs tracking-wider">EST. 2026 · PLAY MONEY</div>
        </header>

        <div className="relative z-10 px-6 sm:px-10 pt-10 max-w-sm">
          <p className="text-sm leading-relaxed text-white/80">
            A private sandbox casino. No deposits, no sign-up, no real money — only nerve, timing and a balance you set yourself.
          </p>
          <button onClick={onStart} className="group mt-6 inline-flex items-center gap-3 border border-white/40 px-5 py-2.5 max-sm:py-3 max-sm:px-7 max-sm:bg-black/40 font-serif text-lg text-white transition hover:bg-volt hover:text-black hover:border-volt">
            Start LARP <ArrowRight size={16} className="transition group-hover:translate-x-1" />
          </button>
        </div>

        <div className="absolute z-10 bottom-0 left-0 right-0 px-6 sm:px-10 pb-6 sm:pb-10">
          <h1 className="font-serif text-white leading-[0.9] text-[clamp(3.2rem,11vw,10rem)] tracking-[-0.02em]">
            Fortune, <i>Full</i> Throttle
          </h1>
          <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/15 pt-4 text-xs text-white/60">
            <span>Crash · Mines · Plinko · Dice</span><span>Roulette · Block Fortune</span><span>Case Battle · Upgrader</span><span>Drag · F1 · Larp Axiom</span><span className="ml-auto">Всё сохраняется в этом браузере</span>
          </div>
        </div>
      </section>
    </div>
  )
}
