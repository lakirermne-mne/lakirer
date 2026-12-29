import { useEffect, useRef, useState } from 'react'
import type { Paint } from '../App'
import { COLORS, FINISHES, LIGHTS } from '../config'
import type { CarStudio } from '../three/CarStudio'
import { gsap, MOTION, useGSAP } from '../ui/motion'
import { Button, IconArrow, Segmented } from '../ui/primitives'

export function Hero({ paint, onChange }: { paint: Paint; onChange: (p: Partial<Paint>) => void }) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const studio = useRef<CarStudio | null>(null)
  const latest = useRef(paint)
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [hint, setHint] = useState(true)
  const custom = !COLORS.some((c) => c.hex === paint.hex)

  useEffect(() => {
    latest.current = paint
  }, [paint])

  useEffect(() => {
    let gone = false
    import('../three/CarStudio')
      .then(({ CarStudio }) =>
        CarStudio.create(canvas.current!, { modelUrl: './car/body.bin', color: latest.current.hex, finish: latest.current.finish, light: latest.current.light }),
      )
      .then((s) => {
        if (gone) return s.dispose()
        studio.current = s
        // Izbor napravljen dok se model učitavao
        s.tint(latest.current.hex)
        s.applyFinish(latest.current.finish, 0)
        if (latest.current.light !== 'studio') s.applyLight(latest.current.light, 0)
        setStatus('ready')
        if (matchMedia(MOTION).matches) {
          gsap.from(s.view, { azimuth: s.view.azimuth - 1.5, polar: 1.2, duration: 2.6, ease: 'power3.out', onUpdate: () => s.invalidate() })
          gsap.to(s.view, {
            lift: 0.5,
            ease: 'none',
            scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
            onUpdate: () => s.invalidate(),
          })
        }
      })
      .catch((error) => {
        console.error(error)
        if (!gone) setStatus('failed')
      })
    return () => {
      gone = true
      studio.current?.dispose()
      studio.current = null
    }
  }, [])

  useGSAP(
    () => {
      gsap.matchMedia().add(MOTION, () => {
        gsap.from('[data-in]', { yPercent: 115, duration: 1.2, ease: 'power4.out', stagger: 0.1, delay: 0.1 })
        gsap.from('[data-fade]', { autoAlpha: 0, y: 20, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.55 })
      })
    },
    { scope: root },
  )

  const pick = (c: { name: string; hex: string; finish?: Paint['finish'] }) => {
    const finish = c.finish ?? (paint.name === 'Matte Black' ? 'gloss' : paint.finish)
    onChange({ name: c.name, hex: c.hex, finish })
    studio.current?.paint(c.hex)
    if (finish !== paint.finish) studio.current?.applyFinish(finish)
  }

  return (
    <section ref={root} id="studio" className="flex min-h-svh flex-col overflow-clip pt-[72px] lg:h-svh lg:max-h-[1100px] lg:min-h-[700px]">
      <div className="wrap relative z-10 grid gap-3 pt-3 lg:gap-5 lg:pointer-events-none lg:grid-cols-[1fr_minmax(0,23rem)] lg:items-start lg:gap-10 lg:pt-8">
        <h1 className="display text-[clamp(2.5rem,6.4vw,6.2rem)]">
          {['Kao da se', 'ništa nije desilo.'].map((l) => (
            <span key={l} className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
              <span data-in className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>
        <div data-fade className="lg:pointer-events-auto lg:pt-3">
          <p className="max-w-[40ch] text-[#c9cad0]">Lazar Mujović, preko 10 godina u limariji, lakiranju i korekciji laka. Od gradskih do luksuznih automobila.</p>
          <div className="mt-5 hidden gap-3 lg:flex">
            <Button href="#procjena" look="paint">
              Zatraži brzu procjenu <IconArrow />
            </Button>
          </div>
          {status !== 'failed' && <p className="mt-5 hidden text-[0.95rem] text-ash lg:block">Okrenite auto i isprobajte boje i finiše: visoki sjaj, metalik, mat i perla.</p>}
        </div>
      </div>

      <div className="relative h-[clamp(200px,30svh,460px)] lg:absolute lg:inset-x-0 lg:top-[14%] lg:bottom-0 lg:h-auto">
        <canvas
          ref={canvas}
          tabIndex={0}
          onPointerDown={() => setHint(false)}
          role="img"
          aria-label="3D model sportskog automobila. Prevucite ili koristite strelice lijevo i desno da ga okrenete."
          className={`studio-canvas absolute inset-0 size-full transition-opacity duration-1000 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
        />
        {status === 'loading' && (
          <p role="status" className="absolute inset-x-0 top-1/2 text-center text-ash">
            Palimo svjetla u komori…
          </p>
        )}
        {status === 'failed' && <img src="./stills/auto.webp" alt="Crveni sportski automobil u studijskom svjetlu" className="absolute inset-0 size-full object-contain" />}
      </div>

      <div className="wrap relative z-10 mt-auto pb-5 lg:pointer-events-none lg:pb-8">
        {status !== 'failed' && <p className={`mb-2.5 text-center text-[0.95rem] text-ash lg:hidden`}>{hint ? 'Prevucite prstom da okrenete auto' : 'Isprobajte boje i finiše: sjaj, metalik, mat, perla'}</p>}
        <div data-fade className="glass mx-auto grid max-w-[1080px] gap-3 rounded-[26px] p-3.5 lg:pointer-events-auto lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-6 lg:px-6">
          <div>
            <p aria-live="polite" className="mb-1.5 text-[0.95rem]">
              <span className="text-ash">Boja: </span>
              <span className="font-semibold">{paint.name}</span>
            </p>
            <div role="group" aria-label="Boja" className="-mx-1 flex gap-0.5">
              {COLORS.map((c) => (
                <button key={c.hex} type="button" aria-label={c.name} title={c.name} aria-pressed={c.hex === paint.hex} onClick={() => pick(c)} className="group grid size-11 place-items-center rounded-full">
                  <span
                    className="block size-8 rounded-full transition-[box-shadow,scale] duration-300 group-hover:scale-110 group-aria-pressed:shadow-[0_0_0_2.500px_#111215,0_0_0_4.500px_#ecedee]"
                    style={{ background: `radial-gradient(circle at 34% 26%, rgb(255 255 255 / 0.65), transparent 34%), ${c.hex}`, border: '1px solid rgb(255 255 255 / 0.22)' }}
                  />
                </button>
              ))}
              <label title="Vaša boja" className="group relative grid size-11 place-items-center rounded-full">
                <span className="sr-only">Vaša boja</span>
                <input
                  id="vasa-boja"
                  type="color"
                  value={paint.hex}
                  onChange={(e) => {
                    onChange({ name: `Vaša boja ${e.target.value.toUpperCase()}`, hex: e.target.value })
                    studio.current?.tint(e.target.value)
                  }}
                  className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                />
                <span
                  className={`pointer-events-none block size-8 rounded-full transition-[box-shadow,scale] duration-300 group-hover:scale-110 peer-focus-visible:shadow-[0_0_0_3px_var(--paint)] ${custom ? 'shadow-[0_0_0_2.500px_#111215,0_0_0_4.500px_#ecedee]' : ''}`}
                  style={{ background: 'conic-gradient(from 210deg, #e3342f, #f2b705, #2fa84f, #1f8fd6, #6b3fd1, #e3342f)' }}
                />
              </label>
            </div>
          </div>
          <div className="lg:justify-self-center">
            <p className="mb-1.5 hidden text-[0.95rem] text-ash lg:block">Finiš</p>
            <Segmented
              label="Finiš"
              stretch
              options={FINISHES}
              value={paint.finish}
              onChange={(finish) => {
                onChange({ finish })
                studio.current?.applyFinish(finish)
              }}
            />
          </div>
          <div>
            <p className="mb-1.5 hidden text-[0.95rem] text-ash lg:block">Svjetlo u komori</p>
            <Segmented
              label="Svjetlo u komori"
              stretch
              options={LIGHTS}
              value={paint.light}
              onChange={(light) => {
                onChange({ light })
                studio.current?.applyLight(light)
              }}
            />
          </div>
        </div>
        <Button href="#procjena" look="paint" className="mt-4 flex w-full lg:hidden">
          Zatraži brzu procjenu <IconArrow />
        </Button>
      </div>
    </section>
  )
}
