import type { ReactNode } from 'react'

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

const Sector = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <span className="flex items-center gap-3.5 text-left text-[1.100rem] leading-tight font-medium">
    {icon}
    <span>{children}</span>
  </span>
)

/** Tipografski natpisi, bez kopiranja zvaničnih znakova partnera. */
const PARTNERS: { id: string; mark: ReactNode }[] = [
  { id: 'roksped', mark: <span className="text-[1.750rem] leading-none font-extrabold tracking-[-0.01em] [font-stretch:125%]">ROKŠPED</span> },
  {
    id: 'kramar',
    mark: (
      <span className="grid justify-items-center gap-1.5 leading-none">
        <span className="text-[0.840rem] font-medium tracking-[0.115em] [font-stretch:112%]">AUTO SALON</span>
        <span className="text-[1.750rem] font-semibold tracking-[0.06em] [font-stretch:92%]">KRAMAR</span>
      </span>
    ),
  },
  {
    id: 'flote',
    mark: (
      <Sector
        icon={
          <svg width="40" height="34" viewBox="0 0 40 34" {...line}>
            <path d="M8 12l2.500-6.500h19L32 12M5 12h30v12H5zM8 24v4h4v-4M28 24v4h4v-4M10 18h3M27 18h3" />
          </svg>
        }
      >
        Rent-a-car
        <br />i B2B flote
      </Sector>
    ),
  },
  {
    id: 'osiguranja',
    mark: (
      <Sector
        icon={
          <svg width="32" height="36" viewBox="0 0 32 36" {...line}>
            <path d="M16 3l12 4.500v9C28 24.500 23 30 16 33 9 30 4 24.500 4 16.500v-9zM10.500 17.500l4 4 7.500-8" />
          </svg>
        }
      >
        Osiguravajuća
        <br />
        društva
      </Sector>
    ),
  },
]

export function Partners() {
  return (
    <section aria-labelledby="partneri" className="border-t border-line py-14 lg:py-16">
      <div className="wrap">
        <h2 id="partneri" className="mb-8 text-center text-lg text-ash">
          Povjerenje su nam ukazali
        </h2>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[22px] bg-line lg:grid-cols-4">
          {PARTNERS.map((p) => (
            <li key={p.id} className="grid min-h-32 place-items-center bg-ink px-3 py-6 text-[#a9acb3] transition-colors duration-500 hover:bg-coal hover:text-white max-sm:[zoom:0.82] sm:min-h-36">
              {p.mark}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
