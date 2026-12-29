import { STUDIO } from '../config'

/** Tanka promotivna traka agencije, odmah iznad footera. */
export function StudioBanner() {
  return (
    <aside id="nanostar" aria-label={STUDIO.name} className="wrap pb-8 lg:pb-10">
      <div className="glass flex flex-col items-center justify-between gap-3 rounded-[22px] bg-linear-to-r from-white/8 to-white/2 px-5 py-4 text-center ring-1 ring-white/10 sm:flex-row sm:rounded-full sm:py-2 sm:pr-2 sm:pl-7 sm:text-left">
        <p className="leading-snug text-[#c9cad0]">
          Treba vam ovakav sajt za vaš biznis? <span className="font-semibold whitespace-nowrap text-silver">Tu je {STUDIO.name}</span>
        </p>
        <a href={STUDIO.url} target="_blank" rel="noopener" className="group inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-silver px-5 text-[0.95rem] font-semibold whitespace-nowrap text-ink transition-colors hover:bg-white">
          Posjeti {STUDIO.name}
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            ↗
          </span>
        </a>
      </div>
    </aside>
  )
}
