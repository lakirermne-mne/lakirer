const PROMISES = [
  { title: 'Preciznost', text: 'Zazori između panela, linije karoserije i nijansa provjeravaju se prije nego što auto izađe.' },
  { title: 'Fabrički standard', text: 'Podloga, boja i lak nanose se redom i sa vremenom sušenja koje materijal traži.' },
  { title: 'Garancija na lak', text: 'Za urađeni lak stojimo i nakon predaje. Uslove dobijate uz procjenu.' },
]

export function Master() {
  return (
    <section id="radionica" className="overflow-clip pt-[clamp(72px,10vw,150px)]">
      <div className="relative">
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
          <h2 data-title className="display h2 max-w-[17ch]">
            Lazar Mujović potpisuje svaki panel.
          </h2>
          <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-[minmax(0,30rem)_1fr] lg:gap-20">
            <div data-rise className="grid content-start gap-4 text-[1.120rem] leading-relaxed text-[#d4d5da]">
              <p>Radionica je na Kakarickoj gori, u Podgorici. Auto ne prolazi kroz pet ruku: isti čovjek ga pregleda, dogovori cijenu i preda Vam ključ.</p>
              <p>Pravilo je jednostavno. Ako se vidi gdje je popravljano, nije gotovo.</p>
            </div>
            <dl className="grid gap-px overflow-hidden rounded-[22px] bg-line">
              {PROMISES.map((p) => (
                <div key={p.title} data-rise className="carbon grid gap-x-8 gap-y-1 p-6 sm:grid-cols-[12rem_1fr] sm:p-7">
                  <dt className="text-lg font-semibold">{p.title}</dt>
                  <dd className="text-[#c3c5cb]">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  )
}
