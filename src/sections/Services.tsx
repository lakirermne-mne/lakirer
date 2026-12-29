import { useMemo, useRef } from 'react'
import type { Paint } from '../App'
import { recipe } from '../color'
import { gsap, MOTION, useGSAP } from '../ui/motion'
import { Spot } from '../ui/primitives'

/** Linije odsjaja preko udubljenja: ispravljaju se dok skrolujete, kao kad se lim izvlači. */
function StraighteningLines() {
  const ref = useRef<SVGSVGElement>(null)
  useGSAP(
    () => {
      const paths = gsap.utils.toArray<SVGPathElement>('path')
      const draw = (depth: number) =>
        paths.forEach((p, i) => {
          const y = 14 + i * 19
          let d = ''
          for (let x = 0; x <= 800; x += 16) {
            const bump = Math.exp(-(((x - 470) / 105) ** 2) - ((y - 118) / 62) ** 2)
            const wave = Math.sin(x * 0.045 + i) * 5 * bump
            d += `${x ? 'L' : 'M'}${x} ${(y + depth * (bump * (y < 118 ? 42 : -30) + wave)).toFixed(1)}`
          }
          p.setAttribute('d', d)
        })
      draw(0.12)
      gsap.matchMedia().add(MOTION, () => {
        const s = { v: 1 }
        gsap.to(s, { v: 0, ease: 'none', onUpdate: () => draw(s.v), scrollTrigger: { trigger: ref.current, start: 'top 85%', end: 'top 25%', scrub: 0.6 } })
        draw(1)
      })
    },
    { scope: ref },
  )
  return (
    <svg ref={ref} viewBox="0 0 800 240" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} fill="none" stroke={i % 4 === 1 ? 'var(--paint)' : '#6d7078'} strokeWidth={i % 4 === 1 ? 2.4 : 1.2} />
      ))}
    </svg>
  )
}

/** Kapljice na zaštićenom laku */
function Beads() {
  const drops = useMemo(() => {
    let seed = 11
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const out: { x: number; y: number; r: number }[] = []
    for (let i = 0; i < 900 && out.length < 95; i++) {
      const r = 2.5 + rnd() ** 3 * 17
      const x = rnd() * 400
      const y = rnd() * 260
      if (out.every((o) => Math.hypot(o.x - x, o.y - y) > o.r + r + 2.5)) out.push({ x, y, r })
    }
    return out
  }, [])
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <linearGradient id="lak" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2c2f35" />
          <stop offset="0.45" stopColor="#0d0e10" />
          <stop offset="0.62" stopColor="#3b3f47" />
          <stop offset="1" stopColor="#0a0b0c" />
        </linearGradient>
        <radialGradient id="kap" cx="0.62" cy="0.7" r="0.75">
          <stop offset="0" stopColor="#c9ced8" stopOpacity="0.62" />
          <stop offset="0.55" stopColor="#4c5058" stopOpacity="0.55" />
          <stop offset="1" stopColor="#050506" stopOpacity="0.9" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="url(#lak)" />
      {drops.map((d, i) => (
        <g key={i}>
          <ellipse cx={d.x + d.r * 0.18} cy={d.y + d.r * 0.28} rx={d.r} ry={d.r * 0.96} fill="#000" opacity="0.5" />
          <circle cx={d.x} cy={d.y} r={d.r} fill="url(#kap)" />
          <ellipse cx={d.x - d.r * 0.34} cy={d.y - d.r * 0.4} rx={d.r * 0.24} ry={d.r * 0.15} fill="#fff" opacity="0.92" transform={`rotate(-38 ${d.x - d.r * 0.34} ${d.y - d.r * 0.4})`} />
        </g>
      ))}
    </svg>
  )
}

