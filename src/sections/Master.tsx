const FACTS = [
  { title: 'Sve klase vozila', text: 'Gradski auto, dostavno vozilo ili luksuzna limuzina. Priprema, slojevi i kontrola su isti.' },
  { title: 'Jedna odgovornost', text: 'Lazar pregleda vozilo, dogovara cijenu i odobrava predaju. Uvijek znate ko stoji iza posla.' },
  { title: 'Garancija na lak', text: 'Radovi su pokriveni garancijom. Uslove dobijate uz ponudu, prije početka rada.' },
]

export function Master() {
  return (
    <section id="lazar" className="overflow-clip pt-[clamp(72px,10vw,150px)] pb-[clamp(72px,10vw,150px)]">
      <div className="relative h-[clamp(340px,64vw,820px)] overflow-hidden">
        <img
          data-drift="6"
          src="./stills/linija.webp"
          width={1600}
          height={1400}
          loading="lazy"
          alt="Zadnji dio crnog automobila sa crvenim svjetlosnim trakom u mraku"
          className="absolute inset-x-0 -top-[8%] h-[118%] w-full object-cover object-[40%_55%]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent via-45% to-ink" />
      </div>
      <div className="wrap relative -mt-[clamp(90px,17vw,260px)]">
        <h2 data-title className="display h2 max-w-[16ch]">
          Iza svakog laka stoji Lazar Mujović.
        </h2>
        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-20">
          <div data-rise>
            <p className="flex items-end gap-4">
              <span className="display text-[clamp(5.500rem,13vw,10rem)] leading-[0.8] text-paint">10+</span>
              <span className="pb-1 text-lg leading-tight">
                godina iskustva
                <br />u profesionalnom lakiranju
              </span>
            </p>
            <p className="mt-8 max-w-[44ch] text-[1.120rem] leading-relaxed text-[#d4d5da]">Lakiranje, korekcija laka i limarsko-farbarski radovi, svakog dana, preko deset godina. Mjerilo je uvijek isto: ako se vidi gdje je popravljano, posao nije završen.</p>
          </div>
          <dl className="grid content-start gap-px overflow-hidden rounded-[22px] bg-line">
            {FACTS.map((p) => (
              <div key={p.title} data-rise className="carbon grid gap-x-8 gap-y-1 p-6 sm:grid-cols-[12rem_1fr] sm:p-7">
                <dt className="text-lg font-semibold">{p.title}</dt>
                <dd className="text-[#c3c5cb]">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
