// Original playing card face. rank 1..13 (A..K), suit 0..3 (♠ ♥ ♦ ♣).
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
export const SUITS = ['♠', '♥', '♦', '♣']
export const randomCard = (rnd) => ({ rank: 1 + Math.floor(rnd() * 13), suit: Math.floor(rnd() * 4) })

export default function PlayingCard({ card, hidden, size = 'md', glow, dim, className = '' }) {
  const W = { sm: 'w-12 h-[68px] text-sm', md: 'w-24 h-[136px] text-2xl', lg: 'w-32 h-[180px] text-3xl max-sm:w-28 max-sm:h-[158px]' }[size]
  const red = card && (card.suit === 1 || card.suit === 2)
  return (
    <div className={`relative ${W} shrink-0 [perspective:800px] ${dim ? 'opacity-40' : ''} ${className}`}>
      <div className="absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d]" style={{ transform: hidden || !card ? 'rotateY(180deg)' : 'none' }}>
        <div className={`absolute inset-0 rounded-xl bg-zinc-100 border-2 [backface-visibility:hidden] flex flex-col justify-between p-1.5 font-extrabold ${red ? 'text-red-600' : 'text-zinc-900'} ${glow ? 'border-volt win-glow' : 'border-white'}`}>
          {card && <>
            <div className="leading-none">{RANKS[card.rank - 1]}<div className="text-[0.7em]">{SUITS[card.suit]}</div></div>
            <div className="absolute inset-0 grid place-items-center text-[2.2em] opacity-90 pointer-events-none">{SUITS[card.suit]}</div>
            <div className="leading-none self-end rotate-180">{RANKS[card.rank - 1]}<div className="text-[0.7em]">{SUITS[card.suit]}</div></div>
          </>}
        </div>
        <div className="absolute inset-0 rounded-xl border-2 border-volt/60 [backface-visibility:hidden] [transform:rotateY(180deg)] overflow-hidden"
          style={{ background: 'repeating-linear-gradient(45deg, rgb(var(--volt)) 0 6px, rgb(var(--ink-950)) 6px 12px)' }}>
          <div className="absolute inset-2 rounded-lg bg-ink-950 grid place-items-center text-volt font-black text-[0.8em] tracking-widest">LB</div>
        </div>
      </div>
    </div>
  )
}
