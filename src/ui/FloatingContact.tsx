import { useEffect, useState } from 'react'
import { tel, whatsapp } from '../links'
import { IconPhone, IconWhatsApp } from './primitives'

/** Plutajući kontakt. Pojavi se tek kad se prođe studio, da ne prekriva komande. */
export function FloatingContact() {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: '0px 0px -55% 0px' })
    io.observe(document.getElementById('studio')!)
    return () => io.disconnect()
  }, [])
  return (
    <div
      className={`fixed right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] z-30 flex flex-col gap-2.5 transition-[opacity,translate,visibility] duration-500 ${past ? '' : 'invisible translate-y-6 opacity-0'}`}
    >
      <a href={whatsapp('Zdravo Lazare, javljam se preko sajta Lakirer.me.')} target="_blank" rel="noopener" aria-label="Pišite na WhatsApp" className="grid size-12 lg:size-14 place-items-center rounded-full bg-[#25d366] text-[#06210f] shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:scale-108 [&_svg]:size-6">
        <IconWhatsApp />
      </a>
      <a href={tel} aria-label="Pozovite radionicu" className="grid size-12 lg:size-14 place-items-center rounded-full bg-silver text-ink shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:scale-108 [&_svg]:size-6">
        <IconPhone />
      </a>
    </div>
  )
}
