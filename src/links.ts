import { BUSINESS } from './config'

export const tel = `tel:${BUSINESS.phone}`
export const whatsapp = (text = '') => `https://wa.me/${BUSINESS.phone.replace(/\D/g, '')}${text ? `?text=${encodeURIComponent(text)}` : ''}`
export const viber = `viber://chat?number=${encodeURIComponent(BUSINESS.phone)}`
export const directions = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(BUSINESS.mapQuery)}`
export const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(BUSINESS.mapQuery)}&z=14&hl=sr-Latn&output=embed`

export async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
