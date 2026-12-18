import { Lock } from 'lucide-react'
export default function Soon({ game, go }) {
  const I = game.icon
  return (
    <div className="fade-up max-w-xl mx-auto mt-10 card p-8 text-center">
      <div className="mx-auto h-16 w-16 rounded-2xl bg-volt/10 text-volt grid place-items-center mb-4"><I size={30} /></div>
      <div className="inline-flex items-center gap-1.5 chip bg-ink-800 text-ink-mute mb-3"><Lock size={12} /> Этап 2</div>
      <h1 className="text-2xl font-extrabold">{game.name}</h1>
      <p className="text-ink-mute mt-2">{game.tag}. Раздел уже зарезервирован в интерфейсе и появится в следующем обновлении.</p>
      <button onClick={() => go('lobby')} className="btn-volt px-5 py-2.5 mt-6">В лобби</button>
    </div>
  )
}
