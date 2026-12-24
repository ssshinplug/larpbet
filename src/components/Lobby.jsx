import { ArrowRight, Lock, Sparkles, Zap, Plane } from 'lucide-react'
import { GAMES } from '../games/registry'
import { CrashArt, MinesArt, PlinkoArt, DiceArt, RouletteArt, BattleArt, UpgradeArt, DragArt, F1Art, AxiomArt, GtaArt, LimboArt, TowerArt, WheelArt, PitStopArt, PenaltyArt } from './Art'
import { SlotArt } from '../games/MineSlot'
import { CoinflipArt, KenoArt, DragonTigerArt, ScratchArt, PumpArt, HiLoArt, JackpotArt, AviaArt, EnchantArt, ContractArt, DefuseArt } from './Art2'
import { useStore } from '../store'
import { fmt } from '../lib/format'

const ART = { crash: CrashArt, mines: MinesArt, plinko: PlinkoArt, dice: DiceArt, roulette: RouletteArt, mineslot: SlotArt, 'case-battle': BattleArt, upgrader: UpgradeArt, drag: DragArt, f1: F1Art, axiom: GtaArt, bitcoin: AxiomArt, limbo: LimboArt, tower: TowerArt, wheel: WheelArt, pitstop: PitStopArt, penalty: PenaltyArt, coinflip: CoinflipArt, keno: KenoArt, 'dragon-tiger': DragonTigerArt, scratch: ScratchArt, pump: PumpArt, hilo: HiLoArt, jackpot: JackpotArt, avia: AviaArt, enchant: EnchantArt, contracts: ContractArt, defuse: DefuseArt }

function GameCard({ g, go, big }) {
  const A = ART[g.id]
  const I = g.icon
  return (
    <button onClick={() => go(g.id)}
      className={`group relative text-left rounded-2xl overflow-hidden border border-ink-line bg-gradient-to-b from-ink-800 to-ink-900 transition hover:-translate-y-1 hover:border-volt/60 hover:shadow-volt ${big ? 'aspect-[4/3]' : 'aspect-[4/3]'}`}>
      <div className="absolute inset-0 pb-14">{A ? <A /> : <div className="h-full grid place-items-center text-ink-line"><I size={64} /></div>}</div>
      {g.soon && <div className="absolute inset-0 bg-ink-950/55 backdrop-grayscale" />}
      <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4 bg-gradient-to-t from-ink-950 via-ink-950/90 to-transparent">
        <div className="text-[15px] leading-tight sm:text-xl font-extrabold tracking-tight">{g.name.toUpperCase()}</div>
        <div className="text-[11px] font-bold text-volt flex items-center gap-1">{g.soon && <Lock size={11} />}{g.soon ? 'Этап 2 · ' : ''}{g.tag}</div>
      </div>
      {!g.soon && <div className="absolute top-3 right-3 h-8 w-8 rounded-full bg-volt text-ink-950 grid place-items-center opacity-0 group-hover:opacity-100 transition"><ArrowRight size={16} /></div>}
    </button>
  )
}

function Promo({ tone, title, text, cta, onClick, icon: I }) {
  const yellow = tone === 'y'
  return (
    <div className={`relative overflow-hidden rounded-2xl p-5 max-sm:p-4 min-h-[150px] max-sm:w-[84%] max-sm:shrink-0 max-sm:snap-start flex flex-col justify-between border ${yellow ? 'bg-volt text-ink-950 border-volt' : 'bg-ink-900 border-ink-line'}`}>
      <I className={`absolute -right-4 -bottom-4 ${yellow ? 'text-ink-950/10' : 'text-volt/10'}`} size={130} />
      <div className="text-xl font-extrabold leading-tight max-w-[85%]">{title}<div className={`text-sm font-semibold mt-1 ${yellow ? 'text-ink-950/70' : 'text-ink-mute'}`}>{text}</div></div>
      <button onClick={onClick} className={`btn self-start px-4 py-2 text-sm mt-3 ${yellow ? 'bg-ink-950 text-volt hover:bg-ink-800' : 'bg-volt text-ink-950 hover:bg-volt-soft'}`}>{cta} <ArrowRight size={14} /></button>
    </div>
  )
}

export default function Lobby({ go }) {
  const { history, nick } = useStore()
  const originals = GAMES.filter((g) => g.group === 'originals')
  const featured = GAMES.filter((g) => g.group === 'featured')
  const minecraft = GAMES.filter((g) => g.group === 'minecraft')
  const cs = GAMES.filter((g) => g.group === 'cs')
  const racing = GAMES.filter((g) => g.group === 'racing' || g.group === 'trading')
  return (
    <div className="max-w-[1240px] mx-auto space-y-8 max-sm:space-y-6 fade-up">
      <div className="grid md:grid-cols-3 gap-3 max-sm:flex max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory max-sm:-mx-3 max-sm:px-3 max-sm:scroll-px-3 no-bar">
        <Promo tone="d" icon={Zap} title={`Привет, ${nick}.`} text="Баланс пополняется в профиле в один клик." cta="Профиль" onClick={() => go('profile')} />
        <Promo tone="y" icon={Plane} title="Avia Masters" text="Долети до авианосца, собирая иксы и уворачиваясь от ракет." cta="Взлететь" onClick={() => go('avia')} />
        <Promo tone="d" icon={Sparkles} title="Case Battle" text={`10 кейсов от ${fmt(2.5)} до ${fmt(2500)}, баттлы против ботов.`} cta="Открыть" onClick={() => go('case-battle')} />
      </div>

      <section>
        <h2 className="text-lg font-extrabold mb-3 flex items-center gap-2"><span className="h-5 w-1.5 rounded bg-volt" />LARPBET Originals</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-sm:gap-2.5">{originals.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold mb-3">Казино</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-sm:gap-2.5">{featured.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold mb-3">Minecraft</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-sm:gap-2.5">{minecraft.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold mb-3">CS Скины</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-sm:gap-2.5">{cs.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>

      <section>
        <h2 className="text-lg font-extrabold mb-3">Гонки и трейдинг</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 max-sm:gap-2.5">{racing.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>

      <section className="card overflow-hidden">
        <div className="px-4 py-3 border-b border-ink-line font-extrabold">Мои последние ставки</div>
        {history.length === 0 ? <div className="p-6 text-ink-mute text-sm">Пока пусто. Сыграйте любую игру — история сохранится здесь.</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-ink-mute text-xs"><tr><th className="text-left p-3">Игра</th><th className="text-right p-3">Ставка</th><th className="text-right p-3">Множитель</th><th className="text-right p-3">Итог</th></tr></thead>
              <tbody>{history.slice(0, 8).map((h, i) => (
                <tr key={i} className="border-t border-ink-line">
                  <td className="p-3 font-semibold">{h.game}</td>
                  <td className="p-3 text-right tabular-nums">{fmt(h.bet)}</td>
                  <td className="p-3 text-right tabular-nums">{h.mult.toFixed(2)}x</td>
                  <td className={`p-3 text-right tabular-nums font-bold ${h.profit > 0 ? 'text-volt' : h.profit < 0 ? 'text-loss' : 'text-zinc-400'}`}>{h.profit > 0 ? '+' : ''}{fmt(h.profit)}</td>
                </tr>))}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
