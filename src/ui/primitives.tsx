import { useRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { gsap, MOTION, useGSAP } from './motion'

const LOOK = {
  solid: 'bg-silver text-ink hover:bg-white',
  paint: 'bg-paint text-ink hover:brightness-110',
  dark: 'bg-ink text-silver hover:bg-[#25272c]',
  ghost: 'text-silver shadow-[inset_0_0_0_1px_#44464d] hover:shadow-[inset_0_0_0_1px_#a2a4ab]',
}
type Common = { look?: keyof typeof LOOK; children: ReactNode; className?: string }
type Props = Common & (({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>) | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>))

/** Magnetno dugme: prati kursor unutar svog polja i vraća se na mjesto. */
export function Button({ look = 'solid', children, className = '', ...rest }: Props) {
  const ref = useRef<HTMLSpanElement>(null)
  useGSAP(() => {
    const el = ref.current!
    const mm = gsap.matchMedia()
    mm.add(`(hover: hover) and ${MOTION}`, () => {
      const x = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' })
      const y = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' })
      const host = el.parentElement!
      const move = (e: PointerEvent) => {
        const r = host.getBoundingClientRect()
        x((e.clientX - r.left - r.width / 2) * 0.28)
        y((e.clientY - r.top - r.height / 2) * 0.4)
      }
      const leave = () => {
        x(0)
        y(0)
      }
      host.addEventListener('pointermove', move)
      host.addEventListener('pointerleave', leave)
      return () => {
        host.removeEventListener('pointermove', move)
        host.removeEventListener('pointerleave', leave)
      }
    })
  })
  const inner = (
    <span
      ref={ref}
      className={`inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-full px-6 text-base font-semibold whitespace-nowrap transition-[background-color,box-shadow,filter] duration-300 ${LOOK[look]}`}
    >
      {children}
    </span>
  )
  const cls = `inline-flex rounded-full ${className}`
  if (rest.href !== undefined) return <a className={cls} {...rest}>{inner}</a>
  return (
    <button type="button" className={`${cls} disabled:pointer-events-none disabled:opacity-40`} {...rest}>
      {inner}
    </button>
  )
}

export function Spot({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <article
      data-rise
      className={`spot ${className}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
      }}
    >
      <div className="spot-body">{children}</div>
    </article>
  )
}

export function Segmented<T extends string>({ label, options, value, onChange, stretch }: { label: string; options: readonly { id: T; name: string }[]; value: T; onChange: (id: T) => void; stretch?: boolean }) {
  return (
    <div role="group" aria-label={label} className={`flex rounded-full bg-black/45 p-1 ${stretch ? 'w-full' : ''}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={`min-h-11 flex-1 rounded-full px-3.5 text-[0.95rem] whitespace-nowrap transition-colors duration-300 ${o.id === value ? 'bg-silver font-semibold text-ink' : 'text-ash hover:text-silver'}`}
        >
          {o.name}
        </button>
      ))}
    </div>
  )
}

const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const
export const IconPhone = () => (
  <svg {...svg}><path d="M5 3.5h3.2l1.6 4.3-2.1 1.5a12 12 0 0 0 5 5l1.5-2.1 4.3 1.6V17a3 3 0 0 1-3.2 3A15.5 15.5 0 0 1 2 6.700 3 3 0 0 1 5 3.500Z" /></svg>
)
export const IconWhatsApp = () => (
  <svg {...svg}><path d="M3.500 20.500l1.300-4.500a8.500 8.500 0 1 1 3.300 3.200l-4.600 1.300Z" /><path d="M9 8.200c-.6 1.200.2 3 1.600 4.500s3.300 2.400 4.500 1.800c.7-.4.8-1.200.5-1.500l-1.500-.9-.9.8c-1-.4-1.900-1.300-2.300-2.300l.8-.9-.9-1.500c-.4-.4-1.300-.4-1.800 0Z" fill="currentColor" stroke="none" /></svg>
)
export const IconArrow = () => <svg {...svg}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
export const IconClose = () => <svg {...svg}><path d="M6 6l12 12M18 6L6 18" /></svg>
export const IconCamera = () => <svg {...svg}><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.400" /></svg>
export const IconImage = () => <svg {...svg}><rect x="3.500" y="4.500" width="17" height="15" rx="2.500" /><circle cx="9" cy="10" r="1.600" /><path d="M4 17l5-4 3.500 3 3.500-4 4 4.500" /></svg>
export const IconInstagram = () => (
  <svg {...svg}><rect x="3.500" y="3.500" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="16.800" cy="7.200" r="1.100" fill="currentColor" stroke="none" /></svg>
)
export const IconPin = () => <svg {...svg}><path d="M12 21s7-6.200 7-11.500a7 7 0 1 0-14 0C5 14.800 12 21 12 21Z" /><circle cx="12" cy="9.500" r="2.400" /></svg>