function Mix({ paint }: { paint: Paint }) {
  return (
    <div className="mt-6">
      <div
        className="h-24 rounded-2xl transition-[background-color] duration-1000"
        style={{ backgroundColor: paint.hex, backgroundImage: 'linear-gradient(115deg, rgb(255 255 255 / 0.02) 30%, rgb(255 255 255 / 0.42) 46%, rgb(255 255 255 / 0.04) 60%)', boxShadow: 'inset 0 0 0 1px rgb(255 255 255 / 0.16)' }}
      />
      <p className="mt-3 text-[0.95rem] text-ash">
        Iz Vašeg studija: <span className="text-silver">{paint.name}</span>
      </p>
      <ul className="mt-4 grid gap-2.5">
        {recipe(paint.hex).map((p) => (
          <li key={p.name} className="grid grid-cols-[4.200rem_1fr_2.800rem] items-center gap-3 text-[0.95rem]">
            <span className="text-ash">{p.name}</span>
            <span className="h-2 overflow-hidden rounded-full bg-[#26282d]">
              <span className="block h-full rounded-full transition-[width] duration-1000 ease-out" style={{ width: `${p.v}%`, background: p.tone }} />
            </span>
            <span className="text-right tabular-nums">{Math.round(p.v)}%</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const Copy = ({ title, children }: { title: string; children: string }) => (
  <>
    <h3 className="display text-[clamp(1.45rem,2.3vw,2rem)] leading-[1.080]">{title}</h3>
    <p className="mt-3 max-w-[52ch] text-[#c3c5cb]">{children}</p>
  </>
)

export function Services({ paint }: { paint: Paint }) {
  return (
    <section id="usluge" className="py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <h2 data-title className="display h2 mb-10 max-w-[17ch] lg:mb-14">
          Od iskrivljenog lima do završnog sjaja.
        </h2>
        <div className="grid gap-4 lg:grid-cols-6">
          <Spot className="lg:col-span-4">
            <div className="relative h-56 sm:h-72">
              <StraighteningLines />
              <div className="absolute inset-0 bg-gradient-to-t from-coal to-transparent to-45%" />
            </div>
            <div className="p-6 pt-2 sm:p-8 sm:pt-2">
              <Copy title="Auto-limarija i izvlačenje na šablonu">Karoserija se izvlači do fabričkih mjera, a lim ravna dok odsjaj preko panela ne postane prava linija.</Copy>
            </div>
          </Spot>
          <Spot className="lg:col-span-2">
            <div className="flex h-full flex-col p-6 sm:p-8">
              <Copy title="Kompjutersko miksanje boja">Boja se miksa prema stvarnom laku na vozilu, sa svim godinama sunca, a ne samo prema fabričkoj šifri.</Copy>
              <div className="mt-auto">
                <Mix paint={paint} />
              </div>
            </div>
          </Spot>
          <Spot className="lg:col-span-2">
            <div className="relative h-60 overflow-hidden">
              <Beads />
              <div className="absolute inset-0 bg-gradient-to-t from-coal to-transparent to-40%" />
            </div>
            <div className="p-6 pt-2 sm:p-8 sm:pt-2">
              <Copy title="Poliranje i keramička zaštita">Korekcija uklanja tragove pranja i sitne ogrebotine. Keramika zatim čuva sjaj i odbija vodu i prljavštinu.</Copy>
            </div>
          </Spot>
          <Spot className="lg:col-span-4">
            <div className="relative h-60 overflow-hidden sm:h-80">
              <img data-drift="5" src="./stills/komora.webp" width={1600} height={1000} loading="lazy" alt="Sivi automobil pod svjetlima u komori" className="absolute inset-x-0 -top-[12%] h-[124%] w-full object-cover object-[50%_60%]" />
              <div className="absolute inset-0 bg-gradient-to-t from-coal to-transparent to-45%" />
            </div>
            <div className="p-6 pt-2 sm:p-8 sm:pt-2">
              <Copy title="Lakiranje u profesionalnoj komori">Pojedinačni panel ili cijelo vozilo. Sjaj, metalik, mat i perla, sa istom debljinom i dubinom laka od branika do branika.</Copy>
            </div>
          </Spot>
          <Spot className="lg:col-span-6">
            <div className="grid h-full md:grid-cols-2">
              <div className="self-center p-6 sm:p-8 lg:p-12">
                <Copy title="Sanacija štete od grada">Gdje je lak ostao čitav, udubljenja se izvlače bez farbanja i originalni lak ostaje na vozilu. Gdje je pukao, panel se lakira do kraja.</Copy>
              </div>
              <div className="relative min-h-64 md:min-h-88">
                <img src="./stills/grad-prije.webp" width={1600} height={1000} loading="lazy" alt="Plava hauba sa udubljenjima od grada" className="absolute inset-0 size-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-coal to-transparent to-35% md:bg-gradient-to-r" />
              </div>
            </div>
          </Spot>
        </div>
      </div>
    </section>
  )
}
