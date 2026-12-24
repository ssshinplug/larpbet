import { RARITY } from '../lib/skins'
import { fmt } from '../lib/format'
import SkinArt from './SkinArt'

export default function SkinCard({ skin, size = 'md', selected, onClick, footer, dim }) {
  const r = RARITY[skin.rarity]
  const [w, n] = skin.name.split(' | ')
  return (
    <div onClick={onClick}
      className={`relative rounded-xl overflow-hidden border bg-gradient-to-b from-ink-800 to-ink-900 transition ${onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''} ${selected ? 'border-volt win-glow' : 'border-ink-line'} ${dim ? 'opacity-40' : ''}`}
      style={{ boxShadow: selected ? undefined : `inset 0 -3px 0 ${r.color}` }}>
      <div className="absolute inset-0 opacity-30" style={{ background: `radial-gradient(circle at 50% 40%, ${r.color}66, transparent 65%)` }} />
      <div className={`relative grid place-items-center ${size === 'sm' ? 'h-16 px-1.5' : 'h-24 px-2'}`}><SkinArt skin={skin} rarityColor={r.color} className="w-full max-h-full drop-shadow-[0_4px_10px_rgba(0,0,0,.5)]" /></div>
      <div className={`relative px-2 pb-2 ${size === 'sm' ? 'text-[10px] max-sm:px-1 max-sm:text-[9px]' : 'text-xs'}`}>
        <div className="text-ink-mute truncate">{w}</div>
        <div className="font-bold truncate">{n}</div>
        <div className="font-extrabold text-volt tabular-nums whitespace-nowrap">{fmt(skin.price)}</div>
        {footer}
      </div>
    </div>
  )
}
