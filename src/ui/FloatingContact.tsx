import { useEffect, useState } from 'react'
import { tel, viber, whatsapp } from '../links'
import { AppIcon, IconPhone } from './primitives'

/** Plutajući kontakt. Pojavi se poslije studija, a skloni se kad se vidi footer, gdje su isti kontakti. */
export function FloatingContact() {
  const [past, setPast] = useState(false)
  const [footer, setFooter] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPast(!e.isIntersecting), { rootMargin: '0px 0px -55% 0px' })
    const visible = new Set<Element>()
    const end = new IntersectionObserver(
      (list) => {
        for (const e of list) visible[e.isIntersecting ? 'add' : 'delete'](e.target)
        setFooter(visible.size > 0)
      },
      { rootMargin: '0px 0px -40px 0px' },
    )
    io.observe(document.getElementById('studio')!)
    document.querySelectorAll('footer, #nanostar').forEach((el) => end.observe(el))
    return () => {
      io.disconnect()
      end.disconnect()
    }
  }, [])
  return (
    <div
      className={`fixed right-[max(16px,env(safe-area-inset-right))] bottom-[max(16px,env(safe-area-inset-bottom))] z-30 flex flex-col gap-2.5 transition-[opacity,translate,visibility] duration-500 ${past && !footer ? '' : 'invisible translate-y-6 opacity-0'}`}
    >
      <a href={whatsapp()} target="_blank" rel="noopener noreferrer" aria-label="Pišite na WhatsApp" className="size-12 lg:size-14 rounded-full shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:scale-108">
        <AppIcon app="whatsapp" round />
      </a>
      <a href={viber} aria-label="Pišite na Viber" className="size-12 lg:size-14 rounded-full shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:scale-108">
        <AppIcon app="viber" round />
      </a>
      <a href={tel} aria-label="Pozovite radionicu" className="grid size-12 lg:size-14 place-items-center rounded-full bg-silver text-ink shadow-[0_10px_30px_rgb(0_0_0/0.5)] transition-transform duration-300 hover:scale-108 [&_svg]:size-6">
        <IconPhone />
      </a>
    </div>
  )
}
