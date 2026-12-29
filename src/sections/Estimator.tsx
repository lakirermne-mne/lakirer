import { useRef, useState, type KeyboardEvent } from 'react'
import { DAMAGES, EMPTY, euro, EXTRAS, lines, PARTS, summary, total, type DamageId, type ExtraId, type PartId, type Selection } from '../estimate'
import { copy, viber, whatsapp } from '../links'
import { gsap, useGSAP } from '../ui/motion'
import { Button, IconClose, IconWhatsApp } from '../ui/primitives'

const CENTER: [PartId, string][] = [
  ['prednji-branik', 'M150 92Q158 42 230 36Q302 42 310 92Q230 64 150 92Z'],
  ['hauba', 'M153 102Q230 75 307 102L301 212Q230 192 159 212Z'],
  ['krov', 'M178 288Q230 276 282 288L283 404Q230 412 177 404Z'],
  ['gepek', 'M163 472Q230 487 297 472L301 540Q230 557 159 540Z'],
  ['zadnji-branik', 'M155 550Q230 568 305 550L298 584Q230 614 162 584Z'],
]
const SIDE: [string, string][] = [
  ['krilo-p', 'M138 106Q98 98 72 114L62 129A38 38 0 0 1 62 201L62 214L144 214Z'],
  ['vrata-p', 'M62 223L144 223L151 316L62 316Z'],
  ['vrata-z', 'M62 325L151 325L149 414L62 414Z'],
  ['krilo-z', 'M62 423L149 423L143 522Q112 542 74 534L62 517A38 38 0 0 0 62 445Z'],
]

function Diagram({ selection, onToggle }: { selection: Selection; onToggle: (id: PartId) => void }) {
  const [hover, setHover] = useState<PartId | null>(null)
  const full = selection.extras.includes('kompletno')
  const panel = (id: PartId, d: string) => (
    <g
      key={id}
      role="checkbox"
      tabIndex={0}
      aria-checked={id in selection.parts}
      aria-label={PARTS[id].name}
      className="panel"
      onClick={() => onToggle(id)}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(id)}
      onPointerLeave={() => setHover(null)}
      onKeyDown={(e: KeyboardEvent) => {
        if (e.key !== ' ' && e.key !== 'Enter') return
        e.preventDefault()
        onToggle(id)
      }}
    >
      <path d={d} />
    </g>
  )
  const deco = 'fill-[#0b0c0e] stroke-[#33363d]'
  const side = (suffix: 'l' | 'd') => (
    <>
      <circle cx="52" cy="165" r="30" className={deco} />
      <circle cx="52" cy="165" r="17" className={deco} />
      <circle cx="52" cy="481" r="30" className={deco} />
      <circle cx="52" cy="481" r="17" className={deco} />
      {SIDE.map(([id, d]) => panel(`${id}${suffix}` as PartId, d))}
    </>
  )
  return (
    <div className="relative">
      <svg viewBox="8 22 444 604" className="mx-auto block w-full max-w-[520px]" role="group" aria-label="Dijelovi automobila, pogled odozgo sa razvijenim bokovima">
        <g>
          <path className={deco} d="M160 222Q230 202 300 222L284 278Q230 264 176 278Z" />
          <path className={deco} d="M176 414Q230 422 284 414L296 462Q230 477 164 462Z" />
          {full && <rect x="8" y="22" width="444" height="604" rx="40" fill="var(--paint)" opacity="0.07" />}
          {CENTER.map(([id, d]) => panel(id, d))}
          <g>{side('l')}</g>
          <g transform="translate(460 0) scale(-1 1)">{side('d')}</g>
        </g>
      </svg>
      <p aria-hidden className="mt-3 min-h-7 text-center text-ash">
        {hover ? PARTS[hover].name : 'Prednji kraj je gore. Dodirnite oštećene dijelove.'}
      </p>
    </div>
  )
}

function Amount({ value }: { value: [number, number] }) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef({ a: 0, b: 0 })
  useGSAP(() => {
    gsap.to(shown.current, {
      a: value[0],
      b: value[1],
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.7,
      ease: 'power3.out',
      overwrite: true,
      onUpdate: () => {
        if (ref.current) ref.current.textContent = euro([Math.round(shown.current.a), Math.round(shown.current.b) || 1])
      },
    })
  }, [value[0], value[1]])
  return (
    <>
      <span ref={ref} aria-hidden />
      <span className="sr-only" role="status">
        {euro(value)}
      </span>
    </>
  )
}

