import type { ReactNode } from 'react'

const line = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, className: 'shrink-0' } as const

/** Tipografski natpisi, bez kopiranja zvaničnih znakova partnera. */
const PARTNERS: { id: string; mark: ReactNode }[] = [
  { id: 'roksped', mark: <span className="text-[1.400rem] leading-none font-extrabold tracking-[-0.01em] [font-stretch:125%]">ROKŠPED</span> },
  {
    id: 'kramar',
    mark: (
      <span className="grid gap-1 leading-none">
        <span className="text-[0.720rem] font-medium tracking-[0.1em] [font-stretch:112%]">AUTO SALON</span>
        <span className="text-[1.400rem] font-semibold tracking-[0.05em] [font-stretch:92%]">KRAMAR</span>
      </span>
    ),
  },
  {
    id: 'flote',
    mark: (
      <>
        <svg {...line}><path d="M5 10l1.600-4.500h10.800L19 10M3 10h18v7H3zM5 17v2.500h2.500V17M16.500 17v2.500H19V17M6.500 13.500h1.500M16 13.500h1.500" /></svg>
        Rent-a-car i B2B flote
      </>
    ),
  },
  {
    id: 'osiguranja',
    mark: (
      <>
        <svg {...line}><path d="M12 2.500l8 3v6c0 5-3.400 8.300-8 10-4.600-1.700-8-5-8-10v-6zM8.300 11.800l2.700 2.700 5-5" /></svg>
        Osiguravajuća društva
      </>
    ),
  },
]

export const Partners = () => (
  <ul className="grid gap-3 text-[#b4b7be]">
    {PARTNERS.map((p) => (
      <li key={p.id} className="flex min-h-8 items-center whitespace-nowrap gap-2.5 transition-colors duration-300 hover:text-white">
        {p.mark}
      </li>
    ))}
  </ul>
)
