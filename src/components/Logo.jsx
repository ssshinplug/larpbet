import { BRAND } from '../config'
export function LogoMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden data-logo>
      <rect width="32" height="32" rx="9" style={{ fill: 'rgb(var(--volt))' }} />
      <path d="M9 8h4v12h10v4H9z" fill="#0B0B0D" />
      <path d="M17 8h6v4h-6zM17 14h6v3h-6z" fill="#0B0B0D" />
    </svg>
  )
}
export default function Logo() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <LogoMark />
      <span className="font-display font-extrabold tracking-tight text-[15px]">{BRAND.slice(0, 4)}<span className="text-volt">{BRAND.slice(4)}</span></span>
    </div>
  )
}
