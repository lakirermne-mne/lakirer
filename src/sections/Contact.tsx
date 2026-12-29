import { useEffect, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from 'react'
import type { Paint } from '../App'
import { BUSINESS, FINISHES } from '../config'
import { summary, type Selection } from '../estimate'
import { directions, mapEmbed, tel, whatsapp } from '../links'
import { Button, Segmented, IconArrow, IconCamera, IconClose, IconPhone, IconPin, IconWhatsApp } from '../ui/primitives'

const MAX_FILES = 6
const MAX_MB = 12
type Photo = { file: File; url: string }
type Errors = Partial<Record<'ime' | 'telefon' | 'firma' | 'vozilo' | 'slike', string>>

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const showDate = (v: string) => v.split('-').reverse().join('.') + '.'
const countPhotos = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? `${n} fotografiju` : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? `${n} fotografije` : `${n} fotografija`)

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[0.98rem]">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-greska`} className="mt-1.5 text-[0.95rem] text-[#ff9a90]">
          {error}
        </p>
      )}
    </div>
  )
}

export function Contact({ company, onCompany, selection, paint, onClear }: { company: boolean; onCompany: (v: boolean) => void; selection: Selection; paint: Paint; onClear: () => void }) {
  const form = useRef<HTMLFormElement>(null)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [over, setOver] = useState(false)
  const [withPaint, setWithPaint] = useState(false)
  const [state, setState] = useState<{ kind: 'idle' | 'sending' | 'failed' } | { kind: 'whatsapp'; url: string } | { kind: 'sent' }>({ kind: 'idle' })
  const estimate = summary(selection)
  const all = useRef<Photo[]>([])
  useEffect(() => {
    all.current = photos
  }, [photos])
  useEffect(() => () => all.current.forEach((p) => URL.revokeObjectURL(p.url)), [])

  const add = (files: FileList | null) => {
    if (!files) return
    const images = [...files].filter((f) => f.type.startsWith('image/') || /\.(heic|heif)$/i.test(f.name))
    const ok = images.filter((f) => f.size <= MAX_MB * 1024 * 1024)
    const room = ok.slice(0, MAX_FILES - photos.length)
    const problem =
      images.length < files.length ? 'Možete dodati samo fotografije.' : ok.length < images.length ? `Fotografija može imati najviše ${MAX_MB} MB.` : room.length < ok.length ? `Najviše ${MAX_FILES} fotografija.` : undefined
    setErrors((e) => ({ ...e, slike: problem }))
    setPhotos([...photos, ...room.map((file) => ({ file, url: URL.createObjectURL(file) }))])
  }
  const remove = (p: Photo) => {
    URL.revokeObjectURL(p.url)
    setPhotos(photos.filter((x) => x !== p))
  }

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const next: Errors = {}
    if (!get('ime')) next.ime = 'Upišite ime i prezime.'
    if (get('telefon').replace(/\D/g, '').length < 8) next.telefon = 'Upišite cijeli broj telefona, npr. 067 123 456.'
    if (company && !get('firma')) next.firma = 'Upišite naziv firme.'
    if (!get('vozilo')) next.vozilo = company ? 'Upišite koja vozila su u pitanju.' : 'Upišite marku i model vozila.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      form.current?.querySelector<HTMLElement>(`#${first}`)?.focus()
      return
    }

    const finish = FINISHES.find((f) => f.id === paint.finish)!.name.toLowerCase()
    const text = [
      company ? 'Zdravo Lazare, tražim ponudu za vozni park preko sajta.' : 'Zdravo Lazare, tražim termin preko sajta.',
      '',
      `Ime: ${get('ime')}`,
      `Telefon: ${get('telefon')}`,
      company && `Firma: ${get('firma')}`,
      company && get('broj-vozila') !== '' && `Broj vozila: ${get('broj-vozila')}`,
      `${company ? 'Vozila' : 'Vozilo'}: ${get('vozilo')}`,
      get('datum') !== '' && `Željeni datum: ${showDate(get('datum'))}`,
      withPaint && `Željena boja: ${paint.name} (${paint.hex.toUpperCase()}), ${finish}`,
      get('opis') !== '' && `Opis: ${get('opis')}`,
      estimate !== '' && `\nProcjena sa sajta:\n${estimate}`,
      photos.length > 0 && `\nŠaljem i ${countPhotos(photos.length)}.`,
    ]
      .filter((l) => l !== false)
      .join('\n')

    if (!BUSINESS.formEndpoint) {
      const url = whatsapp(text)
      window.open(url, '_blank', 'noopener')
      setState({ kind: 'whatsapp', url })
      return
    }
    setState({ kind: 'sending' })
    try {
      const body = new FormData()
      body.set('poruka', text)
      photos.forEach((p) => body.append('fotografije', p.file))
      const res = await fetch(BUSINESS.formEndpoint, { method: 'POST', body, headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(String(res.status))
      setState({ kind: 'sent' })
    } catch {
      setState({ kind: 'failed' })
    }
  }

  const files = photos.map((p) => p.file)
  const canShare = files.length > 0 && typeof navigator.canShare === 'function' && navigator.canShare({ files })
  const drop = (e: DragEvent) => {
    e.preventDefault()
    setOver(false)
    add(e.dataTransfer.files)
  }
  const reset = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.url))
    setPhotos([])
    onClear()
    setState({ kind: 'idle' })
  }
  const err = (id: keyof Errors) => ({ 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `${id}-greska` : undefined })

  return (
    <section id="kontakt" className="py-[clamp(72px,10vw,150px)]">
      <div className="wrap">
        <h2 data-title className="display h2 mb-10 max-w-[20ch] lg:mb-14">
          Pošaljite sliku. Dobijate procjenu i termin.
        </h2>
        <div className="grid gap-6 lg:grid-cols-[1.150fr_1fr] lg:gap-8">
          <div data-rise className="rounded-[26px] bg-coal p-5 shadow-[inset_0_0_0_1px_#2a2b30] sm:p-8">
            {state.kind === 'whatsapp' || state.kind === 'sent' ? (
              <div role="status" className="grid h-full content-center gap-5 py-10">
                <h3 className="display text-[clamp(1.7rem,3vw,2.6rem)]">{state.kind === 'sent' ? 'Zahtjev je poslat.' : 'Poruka je spremna u WhatsAppu.'}</h3>
                <p className="max-w-[46ch] text-[#c9cad0]">
                  {state.kind === 'sent'
                    ? 'Javićemo se na broj koji ste ostavili.'
                    : photos.length
                      ? `Pošaljite je, pa u isti razgovor dodajte ${countPhotos(photos.length)}. WhatsApp ne dozvoljava da ih sajt priloži umjesto Vas.`
                      : 'Još samo pritisnite „Pošalji“ u razgovoru koji se otvorio.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  {state.kind === 'whatsapp' && (
                    <Button look="paint" href={state.url} target="_blank" rel="noopener">
                      <IconWhatsApp /> Otvori ponovo
                    </Button>
                  )}
                  {state.kind === 'whatsapp' && canShare && (
                    <Button look="ghost" onClick={() => navigator.share({ files }).catch(() => {})}>
                      <IconCamera /> Podijeli fotografije
                    </Button>
                  )}
                  <Button look="ghost" onClick={reset}>
                    Novi zahtjev
                  </Button>
                </div>
              </div>
            ) : (
              <form
                ref={form}
                noValidate
                onSubmit={submit}
                onInput={(e) => {
                  const id = (e.target as HTMLElement).id as keyof Errors
                  if (id !== 'slike' && errors[id]) setErrors((old) => ({ ...old, [id]: undefined }))
                }}
                className="grid gap-5">
                <Segmented
                  label="Ko šalje zahtjev"
                  stretch
                  options={[
                    { id: 'privatno', name: 'Privatno vozilo' },
                    { id: 'firma', name: 'Firma ili flota' },
                  ]}
                  value={company ? 'firma' : 'privatno'}
                  onChange={(v) => {
                    onCompany(v === 'firma')
                    setErrors({})
                  }}
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="ime" label="Ime i prezime" error={errors.ime}>
                    <input id="ime" name="ime" autoComplete="name" className="field" {...err('ime')} />
                  </Field>
                  <Field id="telefon" label="Telefon" error={errors.telefon}>
                    <input id="telefon" name="telefon" type="tel" inputMode="tel" autoComplete="tel" placeholder="067 123 456" className="field" {...err('telefon')} />
                  </Field>
                  {company && (
                    <>
                      <Field id="firma" label="Naziv firme" error={errors.firma}>
                        <input id="firma" name="firma" autoComplete="organization" className="field" {...err('firma')} />
                      </Field>
                      <Field id="broj-vozila" label="Broj vozila">
                        <input id="broj-vozila" name="broj-vozila" type="number" inputMode="numeric" min={1} className="field" />
                      </Field>
                    </>
                  )}
                  <Field id="vozilo" label={company ? 'Vozila' : 'Vozilo'} error={errors.vozilo}>
                    <input id="vozilo" name="vozilo" placeholder={company ? 'Kombi i putnička vozila' : 'Golf 7, 2016, siva'} className="field" {...err('vozilo')} />
                  </Field>
                  <Field id="datum" label="Kada Vam odgovara">
                    <input id="datum" name="datum" type="date" min={today()} className="field" />
                  </Field>
                </div>
                <Field id="opis" label="Šta se desilo">
                  <textarea id="opis" name="opis" rows={3} placeholder="Udarac na parkingu, zadnja lijeva vrata" className="field resize-y" />
                </Field>

                <div>
                  <label
                    htmlFor="slike"
                    onDragOver={(e) => {
                      e.preventDefault()
                      setOver(true)
                    }}
                    onDragLeave={() => setOver(false)}
                    onDrop={drop}
                    className={`flex min-h-20 items-center gap-4 rounded-xl border border-dashed px-5 py-4 transition-colors has-focus-visible:border-paint ${over ? 'border-paint bg-steel' : 'border-[#4a4d55] hover:border-ash'}`}
                  >
                    <IconCamera />
                    <span>
                      <span className="block font-semibold">Dodajte fotografije oštećenja</span>
                      <span className="block text-[0.95rem] text-ash">Do {MAX_FILES} slika, izbliza i iz daljine</span>
                    </span>
                    <input
                      id="slike"
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={(e) => {
                        add(e.target.files)
                        e.target.value = ''
                      }}
                    />
                  </label>
                  {errors.slike && <p role="alert" className="mt-1.5 text-[0.95rem] text-[#ff9a90]">{errors.slike}</p>}
                  {photos.length > 0 && (
                    <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {photos.map((p) => (
                        <li key={p.url} className="relative aspect-square overflow-hidden rounded-lg bg-steel">
                          <img src={p.url} alt={p.file.name} className="size-full object-cover" />
                          <button type="button" aria-label={`Ukloni fotografiju ${p.file.name}`} onClick={() => remove(p)} className="absolute top-0 right-0 grid size-11 place-items-center">
                            <span className="grid size-7 place-items-center rounded-full bg-ink/85 [&_svg]:size-4">
                              <IconClose />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <label className="flex min-h-11 items-center gap-3">
                  <input id="boja-iz-studija" type="checkbox" checked={withPaint} onChange={(e) => setWithPaint(e.target.checked)} className="size-5 shrink-0 accent-paint" />
                  <span className="size-6 shrink-0 rounded-full border border-white/30" style={{ background: paint.hex }} />
                  Želim boju iz studija: {paint.name}
                </label>

                {estimate && (
                  <div className="rounded-xl bg-steel p-5">
                    <p className="mb-1 text-ash">Uz zahtjev ide i Vaša procjena</p>
                    <p className="whitespace-pre-line">{estimate}</p>
                  </div>
                )}

                <Button type="submit" look="paint" className="w-full" disabled={state.kind === 'sending'}>
                  {state.kind === 'sending' ? 'Šaljem…' : `${company ? 'Zatraži ponudu' : 'Zakaži termin'}${BUSINESS.formEndpoint ? '' : ' preko WhatsAppa'}`} <IconArrow />
                </Button>
                {state.kind === 'failed' && (
                  <p role="alert" className="text-[#ff9a90]">
                    Zahtjev nije poslat. Pokušajte ponovo ili pozovite {BUSINESS.phoneDisplay}.
                  </p>
                )}
              </form>
            )}
          </div>

          <div data-rise className="flex flex-col overflow-hidden rounded-[26px] bg-coal shadow-[inset_0_0_0_1px_#2a2b30]">
            <div className="relative min-h-80 flex-1">
              <div className="carbon absolute inset-0 grid place-items-center p-8 text-center text-ash">
                <p className="grid justify-items-center gap-2">
                  <IconPin /> Kakaricka gora, Podgorica
                </p>
              </div>
              {/* Pregled u zatvorenom okruženju (VITE_BEZ_MAPE=1) ne može da učita Google mapu */}
              {!import.meta.env.VITE_BEZ_MAPE && <iframe title="Mapa: Kakaricka gora, Podgorica" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="map-frame absolute inset-0 size-full border-0" />}
            </div>
            <address className="grid gap-5 p-5 not-italic sm:p-8">
              <p className="text-lg">
                <span className="block font-semibold">{BUSINESS.street}</span>
                {BUSINESS.city}, {BUSINESS.country}
              </p>
              <a href={tel} className="display text-[clamp(1.6rem,2.8vw,2.3rem)] whitespace-nowrap transition-colors hover:text-paint">
                {BUSINESS.phoneDisplay}
              </a>
              <div className="flex flex-wrap gap-2.5">
                <Button href={directions} target="_blank" rel="noopener" look="solid">
                  <IconPin /> Navigacija
                </Button>
                <Button href={tel} look="ghost">
                  <IconPhone /> Pozovi
                </Button>
              </div>
            </address>
          </div>
        </div>
      </div>
    </section>
  )
}
