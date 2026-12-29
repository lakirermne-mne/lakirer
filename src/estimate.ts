/**
 * Cjenovnik za okvirnu procjenu. Iznosi su u eurima, [od, do].
 * Ovo su početne vrijednosti: majstor ih mijenja ovdje i cijeli kalkulator se prilagođava.
 */
export type Range = [number, number]

export const PARTS = {
  'prednji-branik': { name: 'Prednji branik', paint: [110, 150] },
  hauba: { name: 'Hauba', paint: [130, 180] },
  krov: { name: 'Krov', paint: [140, 200] },
  gepek: { name: 'Gepek', paint: [110, 160] },
  'zadnji-branik': { name: 'Zadnji branik', paint: [110, 150] },
  'krilo-pl': { name: 'Prednje lijevo krilo', paint: [90, 130] },
  'krilo-pd': { name: 'Prednje desno krilo', paint: [90, 130] },
  'vrata-pl': { name: 'Prednja lijeva vrata', paint: [100, 140] },
  'vrata-pd': { name: 'Prednja desna vrata', paint: [100, 140] },
  'vrata-zl': { name: 'Zadnja lijeva vrata', paint: [100, 140] },
  'vrata-zd': { name: 'Zadnja desna vrata', paint: [100, 140] },
  'krilo-zl': { name: 'Zadnje lijevo krilo', paint: [110, 160] },
  'krilo-zd': { name: 'Zadnje desno krilo', paint: [110, 160] },
} satisfies Record<string, { name: string; paint: Range }>

export type PartId = keyof typeof PARTS

export const DAMAGES = [
  { id: 'ogrebotina', name: 'Ogrebotina', hint: 'Lak je oštećen, lim je ravan.', labour: [0, 0] as Range },
  { id: 'udubljenje', name: 'Udubljenje', hint: 'Lim je ugnut i treba ga izvući.', labour: [50, 110] as Range },
  { id: 'duboko', name: 'Duboko oštećenje', hint: 'Lim je savijen, napukao ili probijen.', labour: [120, 240] as Range },
] as const

export type DamageId = (typeof DAMAGES)[number]['id']

export const EXTRAS: Record<'kompletno' | 'felne' | 'poliranje' | 'keramika' | 'enterijer', { name: string; price: Range | null; hint?: string }> = {
  kompletno: { name: 'Cijelo vozilo, farbanje', price: [1400, 2400] },
  felne: { name: 'Felne, 4 komada', price: [160, 280] },
  poliranje: { name: 'Poliranje', price: [120, 200] },
  keramika: { name: 'Keramička zaštita', price: [300, 500] },
  /** Bez iznosa (null) piše „po dogovoru“. Za okvirnu cijenu upisati npr. [60, 120]. */
  enterijer: { name: 'Dubinsko čišćenje', price: null, hint: 'Sjedišta, tepisi, nebo i koža. Ekstrakcija, para i ozon.' },
}
export type ExtraId = keyof typeof EXTRAS

export interface Selection {
  parts: Partial<Record<PartId, DamageId>>
  extras: ExtraId[]
}

export const EMPTY: Selection = { parts: {}, extras: [] }

export interface Line {
  id: string
  name: string
  detail: string
  /** null: cijena po dogovoru */
  price: Range | null
}

export function lines({ parts, extras }: Selection): Line[] {
  const full = extras.includes('kompletno')
  const out: Line[] = (Object.entries(parts) as [PartId, DamageId][]).map(([id, damage]) => {
    const d = DAMAGES.find((x) => x.id === damage)!
    const paint = PARTS[id].paint
    // Uz kompletno farbanje lak je već uračunat, ostaje samo limarija
    const price: Range = full ? [...d.labour] : [paint[0] + d.labour[0], paint[1] + d.labour[1]]
    return { id, name: PARTS[id].name, detail: d.name, price }
  })
  for (const id of extras) out.push({ id, name: EXTRAS[id].name, detail: '', price: EXTRAS[id].price })
  return out
}

export const total = (list: Line[]): Range => list.reduce<Range>((t, l) => (l.price ? [t[0] + l.price[0], t[1] + l.price[1]] : t), [0, 0])
export const priced = (list: Line[]) => list.some((l) => l.price)
/** Stavke koje nijesu u zbiru, npr. „dubinsko čišćenje“. */
export const unpriced = (list: Line[]) => list.filter((l) => !l.price).map((l) => l.name.toLowerCase()).join(', ')

const nf = new Intl.NumberFormat('de-DE')
export const euro = ([a, b]: Range) => (b === 0 ? 'uračunato' : a === b ? `${nf.format(a)} €` : `${nf.format(a)}–${nf.format(b)} €`)

export const priceLabel = (p: Range | null) => (p ? euro(p) : 'po dogovoru')

export function summary(selection: Selection) {
  const list = lines(selection)
  if (!list.length) return ''
  return [
    ...list.map((l) => `• ${l.name}${l.detail ? `: ${l.detail.toLowerCase()}` : ''} (${priceLabel(l.price)})`),
    ...(priced(list) ? [`Okvirno ukupno: ${euro(total(list))}${unpriced(list) ? ` + ${unpriced(list)}` : ''}`] : []),
  ].join('\n')
}
