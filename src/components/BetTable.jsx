import { fmt } from '../lib/format'

/** Finished rounds, newest first. Rounds played in SOL stay in SOL. */
export default function BetTable({ rows, showGame }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-ink-mute text-xs"><tr>
          <th className="text-left font-semibold px-4 max-sm:px-3 py-2.5">{showGame ? 'Игра' : 'Время'}</th><th className="text-right font-semibold px-2 py-2.5">Ставка</th><th className="text-right font-semibold px-2 py-2.5 max-sm:hidden">Множитель</th><th className="text-right font-semibold px-4 max-sm:px-3 py-2.5">Итог</th>
        </tr></thead>
        <tbody>{rows.map((h, i) => {
          const cur = h.currency === 'sol' ? 'SOL' : undefined
          return (
            <tr key={h.t + '-' + i} className="border-t border-ink-line">
              <td className="px-4 max-sm:px-3 py-2.5 font-semibold whitespace-nowrap">{showGame ? h.game : new Date(h.t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</td>
              <td className="px-2 py-2.5 text-right tabular-nums whitespace-nowrap text-zinc-300">{fmt(h.bet, cur)}</td>
              <td className="px-2 py-2.5 text-right tabular-nums text-zinc-300 max-sm:hidden">{h.mult.toFixed(2)}x</td>
              <td className={`px-4 max-sm:px-3 py-2.5 text-right tabular-nums whitespace-nowrap font-bold ${h.profit > 0 ? 'text-win' : h.profit < 0 ? 'text-loss' : 'text-zinc-400'}`}>{h.profit > 0 ? '+' : ''}{fmt(h.profit, cur)}</td>
            </tr>
          )
        })}</tbody>
      </table>
    </div>
  )
}
