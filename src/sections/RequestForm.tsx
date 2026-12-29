import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Paint } from '../App'
import { BUSINESS, FINISHES } from '../config'
import { summary, type Selection } from '../estimate'
import { copy, tel, viber, whatsapp } from '../links'
import { compress } from '../photos'
import { AppIcon, Button, IconArrow, IconCamera, IconClose, IconImage, IconPhone, Segmented } from '../ui/primitives'

const MAX_PHOTOS = 4
type Photo = { id: number; name: string; url?: string; file?: File }
type Errors = Partial<Record<'ime' | 'telefon' | 'firma' | 'vozilo' | 'slike', string>>
type State = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'failed'; message: string } | { kind: 'whatsapp'; url: string }

const REASONS: Record<string, string> = {
  size: 'Fotografije su prevelike za slanje. Uklonite jednu i pokušajte ponovo.',
  image: 'Jedna od fotografija nije ispravna. Uklonite je i pokušajte ponovo.',
  fields: 'Provjerite ime, telefon i vozilo, pa pokušajte ponovo.',
  limit: 'Poslali ste više zahtjeva zaredom. Sačekajte nekoliko minuta ili nas pozovite.',
}
const OFFLINE = 'Zahtjev nije poslat emailom. Vaši podaci su sačuvani u formi: pošaljite ih na WhatsApp ili nas pozovite.'

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const showDate = (v: string) => (v ? `${v.split('-').reverse().join('.')}.` : '')
const photosLabel = (n: number) => (n === 1 ? '1 fotografiju' : `${n} fotografije`)
const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

