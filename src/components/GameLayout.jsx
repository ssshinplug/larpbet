/** Standard two-column game frame: controls on the left, stage on the right. */
export default function GameLayout({ title, icon: Icon, badge, controls, children, footer }) {
  return (
    <div className="fade-up max-w-[1240px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        {Icon && <div className="h-9 w-9 rounded-xl bg-volt/10 text-volt grid place-items-center"><Icon size={18} /></div>}
        <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
        {badge && <span className="chip bg-volt text-ink-950">{badge}</span>}
      </div>
      <div className="grid lg:grid-cols-[320px_minmax(0,1fr)] gap-4">
        <div className="card p-4 flex flex-col gap-4 order-2 lg:order-1 h-fit">{controls}</div>
        <div className="card p-3 sm:p-4 order-1 lg:order-2 min-h-[380px] relative overflow-hidden">{children}</div>
      </div>
      {footer && <div className="mt-4">{footer}</div>}
    </div>
  )
}
