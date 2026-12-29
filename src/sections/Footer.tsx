import { BUSINESS } from '../config'
import { tel, viber, whatsapp } from '../links'
import { IconInstagram } from '../ui/primitives'
import { StudioBadge } from '../ui/StudioBadge'
import { Logo } from '../ui/Logo'
import { LINKS } from './Nav'

export function Footer() {
  return (
    <footer className="carbon border-t border-line pt-14 pb-28 sm:pb-14">
      <div className="wrap grid gap-10 md:grid-cols-[1fr_auto_auto] md:gap-20">
        <div>
          <Logo className="h-[42px]" />
          <p className="mt-3 max-w-[34ch] text-ash">
            {BUSINESS.owner}. Limarija, lakiranje i korekcija laka. {BUSINESS.street}, {BUSINESS.city}.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-x-10 md:grid-cols-1">
          {LINKS.map(([href, name]) => (
            <li key={href}>
              <a href={href} className="inline-flex min-h-11 items-center text-ash transition-colors hover:text-silver">
                {name}
              </a>
            </li>
          ))}
        </ul>
        <ul>
          {[
            [tel, BUSINESS.phoneDisplay],
            [whatsapp(), 'WhatsApp'],
            [viber, 'Viber'],
            [BUSINESS.instagram, 'Instagram'],
          ].map(([href, name]) => (
            <li key={name}>
              <a href={href} {...(href.startsWith('https') && { target: '_blank', rel: 'noopener noreferrer' })} className="inline-flex min-h-11 items-center gap-2 whitespace-nowrap text-ash transition-colors hover:text-silver">
                {name === 'Instagram' && <IconInstagram />}
                {name === 'Instagram' ? BUSINESS.instagramDisplay : name}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6 sm:pr-20 md:col-span-3">
          <p className="text-[0.95rem] text-ash">© {new Date().getFullYear()} Lakirer.me</p>
          <StudioBadge />
        </div>
      </div>
    </footer>
  )
}
