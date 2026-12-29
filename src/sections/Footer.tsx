import type { ReactNode } from 'react'
import { BUSINESS } from '../config'
import { directions, tel, viber, whatsapp } from '../links'
import { AppIcon, IconArrow, IconInstagram, IconMail, IconPhone, IconPin } from '../ui/primitives'
import { StudioBadge } from '../ui/StudioBadge'
import { Logo } from '../ui/Logo'
import { Partners } from './Partners'

const SECTIONS = [
  ['#usluge', 'Usluge'],
  ['#tehnologija', 'Tehnologija'],
  ['#studio', '3D studio'],
  ['#flote', 'Flote'],
  ['#procjena', 'Procjena'],
  ['#prije-poslije', 'Prije i poslije'],
]

const out = { target: '_blank', rel: 'noopener noreferrer' }
const link = 'inline-flex whitespace-nowrap min-h-11 items-center gap-2.5 text-ash transition-colors hover:text-silver lg:min-h-9'
const chat = 'inline-flex min-h-11 items-center gap-2 rounded-full pr-4 text-[0.95rem] font-semibold whitespace-nowrap transition-[filter] duration-300 hover:brightness-110'

const Column = ({ title, children }: { title: string; children: ReactNode }) => (
  <div>
    <h2 className="mb-2 font-semibold text-silver">{title}</h2>
    {children}
  </div>
)

export function Footer() {
  return (
    <footer className="carbon border-t border-line">
      <div className="wrap grid gap-8 py-10 md:grid-cols-2 lg:grid-cols-[repeat(4,auto)] lg:gap-x-6 lg:justify-between lg:py-12">
        <div>
          <Logo className="h-[42px]" />
          <p className="mt-3 max-w-[32ch] text-ash">{BUSINESS.owner}, preko 10 godina iskustva. Limarija i lakiranje po OEM standardu.</p>
          <a href={BUSINESS.instagram} {...out} className={`${link} mt-2`}>
            <IconInstagram /> {BUSINESS.instagramDisplay}
          </a>
          <div className="mt-3">
            <a href="#procjena" className={`${chat} pl-5 shadow-[inset_0_0_0_1px_#44464d] hover:shadow-[inset_0_0_0_1px_#a2a4ab]`}>
              Zatraži procjenu <IconArrow />
            </a>
          </div>
        </div>
        <Column title="Brzi linkovi">
          <ul className="grid grid-cols-2 gap-x-8 lg:grid-cols-1">
            {SECTIONS.map(([href, name]) => (
              <li key={href}>
                <a href={href} className={link}>
                  {name}
                </a>
              </li>
            ))}
          </ul>
        </Column>
        <Column title="Direktan kontakt">
          <div className="grid justify-items-start">
            <a href={tel} className={link}>
              <IconPhone /> {BUSINESS.phoneDisplay}
            </a>
            <div className="my-1.5 flex gap-2">
              <a href={whatsapp()} {...out} className={`${chat} bg-[#1d1e23] pl-2 shadow-[inset_0_0_0_1px_#3a3c43]`}>
                <AppIcon app="whatsapp" /> WhatsApp
              </a>
              <a href={viber} className={`${chat} bg-[#1d1e23] pl-2 shadow-[inset_0_0_0_1px_#3a3c43]`}>
                <AppIcon app="viber" /> Viber
              </a>
            </div>
            <a href={`mailto:${BUSINESS.email}`} className={link}>
              <IconMail /> {BUSINESS.email}
            </a>
            <a href={directions} {...out} className={link}>
              <IconPin /> {BUSINESS.city}, {BUSINESS.country}
            </a>
          </div>
        </Column>
        <Column title="Partneri i flote">
          <div className="pt-1.5">
            <Partners />
          </div>
        </Column>
      </div>
      <div className="wrap">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-line pt-5 pb-[max(20px,env(safe-area-inset-bottom))]">
          <p className="text-[0.95rem] text-ash">© {new Date().getFullYear()} Lakirer.me — Sva prava zadržana</p>
          <StudioBadge />
        </div>
      </div>
    </footer>
  )
}
