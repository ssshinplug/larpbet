// Game registry. Phase 2 entries are already declared with `soon: true`:
// to ship one, add its component and drop the flag — sidebar, lobby and routing pick it up.
import { Coins, Grid3x3, Ticket, Footprints, Wind, ArrowUpDown, CupSoda, Trophy, Plane, WandSparkles, FileStack, Rocket, Bomb, Triangle, Dices, CircleDot, Pickaxe, Swords, TrendingUp, Flag, Gauge, LineChart, Flame, Target, Castle, Disc3, Timer, Goal } from 'lucide-react'
import Crash from './Crash'
import Mines from './Mines'
import Plinko from './Plinko'
import Dice from './Dice'
import Roulette from './Roulette'
import MineSlot from './MineSlot'
import CaseBattle from './CaseBattle'
import Upgrader from './Upgrader'
import DragRace from './DragRace'
import F1 from './F1'
import Axiom from './Axiom'
import LarpBitcoin from './LarpBitcoin'
import Limbo from './Limbo'
import Tower from './Tower'
import Wheel from './Wheel'
import PitStop from './PitStop'
import Penalty from './Penalty'
import Coinflip from './Coinflip'
import Keno from './Keno'
import DragonTiger from './DragonTiger'
import Scratch from './Scratch'
import ChickenRoad from './ChickenRoad'
import Pump from './Pump'
import HiLo from './HiLo'
import Cups from './Cups'
import Jackpot from './Jackpot'
import AviaMasters from './AviaMasters'
import Enchant from './Enchant'
import Contracts from './Contracts'
import Defuse from './Defuse'

export const GAMES = [
  { id: 'crash', name: 'Crash', group: 'originals', icon: Rocket, component: Crash, tag: 'Originals' },
  { id: 'mines', name: 'Mines', group: 'originals', icon: Bomb, component: Mines, tag: 'Originals' },
  { id: 'plinko', name: 'Plinko', group: 'originals', icon: Triangle, component: Plinko, tag: 'Originals' },
  { id: 'dice', name: 'Dice', group: 'originals', icon: Dices, component: Dice, tag: 'Originals' },
  { id: 'limbo', name: 'Limbo', group: 'originals', icon: Target, component: Limbo, tag: 'Цель до 1 000 000x' },
  { id: 'tower', name: 'Tower', group: 'originals', icon: Castle, component: Tower, tag: '8 этажей · 4 сложности' },
  { id: 'wheel', name: 'Wheel', group: 'originals', icon: Disc3, component: Wheel, tag: 'До 49.5x · 3 риска' },
  { id: 'penalty', name: 'Пенальти', group: 'originals', icon: Goal, component: Penalty, tag: '6 углов · до 10 ударов' },
  { id: 'coinflip', name: 'Coinflip', group: 'originals', icon: Coins, component: Coinflip, tag: '1v1 против бота · 1.98x' },
  { id: 'keno', name: 'Keno', group: 'originals', icon: Grid3x3, component: Keno, tag: '40 чисел · 10 шаров' },
  { id: 'dragon-tiger', name: 'Dragon Tiger', group: 'originals', icon: Flame, component: DragonTiger, tag: 'Две карты · ничья 12x' },
  { id: 'scratch', name: 'Скретч-карты', group: 'originals', icon: Ticket, component: Scratch, tag: '3 одинаковых · до 50x' },
  { id: 'chicken', name: 'Chicken Road', group: 'originals', icon: Footprints, component: ChickenRoad, tag: 'Перейди трассу' },
  { id: 'pump', name: 'Pump', group: 'originals', icon: Wind, component: Pump, tag: 'Надуй шарик' },
  { id: 'hilo', name: 'Hi-Lo', group: 'originals', icon: ArrowUpDown, component: HiLo, tag: 'Выше или ниже' },
  { id: 'cups', name: 'Напёрстки', group: 'originals', icon: CupSoda, component: Cups, tag: '3 стаканчика · 2.91x' },
  { id: 'jackpot', name: 'Джекпот', group: 'originals', icon: Trophy, component: Jackpot, tag: 'Общий банк с ботами' },
  { id: 'avia', name: 'Avia Masters', group: 'featured', icon: Plane, component: AviaMasters, tag: 'Самолётик · авианосец' },
  { id: 'roulette', name: 'Рулетка', group: 'featured', icon: CircleDot, component: Roulette, tag: 'Red · Black · Green' },
  { id: 'mineslot', name: 'Block Fortune', group: 'minecraft', icon: Pickaxe, component: MineSlot, tag: 'Пиксельный слот 5×3' },
  { id: 'enchant', name: 'Стол зачарований', group: 'minecraft', icon: WandSparkles, component: Enchant, tag: 'Острота V + Починка' },
  // ---- phase 2 ----  (set `soon: true` to lock a section behind the 'coming soon' screen)
  { id: 'case-battle', name: 'Case Battle', group: 'cs', icon: Swords, component: CaseBattle, tag: '10 кейсов · баттлы' },
  { id: 'upgrader', name: 'Upgrader', group: 'cs', icon: TrendingUp, component: Upgrader, tag: 'Апгрейд скинов' },
  { id: 'contracts', name: 'Контракты', group: 'cs', icon: FileStack, component: Contracts, tag: '3–10 скинов → 1' },
  { id: 'defuse', name: 'Defuse', group: 'cs', icon: Bomb, component: Defuse, tag: 'Режь провода' },
  { id: 'drag', name: 'Болиды', group: 'racing', icon: Gauge, component: DragRace, tag: 'Драг 5 дорожек' },
  { id: 'pitstop', name: 'Пит-стоп F1', group: 'racing', icon: Timer, component: PitStop, tag: 'Тайминг · до 10x' },
  { id: 'f1', name: 'F1 Grand Prix', group: 'racing', icon: Flag, component: F1, tag: '3 трассы · 22 пилота' },
  { id: 'axiom', name: 'Larp Axiom', group: 'trading', icon: Flame, component: Axiom, tag: 'Мемкойн GTA 6 · SOL', currency: 'sol' },
  { id: 'bitcoin', name: 'Larp Bitcoin', group: 'trading', icon: LineChart, component: LarpBitcoin, tag: 'BTC лонг/шорт · за обычные' },
]
export const GROUPS = [
  { id: 'originals', name: 'Originals' },
  { id: 'featured', name: 'Казино' },
  { id: 'minecraft', name: 'Minecraft' },
  { id: 'cs', name: 'CS Скины' },
  { id: 'racing', name: 'Гонки' },
  { id: 'trading', name: 'Трейдинг' },
]
export const findGame = (id) => GAMES.find((g) => g.id === id)
