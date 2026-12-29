import { BUSINESS } from '../config'
import { directions, mapEmbed, tel, viber, whatsapp } from '../links'
import { Button, IconInstagram, IconPhone, IconPin, IconViber, IconWhatsApp } from '../ui/primitives'

export function Contact() {
  return (
    <section id="kontakt" className="pt-[clamp(64px,10vw,150px)] pb-[clamp(48px,6vw,88px)]">
      <div className="wrap grid gap-8 lg:grid-cols-[1fr_1.500fr] lg:gap-14">
        <div className="flex flex-col">
          <h2 data-title className="display h2 max-w-[12ch]">
            Dovezite auto. Pogledaćemo ga zajedno.
          </h2>
          <address data-rise className="mt-8 grid gap-6 not-italic lg:mt-auto lg:pt-12">
            <p className="text-lg">
              <span className="block font-semibold">{BUSINESS.street}</span>
              {BUSINESS.city}, {BUSINESS.country}
            </p>
            <p className="grid justify-items-start gap-1">
              <a href={tel} className="display inline-flex min-h-11 items-center text-[clamp(1.700rem,2.800vw,2.500rem)] whitespace-nowrap transition-colors hover:text-paint">
                {BUSINESS.phoneDisplay}
              </a>
              <a href={`mailto:${BUSINESS.email}`} className="inline-flex min-h-11 items-center text-lg underline decoration-[#5a5d66] underline-offset-4 transition-colors hover:text-paint">
                {BUSINESS.email}
              </a>
              <a href={BUSINESS.instagram} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2.5 text-lg transition-colors hover:text-paint">
                <IconInstagram /> {BUSINESS.instagramDisplay}
              </a>
            </p>
            <div className="grid max-w-[440px] grid-cols-2 gap-2.5">
              <Button href={whatsapp()} target="_blank" rel="noopener noreferrer" look="whatsapp">
                <IconWhatsApp /> WhatsApp
              </Button>
              <Button href={viber} look="viber">
                <IconViber /> Viber
              </Button>
              <Button href={directions} target="_blank" rel="noopener noreferrer">
                <IconPin /> Navigacija
              </Button>
              <Button href={tel} look="ghost">
                <IconPhone /> Pozovi
              </Button>
            </div>
          </address>
        </div>
        <div data-rise className="relative min-h-[340px] overflow-hidden rounded-[26px] shadow-[inset_0_0_0_1px_#2a2b30] sm:min-h-[440px] lg:min-h-[540px]">
          <div className="carbon absolute inset-0 grid place-items-center p-8 text-center text-ash">
            <p className="grid justify-items-center gap-2">
              <IconPin /> Kakaricka gora, Podgorica
            </p>
          </div>
          {/* Pregled u zatvorenom okruženju (VITE_BEZ_MAPE=1) ne može da učita Google mapu */}
          {!import.meta.env.VITE_BEZ_MAPE && (
            <iframe title="Mapa: Kakaricka gora, Podgorica" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="map-frame absolute inset-0 size-full border-0" />
          )}
        </div>
      </div>
    </section>
  )
}
