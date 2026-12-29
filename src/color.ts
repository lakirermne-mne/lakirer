/** Izvodi boju akcenta sajta iz boje automobila, tako da je uvijek čitljiva na crnoj. */
const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gam = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055)

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

function toLab(hex: string) {
  const [r, g, b] = rgb(hex).map(lin)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function toRgb(L: number, a: number, b: number) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

export function accentFrom(hex: string) {
  const [L0, a, b] = toLab(hex)
  const chroma = Math.hypot(a, b)
  const L = chroma < 0.03 ? Math.max(L0, 0.86) : Math.min(0.9, Math.max(L0, 0.635))
  let k = chroma < 0.03 ? 1 : Math.min(1.9, 0.215 / chroma)
  let out = toRgb(L, a * k, b * k)
  while (k > 0.05 && out.some((c) => c < -0.001 || c > 1.001)) {
    k *= 0.94
    out = toRgb(L, a * k, b * k)
  }
  return '#' + out.map((c) => Math.round(gam(Math.min(1, Math.max(0, c))) * 255).toString(16).padStart(2, '0')).join('')
}

/** Udio osnovnih pigmenata, za prikaz recepta u kartici miksanja. */
export function recipe(hex: string) {
  const [r, g, b] = rgb(hex)
  const k = 1 - Math.max(r, g, b)
  const f = (c: number) => (k >= 1 ? 0 : (1 - c - k) / (1 - k))
  const parts = [
    { name: 'Crvena', tone: '#c8102e', v: f(g) * (1 - k) },
    { name: 'Žuta', tone: '#f2b705', v: f(b) * (1 - k) },
    { name: 'Plava', tone: '#0a5bd0', v: f(r) * (1 - k) },
    { name: 'Crna', tone: '#3a3b3f', v: k },
    { name: 'Bijela', tone: '#f1f1ef', v: Math.min(r, g, b) },
  ]
  const sum = parts.reduce((t, p) => t + p.v, 0) || 1
  return parts.map((p) => ({ ...p, v: (p.v / sum) * 100 }))
}
