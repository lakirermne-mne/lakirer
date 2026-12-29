import { useRef, useState } from 'react'
import { gsap, MOTION, ScrollTrigger, useGSAP } from '../ui/motion'

const STEPS = [
  { title: 'Procjena', text: 'Pregledamo oštećenje, i ono ispod laka. Dobijate cijenu i rok prije nego što išta krene.', alt: 'Automobil sa oštećenim branikom i krilom' },
  { title: 'Limarija', text: 'Izvlačimo, ravnamo i pripremamo podlogu. Dok površina nije ravna, boja čeka.', alt: 'Automobil u sivoj podlozi, spreman za boju' },
  { title: 'Komora', text: 'Boja izmiksana za Vaš auto ide sloj po sloj, zatim lak i sušenje pod kontrolisanom temperaturom.', alt: 'Automobil tokom farbanja, crvena boja prelazi preko sive podloge' },
  { title: 'Kontrola kvaliteta i predaja', text: 'Gledamo svaki panel pod jakim svjetlom. Auto preuzimate kad prođe naš pregled, pa Vaš.', alt: 'Završen crveni automobil na dnevnom svjetlu' },
]

export function Process() {
  const root = useRef<HTMLElement>(null)
  const [step, setStep] = useState(0)

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>('[data-step]').forEach((el, i) => {
        ScrollTrigger.create({ trigger: el, start: 'top 58%', end: 'bottom 58%', onToggle: (s) => s.isActive && setStep(i) })
      })
      gsap.matchMedia().add(MOTION, () => {
        gsap.fromTo('[data-line]', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '[data-steps]', start: 'top 58%', end: 'bottom 58%', scrub: 0.4 } })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="proces" className="border-t border-line bg-coal py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <h2 data-title className="display h2 mb-8 max-w-[16ch] lg:mb-14">
          Četiri koraka. Nijedan se ne preskače.
        </h2>
        <div className="grid gap-8 lg:grid-cols-[1.250fr_1fr] lg:gap-16">
          <div className="sticky top-[72px] z-10 -mx-[clamp(18px,4vw,56px)] self-start bg-coal pb-3 lg:top-[18vh] lg:mx-0 lg:pb-0">
            <div className="relative aspect-[16/10] overflow-hidden bg-ink lg:aspect-[10/7] lg:rounded-[26px]">
              {STEPS.map((s, i) => (
                <img
                  key={s.title}
                  src={`./stills/proces-${i + 1}.webp`}
                  width={1600}
                  height={1120}
                  loading="lazy"
                  alt={s.alt}
                  aria-hidden={i !== step}
                  className={`absolute inset-0 size-full object-cover transition-opacity duration-700 ${i <= step ? 'opacity-100' : 'opacity-0'}`}
                />
              ))}
            </div>
          </div>
          <ol data-steps className="relative pl-14 sm:pl-20">
            <span aria-hidden className="absolute top-0 bottom-0 left-[19px] w-0.5 bg-line sm:left-[27px]">
              <span data-line className="block h-full origin-top bg-paint" />
            </span>
            {STEPS.map((s, i) => (
              <li key={s.title} data-step className="relative flex min-h-[36vh] flex-col justify-center py-8 lg:min-h-[62vh]">
                <span
                  aria-hidden
                  className={`absolute top-1/2 -left-14 grid size-10 -translate-y-1/2 place-items-center rounded-full text-lg font-bold tabular-nums transition-colors duration-500 sm:-left-20 sm:size-14 sm:text-xl ${i <= step ? 'bg-paint text-ink' : 'bg-steel text-ash shadow-[inset_0_0_0_1px_#3a3c43]'}`}
                >
                  {i + 1}
                </span>
                <h3 className={`display text-[clamp(1.7rem,3vw,2.7rem)] transition-colors duration-500 ${i === step ? '' : 'text-ash'}`}>{s.title}</h3>
                <p className="mt-3 max-w-[42ch] text-[#c3c5cb]">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
