import { useMemo, useRef } from 'react'
import type { Paint } from '../App'
import { gsap, MOTION, useGSAP } from '../ui/motion'

const W = 720
const H = 300
const gauss = (x: number, m: number, s: number) => Math.exp(-(((x - m) / s) ** 2))

/** Približna kriva refleksije za RGB boju, od 400 do 700 nm. */
function curve(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return Array.from({ length: 61 }, (_, i) => {
    const nm = 400 + i * 5
    return 0.06 + 0.86 * Math.min(1, b * gauss(nm, 450, 48) + g * gauss(nm, 545, 46) + r / (1 + Math.exp((598 - nm) / 13)))
  })
}
const toPath = (v: number[]) => v.map((y, i) => `${i ? 'L' : 'M'}${((i / 60) * W).toFixed(1)} ${(H - 14 - y * (H - 44)).toFixed(1)}`).join('')

/** Mjerenje: recept se približava izmjerenoj krivoj dok razlika nijanse ne padne ispod praga vidljivog. */
function Spectrum({ paint }: { paint: Paint }) {
  const root = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPathElement>(null)
  const read = useRef<HTMLSpanElement>(null)
  const target = useMemo(() => curve(paint.hex), [paint.hex])

  useGSAP(
    () => {
      const draw = (e: number) => {
        line.current!.setAttribute('d', toPath(target.map((y, i) => Math.max(0.02, y + e * (0.2 * Math.sin(i * 0.21 + 0.6) + 0.07 * Math.sin(i * 0.63))))))
        read.current!.textContent = (0.3 + e * 5.8).toFixed(1).replace('.', ',')
      }
      draw(0)
      gsap.matchMedia().add(MOTION, () => {
        const s = { e: 1 }
        draw(1)
        gsap.to(s, { e: 0, duration: 2.6, ease: 'elastic.out(1, 0.55)', onUpdate: () => draw(s.e), scrollTrigger: { trigger: root.current, start: 'top 72%', once: true } })
      })
    },
    { scope: root, dependencies: [target], revertOnUpdate: true },
  )

  return (
    <div ref={root} className="flex h-full flex-col">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <p>
          <span className="block text-ash">Razlika nijanse (ΔE)</span>
          <span ref={read} className="display text-[clamp(2.800rem,5vw,4.400rem)] tabular-nums" />
        </p>
        <ul className="grid gap-1 text-[0.95rem]">
          <li className="flex items-center gap-2.5">
            <span className="h-0.5 w-7 bg-silver" /> Lak na vozilu
          </li>
          <li className="flex items-center gap-2.5">
            <span className="h-0.5 w-7 bg-paint" /> Recept iz baze
          </li>
        </ul>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="mt-5 min-h-52 w-full flex-1" role="img" aria-label={`Krive refleksije: ${paint.name} i recept se poklapaju`}>
        {[0.25, 0.5, 0.75].map((f) => (
          <path key={f} d={`M0 ${H * f}H${W}`} stroke="#2a2b30" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={toPath(target)} fill="none" stroke="#ecedee" strokeWidth="5" opacity="0.32" vectorEffect="non-scaling-stroke" />
        <path ref={line} fill="none" stroke="var(--paint)" strokeWidth="2.500" vectorEffect="non-scaling-stroke" />
      </svg>
      <div aria-hidden className="mt-2 h-1.5 rounded-full opacity-80" style={{ background: 'linear-gradient(90deg,#4b2bbd,#2a62e8 18%,#17b3a5 34%,#3fb84a 48%,#e6d22c 62%,#ee7b22 74%,#d42a22 88%,#8a1414)' }} />
      <p className="mt-3 text-[0.95rem] text-ash">Prikaz principa mjerenja na boji iz studija: {paint.name}</p>
    </div>
  )
}

/** Vazduh ulazi kroz stropni filter, spušta se niz vozilo i izlazi kroz pod. */
function Airflow() {
  const car = 'M58 142C66 130 82 126 104 124C124 108 146 100 172 100C200 100 220 110 236 123C262 125 284 130 292 144L290 154H60Z'
  const flow = Array.from({ length: 13 }, (_, i) => {
    const x = 34 + i * 23.5
    const push = (x - 175) * 0.42
    const hits = x > 70 && x < 282
    return hits ? `M${x} 34C${x} 72 ${x + push * 0.4} 84 ${x < 175 ? 50 - (175 - x) * 0.12 : 300 + (x - 175) * 0.12} 132V178` : `M${x} 34V178`
  })
  return (
    <svg viewBox="0 0 350 200" className="size-full" aria-hidden>
      <rect x="20" y="16" width="310" height="12" rx="3" fill="#33363d" />
      {Array.from({ length: 30 }, (_, i) => (
        <path key={i} d={`M${26 + i * 10.200} 17l5 10`} stroke="#7d8089" />
      ))}
      {flow.map((d, i) => (
        <path key={i} data-air d={d} fill="none" stroke="#9fb6c9" strokeWidth="1.600" strokeLinecap="round" strokeDasharray="10 14" opacity="0.75" />
      ))}
      <path d={car} fill="#0b0c0e" stroke="#a2a4ab" strokeWidth="1.500" />
      <circle cx="104" cy="153" r="14" fill="#0b0c0e" stroke="#a2a4ab" strokeWidth="1.500" />
      <circle cx="246" cy="153" r="14" fill="#0b0c0e" stroke="#a2a4ab" strokeWidth="1.500" />
      <path d="M20 184H330" stroke="#5c5f67" strokeWidth="5" strokeDasharray="12 6" />
    </svg>
  )
}

/** Lampa prelazi preko panela, a lak iza nje ostaje sjajan. */
function Curing() {
  return (
    <svg viewBox="0 0 350 200" className="size-full" aria-hidden>
      <defs>
        <linearGradient id="ir" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff5a2c" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ff5a2c" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="uv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c5cff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#7c5cff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M20 168C90 146 260 146 330 168V182H20Z" fill="#24262b" />
      <path d="M20 168C90 146 260 146 330 168" fill="none" stroke="#c9ccd3" strokeWidth="2.500" />
      <g data-lamp>
        <path d="M66 52H146L160 158H52Z" fill="url(#ir)" />
        <path d="M158 52H198L206 154H150Z" fill="url(#uv)" />
        <rect x="58" y="30" width="148" height="20" rx="6" fill="#33363d" />
        <rect x="66" y="45" width="80" height="6" rx="3" fill="#ff7a4d" />
        <rect x="158" y="45" width="40" height="6" rx="3" fill="#9a82ff" />
        <path d="M132 30V8" stroke="#5c5f67" strokeWidth="5" />
      </g>
    </svg>
  )
}

const LAYERS = [
  ['Bezbojni lak', '#dfe3ea', 0.38],
  ['Baza u boji', 'var(--paint)', 1],
  ['Podloga', '#8d9096', 1],
  ['Lim', '#43464d', 1],
] as const
function Layers() {
  return (
    <svg viewBox="0 0 350 200" className="size-full" aria-hidden>
      {[...LAYERS].reverse().map(([name, fill, opacity], r) => {
        const y = 150 - r * 38
        return (
          <g key={name} data-layer>
            <path d={`M18 ${y}L104 ${y - 30}L214 ${y - 8}L128 ${y + 24}Z`} fill={fill} fillOpacity={opacity} stroke="#fff" strokeOpacity="0.35" />
            <path d={`M216 ${y - 8}H236`} stroke="#5c5f67" />
            <text x="243" y={y - 3} fill="#d4d5da" fontSize="15">
              {name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

const CARDS = [
  { title: 'Komora sa filtriranim vazduhom', text: 'Termolakirerska komora kontroliše temperaturu i protok vazduha. Filteri zadržavaju prašinu prije nego što stigne do svježeg laka.', art: Airflow },
  { title: 'IR i UV-LED sušenje', text: 'Infracrveno zračenje suši sloj iznutra ka površini. UV-LED za kratko vrijeme očvršćava materijale predviđene za tu tehnologiju.', art: Curing },
  { title: 'Sistemi po OEM standardu', text: 'Premijum baze na vodi i bezbojni lakovi sa manje isparenja, naneseni redom i u debljini koju propisuje proizvođač.', art: Layers },
]

export function Technology({ paint }: { paint: Paint }) {
  const root = useRef<HTMLElement>(null)
  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        const live = (trigger: string) => ({ trigger, start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' })
        gsap.to('[data-air]', { strokeDashoffset: -48, duration: 1.7, ease: 'none', repeat: -1, scrollTrigger: live('[data-air]') })
        gsap.fromTo('[data-lamp]', { x: -26 }, { x: 112, duration: 4.5, ease: 'sine.inOut', yoyo: true, repeat: -1, scrollTrigger: live('[data-lamp]') })
        gsap.from('[data-layer]', { y: (i) => i * 34, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: '[data-layer]', start: 'top 85%', once: true } })
      })
    },
    { scope: root },
  )
  return (
    <section ref={root} id="tehnologija" className="border-t border-line bg-coal py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <h2 className="mb-10 lg:mb-14">
          <span className="mb-4 block text-lg text-ash">Tehnologija i standardi</span>
          <span data-title className="display h2 block max-w-[17ch]">
            Uređaj izmjeri nijansu. Majstor je potvrdi.
          </span>
        </h2>
        <div className="grid items-stretch gap-10 lg:grid-cols-[1fr_1.350fr] lg:gap-16">
          <div data-rise className="self-center">
            <h3 className="display text-[clamp(1.600rem,2.800vw,2.400rem)] leading-[1.080]">Digitalni spektrofotometar</h3>
            <p className="mt-4 max-w-[46ch] text-[#c9cad0]">Uređaj očitava lak na vozilu iz više uglova. Softver sa AI podrškom zatim u cloud bazi fabričkih (OEM) formula nalazi recept najbliži stvarnoj boji, sa efektom metalika i perle.</p>
            <p className="mt-4 max-w-[46ch] text-[#c9cad0]">Recept se provjerava na probnoj pločici, uz samo vozilo. Tek kad se nijansa poklopi, boja ide u komoru.</p>
          </div>
          <div data-rise className="carbon min-h-[420px] rounded-[26px] p-5 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-8">
            <Spectrum paint={paint} />
          </div>
        </div>
        <div className="mt-14 grid gap-x-8 gap-y-12 border-t border-line pt-10 lg:mt-20 lg:grid-cols-3 lg:gap-x-14">
          {CARDS.map(({ title, text, art: Art }) => (
            <div key={title} data-rise className="sm:max-lg:grid sm:max-lg:grid-cols-[280px_1fr] sm:max-lg:items-center sm:max-lg:gap-x-10">
              <div className="mx-auto mb-6 aspect-[7/4] w-full max-w-[420px] sm:max-lg:mb-0">
                <Art />
              </div>
              <div>
                <h3 className="text-[1.300rem] leading-tight font-semibold">{title}</h3>
                <p className="mt-2.5 max-w-[48ch] text-[#c3c5cb]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
