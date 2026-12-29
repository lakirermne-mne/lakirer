import { useEffect, useState } from 'react'
import { BUSINESS } from '../config'
import { tel } from '../links'
import { IconClose, IconPhone } from '../ui/primitives'

export const LINKS = [
  ['#studio', 'Studio'],
  ['#prije-poslije', 'Prije i poslije'],
  ['#procjena', 'Procjena'],
  ['#usluge', 'Usluge'],
  ['#radionica', 'Radionica'],
  ['#kontakt', 'Kontakt'],
]

export const Wordmark = () => (
  <span className="text-[1.2rem] font-[720] tracking-[-0.02em] [font-stretch:122%]">
    Lakirer<span className="text-paint">.me</span>
  </span>
)

export function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 40)
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    return () => removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    const wide = matchMedia('(min-width: 1024px)')
    const close = () => setOpen(false)
    document.body.style.overflow = 'hidden'
    addEventListener('keydown', key)
    wide.addEventListener('change', close)
    return () => {
      document.body.style.overflow = ''
      removeEventListener('keydown', key)
      wide.removeEventListener('change', close)
    }
  }, [open])

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-[background-color,backdrop-filter] duration-500 ${solid || open ? 'bg-ink/85 backdrop-blur-xl' : ''}`}>
      <div className="wrap flex h-[72px] items-center justify-between gap-6">
        <a href="#studio" aria-label="Lakirer.me, početak" className="py-2" onClick={() => setOpen(false)}>
          <Wordmark />
        </a>
        <nav aria-label="Glavna navigacija" className="hidden gap-7 text-[0.98rem] lg:flex">
          {LINKS.slice(1).map(([href, name]) => (
            <a key={href} href={href} className="py-2 text-ash transition-colors hover:text-silver">
              {name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={tel} aria-label={`Pozovite ${BUSINESS.phoneDisplay}`} className="flex min-h-11 items-center gap-2.5 rounded-full px-3 font-semibold transition-colors hover:text-paint">
            <IconPhone />
            <span className="hidden whitespace-nowrap sm:inline">{BUSINESS.phoneDisplay}</span>
          </a>
          <button type="button" aria-expanded={open} aria-controls="meni" aria-label={open ? 'Zatvori meni' : 'Otvori meni'} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full lg:hidden">
            {open ? (
              <IconClose />
            ) : (
              <span className="grid w-5 gap-[7px]">
                <i className="h-[1.800px] bg-silver" />
                <i className="h-[1.800px] bg-silver" />
              </span>
            )}
          </button>
        </div>
      </div>
      {open && (
        <nav id="meni" aria-label="Mobilni meni" className="h-[calc(100dvh-72px)] overflow-y-auto bg-ink lg:hidden">
          <ul className="wrap grid pt-6">
            {LINKS.map(([href, name]) => (
              <li key={href} className="border-b border-line">
                <a href={href} onClick={() => setOpen(false)} className="display block py-5 text-[1.9rem]">
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
