import { CrashArt, MinesArt, PlinkoArt, DiceArt, RouletteArt, BattleArt, UpgradeArt, DragArt, F1Art, AxiomArt, GtaArt, LimboArt, TowerArt, WheelArt, PitStopArt, PenaltyArt } from './Art'
import { SlotArt } from '../games/MineSlot'
import { CoinflipArt, KenoArt, DragonTigerArt, ScratchArt, PumpArt, HiLoArt, JackpotArt, AviaArt, EnchantArt, ContractArt, DefuseArt } from './Art2'

const ART = { crash: CrashArt, mines: MinesArt, plinko: PlinkoArt, dice: DiceArt, roulette: RouletteArt, mineslot: SlotArt, 'case-battle': BattleArt, upgrader: UpgradeArt, drag: DragArt, f1: F1Art, axiom: GtaArt, bitcoin: AxiomArt, limbo: LimboArt, tower: TowerArt, wheel: WheelArt, pitstop: PitStopArt, penalty: PenaltyArt, coinflip: CoinflipArt, keno: KenoArt, 'dragon-tiger': DragonTigerArt, scratch: ScratchArt, pump: PumpArt, hilo: HiLoArt, jackpot: JackpotArt, avia: AviaArt, enchant: EnchantArt, contracts: ContractArt, defuse: DefuseArt }

export default function GameCard({ g, go }) {
  const A = ART[g.id], I = g.icon
  return (
    <button onClick={() => go(g.id)}
      className="group relative aspect-[4/3] text-left rounded-2xl overflow-hidden border border-ink-line bg-gradient-to-b from-ink-700 to-ink-900 transition-colors hover:border-volt focus-visible:border-volt">
      <div className="absolute inset-0 pb-12 transition-transform duration-500 ease-out group-hover:scale-[1.08] group-focus-visible:scale-[1.08]">{A ? <A /> : <div className="h-full grid place-items-center text-ink-line"><I size={64} /></div>}</div>
      <div className="absolute bottom-0 inset-x-0 px-3 pb-2.5 pt-8 sm:px-3.5 sm:pb-3 bg-gradient-to-t from-ink-900 via-ink-900/95 to-transparent">
        <div className="text-[15px] leading-tight sm:text-[17px] font-extrabold truncate">{g.name}</div>
        <div className="text-[11px] sm:text-xs font-semibold text-zinc-400 truncate mt-0.5">{g.tag}</div>
      </div>
    </button>
  )
}
