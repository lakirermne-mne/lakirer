import { Button, IconArrow } from '../ui/primitives'

const TERMS = [
  { title: 'Rent-a-car kuće', text: 'Ogrebotine, branici i felne između dva najma. Vozila se primaju prema Vašem rasporedu.' },
  { title: 'Auto-saloni', text: 'Priprema vozila za prodaju: korekcija laka, lakiranje panela i sitna limarija.' },
  { title: 'Kompanije i službena vozila', text: 'Jedan kontakt za cijeli vozni park, dogovoreni rokovi i faktura za pravna lica.' },
]

export function Fleet({ onRequest }: { onRequest: () => void }) {
  return (
    <section id="flote" className="overflow-clip bg-[#e6e7e9] py-[clamp(72px,10vw,150px)] text-ink">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,27rem)] lg:items-end lg:gap-16">
          <h2 data-title className="display h2 max-w-[13ch]">
            Vozilo koje stoji ne zarađuje.
          </h2>
          <div data-rise>
            <p className="text-[1.120rem] leading-relaxed text-[#34363c]">Lazar Mujović godinama održava i lakira vozila za velike sisteme, rent-a-car kuće i auto-salone. Rok se dogovara unaprijed, kvalitet je garantovan, a posao se fakturiše.</p>
            <Button href="#kontakt" onClick={onRequest} look="dark" className="mt-6">
              Zatražite ponudu za flotu <IconArrow />
            </Button>
          </div>
        </div>
        <div aria-hidden className="fleet relative mt-10 h-[clamp(110px,27vw,390px)] lg:h-[clamp(200px,23.500vw,390px)] lg:mt-16">
          {['siva', 'crna', 'bijela'].map((c, i) => (
            <div key={c} data-rise className="absolute bottom-0 w-[62%] max-w-[900px] lg:w-[52%]" style={{ left: `${[-6, 21, 48][i]}%`, zIndex: i }}>
              <span className="absolute inset-x-[9%] bottom-[6%] h-[11%] rounded-[50%] bg-black/45 blur-lg" />
              <img src={`./stills/flota-${c}.webp`} width={1400} height={600} loading="lazy" alt="" className="relative w-full" />
            </div>
          ))}
        </div>
        <dl className="mt-10 grid gap-8 border-t border-[#b9bbc1] pt-8 md:grid-cols-3 lg:gap-14">
          {TERMS.map((t) => (
            <div key={t.title} data-rise>
              <dt className="text-[1.300rem] leading-tight font-semibold">{t.title}</dt>
              <dd className="mt-2 max-w-[42ch] text-[#43454c]">{t.text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
