import { useRef, useState } from 'react'
import type { Paint } from '../App'
import { DAMAGES, EMPTY, euro, EXTRAS, lines, PARTS, priced, priceLabel, total, unpriced, type DamageId, type ExtraId, type PartId, type Selection } from '../estimate'
import { gsap, useGSAP } from '../ui/motion'
import { IconClose } from '../ui/primitives'
import { RequestForm } from './RequestForm'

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

/** Crtež je prečica za dodir i miš. Iste dijelove nude i dugmad ispod, za tastaturu i čitače ekrana. */
function Diagram({ selection, onPart, onExtra }: { selection: Selection; onPart: (id: PartId) => void; onExtra: (id: ExtraId) => void }) {
  const on = (id: ExtraId) => selection.extras.includes(id)
  const deco = 'fill-[#0b0c0e] stroke-[#33363d]'
  const panel = (id: PartId, d: string) => (
    <g key={id} className="panel" data-on={id in selection.parts || on('kompletno')} data-part={id} onClick={() => onPart(id)}>
      <title>{PARTS[id].name}</title>
      <path d={d} />
    </g>
  )
  const side = (suffix: 'l' | 'd') => (
    <>
      {[165, 481].map((y) => (
        <g key={y} className="panel" data-on={on('felne')} onClick={() => onExtra('felne')}>
          <title>Felne</title>
          <circle cx="50" cy={y} r="31" />
          <circle cx="50" cy={y} r="17" />
        </g>
      ))}
      {SIDE.map(([id, d]) => panel(`${id}${suffix}` as PartId, d))}
    </>
  )
  return (
    <svg viewBox="8 26 444 590" className="mx-auto block w-full max-w-[500px]" aria-hidden>
      <path className={deco} d="M160 222Q230 202 300 222L284 278Q230 264 176 278Z" />
      <path className={deco} d="M176 414Q230 422 284 414L296 462Q230 477 164 462Z" />
      {CENTER.map(([id, d]) => panel(id, d))}
      {side('l')}
      <g transform="translate(460 0) scale(-1 1)">{side('d')}</g>
    </svg>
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

const card = 'shadow-[inset_0_0_0_1px_#33353b] transition-shadow has-checked:bg-steel has-checked:shadow-[inset_0_0_0_2px_var(--paint)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-paint'

export function Estimator({ selection, onChange, company, onCompany, paint }: { selection: Selection; onChange: (s: Selection) => void; company: boolean; onCompany: (v: boolean) => void; paint: Paint }) {
  const [damage, setDamage] = useState<DamageId>('ogrebotina')
  const list = lines(selection)

  const toggle = (id: PartId) => {
    const parts = { ...selection.parts }
    if (parts[id]) delete parts[id]
    else parts[id] = damage
    onChange({ ...selection, parts })
  }
  const extra = (id: ExtraId) => onChange({ ...selection, extras: selection.extras.includes(id) ? selection.extras.filter((x) => x !== id) : [...selection.extras, id] })

  return (
    <section id="procjena" className="carbon border-y border-line py-[clamp(64px,10vw,150px)]">
      <div className="wrap">
        <div className="mb-9 grid gap-4 lg:mb-14 lg:grid-cols-[1fr_minmax(0,26rem)] lg:items-end">
          <h2 data-title className="display h2 max-w-[13ch]">
            Zatražite brzu procjenu.
          </h2>
          <p data-rise className="text-[#c9cad0]">
            Označite šta treba srediti i odmah vidite okvirnu cijenu. Dodajte fotografije, a Lazar Vam se javlja sa ponudom.
          </p>
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[1.050fr_1fr] lg:gap-8">
          <div data-rise className="rounded-[26px] bg-coal p-4 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-7">
            <fieldset>
              <legend className="mb-3 text-ash">Vrsta oštećenja</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {DAMAGES.map((d) => (
                  <label key={d.id} className={`block rounded-2xl px-4 py-3 ${card}`}>
                    <input type="radio" name="ostecenje" id={`ostecenje-${d.id}`} className="sr-only" checked={damage === d.id} onChange={() => setDamage(d.id)} />
                    <span className="block font-semibold">{d.name}</span>
                    <span className="block text-[0.95rem] leading-snug text-ash">{d.hint}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-7">
              <legend className="mb-4 text-ash">Oštećeni dijelovi (prednji kraj je gore)</legend>
              <Diagram selection={selection} onPart={toggle} onExtra={extra} />
              <div className="mt-5 flex flex-wrap gap-2">
                {(Object.keys(PARTS) as PartId[]).map((id) => (
                  <label key={id} className={`flex min-h-11 items-center rounded-full px-4 text-[0.95rem] text-ash has-checked:text-silver ${card}`}>
                    <input type="checkbox" id={`dio-${id}`} className="sr-only" checked={id in selection.parts} onChange={() => toggle(id)} />
                    {PARTS[id].name}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className="mb-3 text-ash">Dodatne usluge</legend>
              <div className="grid grid-cols-2 gap-2">
                {(Object.keys(EXTRAS) as ExtraId[]).map((id) => (
                  <label key={id} className={`flex min-h-18 items-center gap-3 rounded-2xl px-3 py-3 sm:px-4 ${EXTRAS[id].hint ? 'col-span-2' : ''} ${card}`}>
                    <input type="checkbox" id={`usluga-${id}`} className="size-5 shrink-0 accent-paint" checked={selection.extras.includes(id)} onChange={() => extra(id)} />
                    <span>
                      <span className="block leading-tight font-semibold">{EXTRAS[id].name}</span>
                      {EXTRAS[id].hint && <span className="mt-1 block text-[0.95rem] leading-snug text-ash">{EXTRAS[id].hint}</span>}
                      <span className="text-[0.95rem] whitespace-nowrap text-ash tabular-nums">{EXTRAS[id].price ? priceLabel(EXTRAS[id].price) : 'Cijena po dogovoru'}</span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div data-rise className="rounded-[26px] bg-coal p-4 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-ash">Okvirna cijena</p>
                <p className="display text-[clamp(2.200rem,4.200vw,3.500rem)] tabular-nums">{!list.length ? '0 €' : priced(list) ? <Amount value={total(list)} /> : 'Po dogovoru'}</p>
                {priced(list) && unpriced(list) && <p className="text-[#c9cad0]">+ {unpriced(list)}, po dogovoru</p>}
              </div>
              {list.length > 0 && (
                <button type="button" onClick={() => onChange(EMPTY)} className="-mt-2 min-h-11 shrink-0 text-[0.95rem] text-ash underline underline-offset-4 hover:text-silver">
                  Poništi sve
                </button>
              )}
            </div>
            <p className="mt-2 text-[0.95rem] leading-snug text-ash">Iznos je indikativan. Konačnu cijenu dobijate nakon pregleda uživo ili na osnovu fotografija. Novi dijelovi nijesu uračunati.</p>

            {list.length > 0 && (
              <ul className="mt-5 border-t border-line">
                {list.map((l) => {
                  const isPart = l.id in PARTS
                  return (
                    <li key={l.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-x-2 border-b border-line py-1.5">
                      <span className="min-w-0">
                        <span className="block leading-tight font-semibold">{l.name}</span>
                        {isPart && (
                          <select
                            id={`tip-${l.id}`}
                            aria-label={`Oštećenje: ${l.name}`}
                            value={selection.parts[l.id as PartId]}
                            onChange={(e) => onChange({ ...selection, parts: { ...selection.parts, [l.id]: e.target.value as DamageId } })}
                            className="-ml-1 h-11 max-w-full rounded-lg bg-transparent text-base text-ash hover:text-silver"
                          >
                            {DAMAGES.map((d) => (
                              <option key={d.id} value={d.id} className="bg-steel text-silver">
                                {d.name}
                              </option>
                            ))}
                          </select>
                        )}
                      </span>
                      <span className="whitespace-nowrap tabular-nums">{priceLabel(l.price)}</span>
                      <button type="button" aria-label={`Ukloni: ${l.name}`} onClick={() => (isPart ? toggle(l.id as PartId) : extra(l.id as ExtraId))} className="-mr-2 grid size-11 place-items-center rounded-full text-ash hover:text-silver">
                        <IconClose />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}

            <div id="zahtjev" className="mt-7 scroll-mt-24 border-t border-line pt-6">
              <RequestForm selection={selection} paint={paint} company={company} onCompany={onCompany} onDone={() => onChange(EMPTY)} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
