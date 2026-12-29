import { useRef, useState } from 'react'
import { gsap, MOTION, useGSAP } from '../ui/motion'

const CASES = [
  { id: 'vrata', name: 'Vrata', damage: 'Udubljenje i ogrebotine do lima', work: 'Lim izvučen i poravnat, vrata lakirana, prelaz boje usklađen sa susjednim panelima.' },
  { id: 'branik', name: 'Branik i krilo', damage: 'Parking udarac, lak skinut do podloge', work: 'Udubljenje poravnato, oštećeni lak skinut, novi sloj boje i laka u komori.' },
  { id: 'grad', name: 'Grad na haubi', damage: 'Desetine sitnih udubljenja', work: 'Svako udubljenje obrađeno pojedinačno, hauba vraćena u ravan i ispolirana.' },
]

export function BeforeAfter() {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState(CASES[0])
  const [at, setAt] = useState(60)
  const touched = useRef(false)

  // Kratak pokret pri ulasku pokazuje da se slajder pomjera
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const p = { v: 88 }
        gsap.to(p, {
          v: 60,
          duration: 1.8,
          ease: 'power3.inOut',
          scrollTrigger: { trigger: '[data-slider]', start: 'top 65%', once: true },
          onUpdate: () => {
            if (!touched.current) setAt(p.v)
          },
        })
      })
    },
    { scope: root },
  )

  return (
    <section ref={root} id="prije-poslije" className="py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <div className="mb-8 grid items-end gap-6 lg:mb-12 lg:grid-cols-[1fr_auto]">
          <h2 data-title className="display h2 max-w-[14ch]">
            Povucite preko štete.
          </h2>
          <div role="group" aria-label="Izaberite primjer" className="flex flex-wrap gap-2">
            {CASES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={c.id === active.id}
                onClick={() => setActive(c)}
                className={`min-h-11 rounded-full px-5 text-base transition-colors duration-300 ${c.id === active.id ? 'bg-silver font-semibold text-ink' : 'text-ash shadow-[inset_0_0_0_1px_#33353b] hover:text-silver'}`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="wrap max-sm:!px-0">
        <div data-slider className="relative aspect-[4/3] overflow-hidden bg-coal select-none sm:aspect-[16/10] sm:rounded-[26px] lg:aspect-[16/8.500]">
          {CASES.map((c) => (
            <div key={c.id} aria-hidden={c.id !== active.id} className={`absolute inset-0 transition-opacity duration-700 ${c.id === active.id ? '' : 'opacity-0'}`}>
              <img src={`./stills/${c.id}-poslije.webp`} width={1600} height={1000} loading="lazy" alt={`${c.name} poslije popravke`} className="absolute inset-0 size-full object-cover" />
              <img
                src={`./stills/${c.id}-prije.webp`}
                width={1600}
                height={1000}
                loading="lazy"
                alt={`${c.name} prije popravke: ${c.damage.toLowerCase()}`}
                className="absolute inset-0 size-full object-cover"
                style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
              />
            </div>
          ))}
          <span className="glass pointer-events-none absolute top-4 left-4 rounded-full px-4 py-1.5 text-[0.95rem] transition-opacity" style={{ opacity: at > 14 ? 1 : 0 }}>
            Prije
          </span>
          <span className="glass pointer-events-none absolute top-4 right-4 rounded-full px-4 py-1.5 text-[0.95rem] transition-opacity" style={{ opacity: at < 86 ? 1 : 0 }}>
            Poslije
          </span>
          <input
            id="prije-poslije-slajder"
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={at}
            aria-label="Pomjerite granicu između slike prije i slike poslije"
            aria-valuetext={`${Math.round(at)}% slike prije`}
            onPointerDown={(e) => {
              touched.current = true
              const r = e.currentTarget.getBoundingClientRect()
              setAt(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))
            }}
            onPointerMove={(e) => {
              if (!e.buttons) return
              const r = e.currentTarget.getBoundingClientRect()
              setAt(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)))
            }}
            onChange={(e) => {
              touched.current = true
              setAt(Number(e.target.value))
            }}
            className="peer absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y opacity-0"
          />
          <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white peer-focus-visible:bg-paint" style={{ left: `${at}%` }}>
            <span className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-white text-ink shadow-[0_8px_30px_rgb(0_0_0/0.5)]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" />
              </svg>
            </span>
          </div>
        </div>
      </div>
      <div className="wrap mt-6 grid gap-x-12 gap-y-3 md:grid-cols-[1fr_1fr_auto]">
        <p>
          <span className="block text-ash">Prije</span>
          {active.damage}
        </p>
        <p>
          <span className="block text-ash">Poslije</span>
          {active.work}
        </p>
        <p className="self-end text-[0.9rem] text-ash">3D prikaz postupka</p>
      </div>
    </section>
  )
}
