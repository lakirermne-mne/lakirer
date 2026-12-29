import { useEffect, useState } from 'react'
import { BUSINESS, STUDIO } from '../config'
import { tel, viber, whatsapp } from '../links'
import { Logo } from '../ui/Logo'
import { AppIcon, IconClose, IconInstagram, IconPhone } from '../ui/primitives'

export const LINKS = [
  ['#studio', 'Studio'],
  ['#prije-poslije', 'Prije i poslije'],
  ['#procjena', 'Procjena'],
  ['#usluge', 'Usluge'],
  ['#tehnologija', 'Tehnologija'],
  ['#lazar', 'Lazar Mujović'],
  ['#flote', 'Flote'],
  ['#kontakt', 'Kontakt'],
]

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
    const wide = matchMedia('(min-width: 1280px)')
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
          <Logo className="h-[30px] sm:h-[34px]" />
        </a>
        <nav aria-label="Glavna navigacija" className="hidden gap-6 text-[0.98rem] whitespace-nowrap xl:flex">
          {LINKS.slice(1).map(([href, name]) => (
            <a key={href} href={href} className="flex min-h-11 items-center text-ash transition-colors hover:text-silver">
              {name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href={tel} aria-label={`Pozovite ${BUSINESS.phoneDisplay}`} className="flex min-h-11 items-center gap-2.5 rounded-full px-3 font-semibold transition-colors hover:text-paint">
            <IconPhone />
            <span className="hidden whitespace-nowrap sm:inline">{BUSINESS.phoneDisplay}</span>
          </a>
          <button type="button" aria-expanded={open} aria-controls="meni" aria-label={open ? 'Zatvori meni' : 'Otvori meni'} onClick={() => setOpen(!open)} className="grid size-11 place-items-center rounded-full xl:hidden">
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
        <nav id="meni" aria-label="Mobilni meni" className="flex h-[calc(100dvh-72px)] flex-col overflow-y-auto bg-ink xl:hidden">
          <ul className="wrap grid pt-2">
            {LINKS.map(([href, name]) => (
              <li key={href} className="border-b border-line">
                <a href={href} onClick={() => setOpen(false)} className="display block py-3.5 text-[1.500rem]">
                  {name}
                </a>
              </li>
            ))}
          </ul>
          <ul className="wrap grid grid-cols-[1.250fr_1fr] gap-x-3 gap-y-1 py-5 text-[1.050rem] whitespace-nowrap">
            {[
              { href: tel, name: BUSINESS.phoneDisplay, icon: <IconPhone /> },
              { href: whatsapp(), name: 'WhatsApp', icon: <AppIcon app="whatsapp" />, external: true },
              { href: viber, name: 'Viber', icon: <AppIcon app="viber" /> },
              { href: BUSINESS.instagram, name: BUSINESS.instagramDisplay, icon: <IconInstagram />, external: true },
            ].map((l) => (
              <li key={l.name}>
                <a href={l.href} {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex min-h-11 items-center gap-2.5">
                  <span className="grid size-7 shrink-0 place-items-center">{l.icon}</span> {l.name}
                </a>
              </li>
            ))}
          </ul>
          <div className="wrap mt-auto pb-[max(12px,env(safe-area-inset-bottom))]">
            <a href={STUDIO.url} target="_blank" rel="noopener" className="flex min-h-11 items-center border-t border-line pt-2 text-[0.95rem] text-ash">
              Izrada sajta: {STUDIO.name} ↗
            </a>
          </div>
        </nav>
      )}
    </header>
  )
}
