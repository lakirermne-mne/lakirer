/**
 * Svi podaci koje vlasnik mijenja nalaze se u ovom fajlu.
 */
export const BUSINESS = {
  name: 'Lakirer.me',
  owner: 'Lazar Mujović',
  /** Međunarodni format, bez razmaka. */
  phone: '+38269976613',
  phoneDisplay: '+382 69 976 613',
  street: 'Kakaricka gora bb',
  city: 'Podgorica',
  country: 'Crna Gora',
  mapQuery: 'Kakaricka gora, Podgorica, Crna Gora',
  site: 'https://lakirer.me',
  email: 'laki@lakirer.me',
  instagram: 'https://www.instagram.com/laki_rer',
  instagramDisplay: '@laki_rer',
  /** Serverska funkcija iz api/estimate.ts koja zahtjev šalje na email. */
  formEndpoint: '/api/estimate',
}

/** Agencija koja je izradila sajt. */
export const STUDIO = { name: 'Nanostar.me', url: 'https://nanostar.me' }

export type FinishId = 'gloss' | 'metallic' | 'matte' | 'pearl'
export type LightId = 'day' | 'studio' | 'night'

export const COLORS = [
  { name: 'Nardo Grey', hex: '#7c8084' },
  { name: 'Guards Red', hex: '#c40a10' },
  { name: 'Matte Black', hex: '#131416', finish: 'matte' as FinishId },
  { name: 'British Racing Green', hex: '#0b3d26' },
  { name: 'Midnight Blue', hex: '#0d1f4a' },
]

export const FINISHES: { id: FinishId; name: string }[] = [
  { id: 'gloss', name: 'Sjaj' },
  { id: 'metallic', name: 'Metalik' },
  { id: 'matte', name: 'Mat' },
  { id: 'pearl', name: 'Perla' },
]

export const LIGHTS: { id: LightId; name: string }[] = [
  { id: 'day', name: 'Dan' },
  { id: 'studio', name: 'Studio' },
  { id: 'night', name: 'Noć' },
]