export function Estimator({ selection, onChange }: { selection: Selection; onChange: (s: Selection) => void }) {
  const [damage, setDamage] = useState<DamageId>('ogrebotina')
  const [copied, setCopied] = useState(false)
  const list = lines(selection)
  const sum = total(list)
  const message = `Zdravo Lazare, tražim procjenu preko sajta:\n${summary(selection)}\n\nMogu poslati fotografije ovdje.`

  const toggle = (id: PartId) => {
    const parts = { ...selection.parts }
    if (parts[id]) delete parts[id]
    else parts[id] = damage
    onChange({ ...selection, parts })
  }
  const extra = (id: ExtraId) => onChange({ ...selection, extras: selection.extras.includes(id) ? selection.extras.filter((x) => x !== id) : [...selection.extras, id] })

  return (
    <section id="procjena" className="carbon border-y border-line py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <div className="mb-10 grid gap-5 lg:mb-14 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-end">
          <h2 data-title className="display h2 max-w-[15ch]">
            Označite štetu. Cijenu vidite odmah.
          </h2>
          <p data-rise className="text-[#c9cad0]">
            Izaberite vrstu oštećenja i dodirnite dijelove na crtežu. Raspon pošaljite Lazaru jednim dodirom.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.080fr_1fr] lg:gap-8">
          <div data-rise className="rounded-[26px] bg-coal p-4 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-7">
            <fieldset>
              <legend className="mb-3 text-ash">Vrsta oštećenja</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {DAMAGES.map((d) => (
                  <label key={d.id} className="block rounded-2xl p-4 shadow-[inset_0_0_0_1px_#33353b] transition-shadow has-checked:bg-steel has-checked:shadow-[inset_0_0_0_2px_var(--paint)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paint">
                    <input type="radio" name="ostecenje" id={`ostecenje-${d.id}`} className="sr-only" checked={damage === d.id} onChange={() => setDamage(d.id)} />
                    <span className="block font-semibold">{d.name}</span>
                    <span className="block text-[0.95rem] leading-snug text-ash">{d.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="mt-7">
              <Diagram selection={selection} onToggle={toggle} />
            </div>
          </div>

          <div data-rise className="flex flex-col rounded-[26px] bg-coal p-4 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-7">
            <p className="mb-3 text-ash">Cijelo vozilo</p>
            <div className="grid gap-2">
              {(Object.keys(EXTRAS) as ExtraId[]).map((id) => (
                <label key={id} className="flex min-h-14 items-center gap-3.5 rounded-2xl px-4 shadow-[inset_0_0_0_1px_#33353b] transition-shadow has-checked:bg-steel has-checked:shadow-[inset_0_0_0_2px_var(--paint)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paint">
                  <input type="checkbox" id={`usluga-${id}`} className="size-5 accent-paint" checked={selection.extras.includes(id)} onChange={() => extra(id)} />
                  <span className="font-semibold">{EXTRAS[id].name}</span>
                  <span className="ml-auto whitespace-nowrap text-ash tabular-nums">{euro(EXTRAS[id].price)}</span>
                </label>
              ))}
            </div>

            <div className="mt-7 flex items-baseline justify-between gap-4">
              <p className="text-ash">Vaš izbor</p>
              {list.length > 0 && (
                <button type="button" onClick={() => onChange(EMPTY)} className="min-h-11 text-[0.95rem] text-ash underline underline-offset-4 hover:text-silver">
                  Poništi sve
                </button>
              )}
            </div>
            {list.length === 0 ? (
              <p className="border-t border-line py-6 text-[#c9cad0]">Još ništa nije označeno. Dodirnite dio na crtežu ili izaberite uslugu za cijelo vozilo.</p>
            ) : (
              <ul className="border-t border-line">
                {list.map((l) => {
                  const isPart = l.id in PARTS
                  return (
                    <li key={l.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-3 border-b border-line py-2">
                      <span className="min-w-0 font-semibold">{l.name}</span>
                      <span className="whitespace-nowrap tabular-nums">{euro(l.price)}</span>
                      <button type="button" aria-label={`Ukloni: ${l.name}`} onClick={() => (isPart ? toggle(l.id as PartId) : extra(l.id as ExtraId))} className="-mr-2 grid size-11 place-items-center rounded-full text-ash hover:text-silver">
                        <IconClose />
                      </button>
                      {isPart && (
                        <select
                          id={`tip-${l.id}`}
                          aria-label={`Oštećenje: ${l.name}`}
                          value={selection.parts[l.id as PartId]}
                          onChange={(e) => onChange({ ...selection, parts: { ...selection.parts, [l.id]: e.target.value as DamageId } })}
                          className="col-span-3 -mt-1 h-11 w-fit rounded-lg bg-transparent pr-2 text-base text-ash hover:text-silver"
                        >
                          {DAMAGES.map((d) => (
                            <option key={d.id} value={d.id} className="bg-steel text-silver">
                              {d.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}

            <div className="mt-auto pt-7">
              <p className="text-ash">Okvirna cijena</p>
              <p className="display text-[clamp(2.2rem,4.4vw,3.6rem)] tabular-nums">{list.length ? <Amount value={sum} /> : '0 €'}</p>
              <p className="mt-2 mb-5 text-[0.95rem] leading-snug text-ash">Raspon je okviran. Konačnu cijenu dobijate nakon pregleda, prije početka rada. Novi dijelovi nijesu uračunati.</p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Button look="paint" className="sm:col-span-2" disabled={!list.length} onClick={() => open(whatsapp(message), '_blank', 'noopener')}>
                  <IconWhatsApp /> Pošalji na WhatsApp
                </Button>
                <Button
                  look="ghost"
                  disabled={!list.length}
                  onClick={async () => {
                    setCopied(await copy(message))
                    location.href = viber
                  }}
                >
                  Otvori Viber
                </Button>
                {list.length ? (
                  <Button look="ghost" href="#kontakt">
                    Dodaj u zahtjev
                  </Button>
                ) : (
                  <Button look="ghost" disabled>
                    Dodaj u zahtjev
                  </Button>
                )}
              </div>
              <p role="status" className="mt-3 min-h-6 text-[0.95rem] text-[#c9cad0]">
                {copied && 'Procjena je kopirana. Zalijepite je u Viber razgovor.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
