/**
 * Svi podaci koje vlasnik mijenja nalaze se u ovom fajlu.
 */
export const BUSINESS = {
  name: 'Lakirer.me',
  owner: 'Lazar Mujović',
  /** Privremeni broj. Upisati pravi u međunarodnom formatu, bez razmaka. */
  phone: '+38267000000',
  phoneDisplay: '+382 67 000 000',
  street: 'Kakaricka gora bb',
  city: 'Podgorica',
  country: 'Crna Gora',
  mapQuery: 'Kakaricka gora, Podgorica, Crna Gora',
  site: 'https://lakirer.me',
  /**
   * Opciono: adresa servisa koji prima formu kao multipart POST (npr. Formspree).
   * Kad je prazno, zahtjev se otvara kao gotova WhatsApp poruka.
   */
  formEndpoint: '',
}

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