function Field({ id, label, optional, error, children }: { id: string; label: string; optional?: boolean; error?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1.5 block text-[0.98rem]">
        {label} {optional && <span className="text-ash">(nije obavezno)</span>}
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

export function RequestForm({ selection, paint, company, onCompany, onDone }: { selection: Selection; paint: Paint; company: boolean; onCompany: (v: boolean) => void; onDone: () => void }) {
  const form = useRef<HTMLFormElement>(null)
  const opened = useRef(Date.now())
  const requestId = useRef(newId())
  const counter = useRef(0)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [errors, setErrors] = useState<Errors>({})
  const [withPaint, setWithPaint] = useState(false)
  const [state, setState] = useState<State>({ kind: 'idle' })
  const [copied, setCopied] = useState(false)
  const estimate = summary(selection)
  const preparing = photos.some((p) => !p.file)

  const urls = useRef(new Set<string>())
  useEffect(() => {
    const all = urls.current
    return () => all.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const add = async (list: FileList | null) => {
    if (!list?.length) return
    const picked = [...list]
    const room = picked.slice(0, MAX_PHOTOS - photos.length)
    let problem = room.length < picked.length ? `Možete dodati najviše ${MAX_PHOTOS} fotografije.` : undefined
    const slots = room.map((f) => ({ id: ++counter.current, name: f.name }))
    setPhotos((old) => [...old, ...slots])
    setErrors((e) => ({ ...e, slike: undefined }))
    // Jedna po jedna, da telefon ne drži četiri velike slike u memoriji
    for (const [i, slot] of slots.entries()) {
      try {
        const file = await compress(room[i], slot.id)
        const url = URL.createObjectURL(file)
        urls.current.add(url)
        setPhotos((old) => old.map((p) => (p.id === slot.id ? { ...p, file, url } : p)))
      } catch {
        problem = 'Ova datoteka se ne može otvoriti kao fotografija. Koristite JPG, PNG ili WEBP.'
        setPhotos((old) => old.filter((p) => p.id !== slot.id))
      }
    }
    setErrors((e) => ({ ...e, slike: problem }))
  }
  const remove = (p: Photo) => {
    if (p.url) {
      URL.revokeObjectURL(p.url)
      urls.current.delete(p.url)
    }
    setPhotos((old) => old.filter((x) => x.id !== p.id))
    setErrors((e) => ({ ...e, slike: undefined }))
  }

  /** Vraća popunjene podatke ili null, uz fokus na prvo polje sa greškom. */
  const read = () => {
    const data = new FormData(form.current!)
    const get = (k: string) => String(data.get(k) ?? '').trim()
    const next: Errors = {}
    if (!get('ime')) next.ime = 'Upišite ime i prezime.'
    const phone = get('telefon')
    if (phone.replace(/\D/g, '').length < 8 || !/^[+\d][\d\s()/.-]*$/.test(phone)) next.telefon = 'Upišite cijeli broj telefona, npr. 067 123 456.'
    if (company && !get('firma')) next.firma = 'Upišite naziv firme.'
    if (!get('vozilo')) next.vozilo = company ? 'Upišite koja vozila su u pitanju.' : 'Upišite marku i model vozila.'
    setErrors(next)
    const first = Object.keys(next)[0]
    if (first) {
      form.current!.querySelector<HTMLElement>(`#${first}`)?.focus()
      return null
    }
    const finish = FINISHES.find((f) => f.id === paint.finish)!.name.toLowerCase()
    return {
      ime: get('ime'),
      telefon: phone,
      firma: company ? get('firma') : '',
      'broj-vozila': company ? get('broj-vozila') : '',
      vozilo: get('vozilo'),
      datum: showDate(get('datum')),
      boja: withPaint ? `${paint.name} (${paint.hex.toUpperCase()}), ${finish}` : '',
      opis: get('opis'),
      procjena: estimate,
      website: get('website'),
    }
  }

  const message = (v: NonNullable<ReturnType<typeof read>>) =>
    [
      company ? 'Zdravo Lazare, tražim ponudu za vozni park.' : 'Zdravo Lazare, tražim procjenu.',
      '',
      `Ime: ${v.ime}`,
      `Telefon: ${v.telefon}`,
      v.firma && `Firma: ${v.firma}`,
      v['broj-vozila'] && `Broj vozila: ${v['broj-vozila']}`,
      `${company ? 'Vozila' : 'Vozilo'}: ${v.vozilo}`,
      v.datum && `Željeni datum: ${v.datum}`,
      v.boja && `Željena boja: ${v.boja}`,
      v.opis && `Opis: ${v.opis}`,
      v.procjena && `\n${v.procjena}`,
      photos.length > 0 && `\nŠaljem i ${photosLabel(photos.length)}.`,
    ]
      .filter((l, i) => i === 1 || l)
      .join('\n')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (state.kind === 'sending' || preparing) return
    const values = read()
    if (!values) return
    setState({ kind: 'sending' })
    const body = new FormData()
    Object.entries(values).forEach(([k, v]) => body.set(k, v))
    body.set('id', requestId.current)
    body.set('trajanje', String(Date.now() - opened.current))
    photos.forEach((p) => p.file && body.append('slike', p.file))
    try {
      const res = await fetch(BUSINESS.formEndpoint, { method: 'POST', body, signal: AbortSignal.timeout(45_000) })
      const answer = (await res.json().catch(() => null)) as { ok?: boolean; code?: string } | null
      if (res.ok && answer?.ok) {
        setState({ kind: 'sent' })
        return
      }
      setState({ kind: 'failed', message: (res.status === 413 ? REASONS.size : REASONS[answer?.code ?? '']) ?? OFFLINE })
    } catch {
      setState({ kind: 'failed', message: OFFLINE })
    }
  }

  const viaWhatsApp = () => {
    const values = read()
    if (!values) return
    const url = whatsapp(message(values))
    window.open(url, '_blank', 'noopener,noreferrer')
    setState({ kind: 'whatsapp', url })
  }
  const viaViber = async () => {
    const values = read()
    if (!values) return
    setCopied(await copy(message(values)))
    dispatchEvent(new Event('viber'))
    location.href = viber
  }

  const files = photos.flatMap((p) => (p.file ? [p.file] : []))
  const canShare = files.length > 0 && typeof navigator.canShare === 'function' && navigator.canShare({ files })
  const reset = () => {
    photos.forEach((p) => p.url && URL.revokeObjectURL(p.url))
    urls.current.clear()
    setPhotos([])
    setWithPaint(false)
    requestId.current = newId()
    opened.current = Date.now()
    onDone()
    setState({ kind: 'idle' })
  }
  const err = (id: keyof Errors) => ({ 'aria-invalid': !!errors[id], 'aria-describedby': errors[id] ? `${id}-greska` : undefined })
  const full = photos.length >= MAX_PHOTOS
  const picker = (id: string, label: string, icon: ReactNode, capture: boolean, className: string) => (
    <label
      htmlFor={id}
      className={`min-h-14 flex-1 items-center justify-center gap-2.5 rounded-xl border border-dashed border-[#5a5d66] px-4 text-center font-semibold transition-colors hover:border-ash has-focus-visible:border-paint has-disabled:pointer-events-none has-disabled:opacity-40 ${className}`}
    >
      {icon}
      {label}
      <input
        id={id}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={!capture}
        capture={capture ? 'environment' : undefined}
        disabled={full}
        className="sr-only"
        onChange={(e) => {
          void add(e.target.files)
          e.target.value = ''
        }}
      />
    </label>
  )

  // Forma ostaje u stablu i poslije slanja preko WhatsAppa, da se podaci ne izgube
  const done = state.kind === 'sent' || state.kind === 'whatsapp'
  return (
    <>
      {done && (
        <div role="status" className="grid gap-5 py-4">
          <h3 className="display text-[clamp(1.700rem,3vw,2.400rem)]">{state.kind === 'sent' ? 'Zahtjev je poslat.' : 'Poruka je spremna u WhatsAppu.'}</h3>
          <p className="max-w-[46ch] text-[#c9cad0]">
            {state.kind === 'sent'
              ? 'Lazar će pogledati podatke i fotografije i javiti se na broj koji ste ostavili.'
              : photos.length
                ? `Pošaljite je, pa u isti razgovor dodajte ${photosLabel(photos.length)}.`
                : 'Još samo pritisnite „Pošalji“ u razgovoru koji se otvorio.'}
          </p>
          <div className="flex flex-wrap gap-3">
            {state.kind === 'whatsapp' && (
              <Button look="paint" href={state.url} target="_blank" rel="noopener noreferrer">
                <AppIcon app="whatsapp" /> Otvori ponovo
              </Button>
            )}
            {state.kind === 'whatsapp' && canShare && (
              <Button look="ghost" onClick={() => navigator.share({ files }).catch(() => {})}>
                <IconImage /> Podijeli fotografije
              </Button>
            )}
            {state.kind === 'whatsapp' && (
              <Button look="ghost" onClick={() => setState({ kind: 'idle' })}>
                Nazad na formu
              </Button>
            )}
            <Button
              look="ghost"
              onClick={() => {
                form.current?.reset()
                reset()
              }}
            >
              Novi zahtjev
            </Button>
          </div>
        </div>
      )}
      <form
        ref={form}
        hidden={done}
        noValidate
        onSubmit={submit}
        onInput={(e) => {
          const id = (e.target as HTMLElement).id as keyof Errors
          if (id !== 'slike' && errors[id]) setErrors((old) => ({ ...old, [id]: undefined }))
        }}
        className="grid gap-5"
      >
        <h3 className="display text-[clamp(1.450rem,2.300vw,2rem)]">Vaši podaci i fotografije</h3>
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
            <input id="ime" name="ime" autoComplete="name" maxLength={100} required className="field" {...err('ime')} />
          </Field>
          <Field id="telefon" label="Broj telefona" error={errors.telefon}>
            <input id="telefon" name="telefon" type="tel" inputMode="tel" autoComplete="tel" maxLength={30} required placeholder="067 123 456" className="field" {...err('telefon')} />
          </Field>
          {company && (
            <>
              <Field id="firma" label="Naziv firme" error={errors.firma}>
                <input id="firma" name="firma" autoComplete="organization" maxLength={120} required className="field" {...err('firma')} />
              </Field>
              <Field id="broj-vozila" label="Broj vozila" optional>
                <input id="broj-vozila" name="broj-vozila" type="number" inputMode="numeric" min={1} className="field" />
              </Field>
            </>
          )}
          <Field id="vozilo" label={company ? 'Vozila' : 'Marka i model vozila'} error={errors.vozilo}>
            <input id="vozilo" name="vozilo" maxLength={160} required placeholder={company ? 'Kombi i putnička vozila' : 'Golf 7, 2016, siva'} className="field" {...err('vozilo')} />
          </Field>
          <Field id="datum" label="Željeni datum" optional>
            <input id="datum" name="datum" type="date" min={today()} className="field" />
          </Field>
        </div>

        <fieldset>
          <legend className="mb-2 text-[0.98rem]">
            Fotografije oštećenja <span className="text-ash">(do {MAX_PHOTOS})</span>
          </legend>
          <div className="flex gap-2.5">
            {picker('slikaj', 'Slikaj', <IconCamera />, true, 'hidden pointer-coarse:flex')}
            {picker('slike', 'Dodaj slike', <IconImage />, false, 'flex')}
          </div>
          <p className="mt-2 text-[0.95rem] text-ash">Jedna izbliza i jedna iz daljine su najkorisnije.</p>
          {errors.slike && (
            <p role="alert" className="mt-1.5 text-[0.95rem] text-[#ff9a90]">
              {errors.slike}
            </p>
          )}
          {photos.length > 0 && (
            <ul className="mt-3 grid grid-cols-4 gap-2">
              {photos.map((p) => (
                <li key={p.id} className="relative aspect-square overflow-hidden rounded-xl bg-steel">
                  {p.url ? (
                    <>
                      <img src={p.url} alt={p.name} className="size-full object-cover" />
                      <button type="button" aria-label={`Ukloni fotografiju ${p.name}`} onClick={() => remove(p)} className="absolute top-0 right-0 grid size-11 place-items-center">
                        <span className="grid size-7 place-items-center rounded-full bg-ink/85 [&_svg]:size-4">
                          <IconClose />
                        </span>
                      </button>
                    </>
                  ) : (
                    <span role="status" className="grid size-full place-items-center">
                      <span className="size-6 animate-spin rounded-full border-2 border-[#44464d] border-t-paint" />
                      <span className="sr-only">Pripremam fotografiju</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </fieldset>

        <Field id="opis" label="Kratak opis" optional>
          <textarea id="opis" name="opis" rows={3} maxLength={2000} placeholder="Udarac na parkingu, zadnja lijeva vrata" className="field resize-y" />
        </Field>

        <label className="flex min-h-11 items-center gap-3">
          <input id="boja-iz-studija" type="checkbox" checked={withPaint} onChange={(e) => setWithPaint(e.target.checked)} className="size-5 shrink-0 accent-paint" />
          <span className="size-6 shrink-0 rounded-full border border-white/30" style={{ background: paint.hex }} />
          Želim boju iz studija: {paint.name}
        </label>

        {/* Zamka za robote */}
        <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label htmlFor="website">Ne popunjavajte ovo polje</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <div className="grid gap-2.5">
          <Button type="submit" look="paint" className="w-full" aria-busy={state.kind === 'sending'} disabled={state.kind === 'sending' || preparing}>
            {state.kind === 'sending' ? (
              <>
                <span className="size-5 animate-spin rounded-full border-2 border-ink/30 border-t-ink" /> Šaljem zahtjev…
              </>
            ) : preparing ? (
              'Pripremam fotografije…'
            ) : (
              <>
                Pošalji zahtjev <IconArrow />
              </>
            )}
          </Button>
          {state.kind === 'failed' && (
            <div role="alert" className="rounded-xl bg-[#2a1413] p-4 text-[#ffc2bb]">
              <p>{state.message}</p>
              <a href={tel} className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-silver">
                <IconPhone /> {BUSINESS.phoneDisplay}
              </a>
            </div>
          )}
          <Button look="ghost" className="w-full" onClick={viaWhatsApp}>
            <AppIcon app="whatsapp" /> Pošalji direktno na WhatsApp
          </Button>
          <Button look="ghost" className="w-full" onClick={viaViber}>
            <AppIcon app="viber" /> Pošalji direktno na Viber
          </Button>
          <p role="status" className="text-center text-[0.95rem] text-[#c9cad0] empty:hidden">
            {copied && 'Poruka je kopirana. Zalijepite je u Viber razgovor.'}
          </p>
        </div>
        <p className="text-[0.9rem] leading-snug text-ash">Podatke i fotografije koristimo samo da pripremimo procjenu i da Vam se javimo.</p>
      </form>
    </>
  )
}
