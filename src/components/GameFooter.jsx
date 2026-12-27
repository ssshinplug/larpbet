import { GAMES } from '../games/registry'
import { useStore } from '../store'
import BetTable from './BetTable'
import GameCard from './GameCard'

/** Under every game: the player's own rounds in it and what to open next. */
export default function GameFooter({ game, go }) {
  const { history } = useStore()
  const mine = history.filter((h) => h.game === game.name).slice(0, 5)
  const same = GAMES.filter((g) => g.group === game.group), at = same.indexOf(game)
  const next = [...same.slice(at + 1), ...same.slice(0, at), ...GAMES.filter((g) => g.group !== game.group && g.group !== 'trading')].slice(0, 4)
  return (
    <div className="max-w-[1240px] mx-auto mt-8 max-sm:mt-5 grid gap-6 max-sm:gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] items-start">
      <section className="min-w-0">
        <h2 className="font-extrabold mb-3">Ваши ставки в этой игре</h2>
        <div className="card overflow-hidden">
          {mine.length ? <BetTable rows={mine} /> : <p className="px-4 py-5 text-sm text-ink-mute">Здесь появятся ваши последние раунды.</p>}
        </div>
      </section>
      <section className="min-w-0">
        <h2 className="font-extrabold mb-3">Сыграть ещё</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-sm:gap-2.5">{next.map((g) => <GameCard key={g.id} g={g} go={go} />)}</div>
      </section>
    </div>
  )
}
