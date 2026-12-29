/**
 * Implicitna površina automobila. Sve mjere su u metrima.
 * x = dužina (naprijed +), y = visina, z = širina (simetrično).
 */
export const WHEELS = { front: 1.36, rear: -1.3, y: 0.345, arch: 0.392 }

/** Prirodni kubni splajn (C2), da odsjaji na karoseriji teku bez loma. */
function spline(points) {
  const n = points.length
  const x = points.map((p) => p[0])
  const y = points.map((p) => p[1])
  const m = new Float64Array(n)
  const c = new Float64Array(n)
  const d = new Float64Array(n)
  for (let i = 1; i < n - 1; i++) {
    const h0 = x[i] - x[i - 1]
    const h1 = x[i + 1] - x[i]
    const a = h0 / 6
    const b = (h0 + h1) / 3
    const e = h1 / 6
    const r = (y[i + 1] - y[i]) / h1 - (y[i] - y[i - 1]) / h0
    const w = b - a * c[i - 1]
    c[i] = e / w
    d[i] = (r - a * d[i - 1]) / w
  }
  for (let i = n - 2; i > 0; i--) m[i] = d[i] - c[i] * m[i + 1]
  return (t) => {
    if (t <= x[0]) return y[0] + (t - x[0]) * ((y[1] - y[0]) / (x[1] - x[0]) - ((x[1] - x[0]) * m[1]) / 6)
    if (t >= x[n - 1]) {
      const h = x[n - 1] - x[n - 2]
      return y[n - 1] + (t - x[n - 1]) * ((y[n - 1] - y[n - 2]) / h + (h * m[n - 2]) / 6)
    }
    let i = 0
    while (t > x[i + 1]) i++
    const h = x[i + 1] - x[i]
    const a = (x[i + 1] - t) / h
    const b = (t - x[i]) / h
    return a * y[i] + b * y[i + 1] + (((a * a * a - a) * m[i] + (b * b * b - b) * m[i + 1]) * h * h) / 6
  }
}

const gauss = (t, s) => Math.exp(-(t * t) / (2 * s * s))
const smax = (a, b, k) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k
  return Math.max(a, b) + h * h * h * k * (1 / 6)
}
const smin = (a, b, k) => -smax(-a, -b, k)
const clamp = (t, a, b) => Math.min(b, Math.max(a, t))

const deck = spline([
  [-2.3, 0.85],
  [-2.05, 0.905],
  [-1.7, 0.915],
  [-1.2, 0.9],
  [-0.4, 0.86],
  [0.5, 0.845],
  [0.95, 0.815],
  [1.45, 0.745],
  [1.95, 0.64],
  [2.3, 0.53],
])
export const roof = spline([
  [-2.1, 0.84],
  [-1.7, 0.965],
  [-1.2, 1.115],
  [-0.7, 1.222],
  [-0.2, 1.265],
  [0.2, 1.225],
  [0.55, 1.075],
  [0.9, 0.885],
  [1.2, 0.71],
])
const plan = spline([
  [-2.3, 0.86],
  [-1.9, 0.925],
  [-1.3, 0.965],
  [-0.5, 0.925],
  [0.3, 0.905],
  [0.9, 0.918],
  [1.4, 0.935],
  [1.9, 0.875],
  [2.3, 0.77],
])
const cabinPlan = spline([
  [-2.1, 0.5],
  [-1.6, 0.62],
  [-1.0, 0.735],
  [-0.3, 0.79],
  [0.4, 0.785],
  [1.1, 0.72],
])

const slope = (f, x) => (f(x + 0.01) - f(x - 0.01)) / 0.02

export const roofHeight = (x, z) => roof(x) - 0.13 * z * z

/** Potpisano rastojanje (približno) do karoserije. */
export function field(x, y, zIn) {
  const z = Math.abs(zIn)

  // Bokovi: struk, rame i naglašeni blatobrani iznad točkova
  const flare =
    0.045 * gauss(x - WHEELS.front, 0.36) * gauss(y - 0.52, 0.26) +
    0.06 * gauss(x - WHEELS.rear, 0.42) * gauss(y - 0.56, 0.27)
  const scallop = 0.05 * gauss(x - 0.12, 0.62) * gauss(y - 0.4, 0.13)
  const dy = y - 0.56
  const barrel = dy > 0 ? 0.42 * dy * dy : 0.2 * dy * dy
  const sideW = plan(x) + flare - scallop - barrel
  let d = z - sideW

  // Hauba, blatobrani i zadnji poklopac
  const crest =
    0.085 * gauss(x - 1.42, 0.5) * gauss(z - 0.74, 0.17) +
    0.05 * gauss(x + 1.35, 0.5) * gauss(z - 0.78, 0.2)
  const bonnet = 0.018 * gauss(x - 1.35, 0.5) * gauss(z - 0.36, 0.09)
  const topY = deck(x) + crest + bonnet - 0.07 * z * z
  const top = (y - topY) / Math.hypot(1, slope(deck, x))
  d = smax(d, top, 0.17)

  // Nos i zadnji kraj, zaobljeni u osnovi
  const nose = 2.27 - 0.3 * Math.pow(z / 0.92, 2.6) - 0.75 * Math.pow(Math.max(0, y - 0.4), 2) - 0.5 * Math.pow(Math.max(0, 0.34 - y), 2)
  d = smax(d, (x - nose) * 0.95, 0.13)
  const tail = -2.2 + 0.17 * Math.pow(z / 0.92, 2.8) + 0.28 * Math.max(0, 0.62 - y) + 0.03 * gauss(y - 0.7, 0.05)
  d = smax(d, (tail - x) * 0.95, 0.09)

  // Pod
  d = smax(d, 0.135 - y, 0.05)

  // Kabina, spojena mekim prelazom
  const lean = 0.5 * (y - 0.86) + 0.28 * Math.pow(Math.max(0, y - 0.86), 2)
  const cs = (z - (cabinPlan(x) - lean)) * 0.9
  const cr = (y - roofHeight(x, z)) / Math.hypot(1, slope(roof, x))
  const cabin = smax(smax(smax(cs, cr, 0.17), 0.6 - y, 0.05), -2.02 - x, 0.05)
  return smin(d, cabin, 0.075)
}

export function gradient(x, y, z) {
  const e = 0.0012
  const gx = field(x + e, y, z) - field(x - e, y, z)
  const gy = field(x, y + e, z) - field(x, y - e, z)
  const gz = field(x, y, z + e) - field(x, y, z - e)
  const l = Math.hypot(gx, gy, gz) || 1
  return [gx / l, gy / l, gz / l, l / (2 * e)]
}

/* ---------- Zone: negativno = unutar zone ---------- */

/** Rastojanje do poligona (konkavan dozvoljen). */
function polygon(px, py, v) {
  let d = Infinity
  let s = 1
  for (let i = 0, j = v.length - 1; i < v.length; j = i++) {
    const ex = v[j][0] - v[i][0]
    const ey = v[j][1] - v[i][1]
    const wx = px - v[i][0]
    const wy = py - v[i][1]
    const t = clamp((wx * ex + wy * ey) / (ex * ex + ey * ey), 0, 1)
    d = Math.min(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
    const c1 = py >= v[i][1]
    const c2 = py < v[j][1]
    const c3 = ex * wy > ey * wx
    if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s
  }
  return s * Math.sqrt(d)
}
const round = (d, r) => d - r

/**
 * Osam zona po tjemenu:
 * 0 stakla, 1 vrata, 2 hauba, 3 poklopac/branici, 4 farovi, 5 usisnici, 6 stop svjetlo, 7 crni donji dio
 */
export function zones(x, y, zIn, n) {
  const z = Math.abs(zIn)
  const out = new Array(8)

  // Bočna stakla: ispod krovnog luka, iznad pojasa
  const arc = roofHeight(x, z) - y
  const belt = 0.925 + 0.02 * (0.4 - x) * 0.4
  const pillarA = polygon(x, y, [
    [0.78, 0.9], [0.74, 0.93], [0.2, 1.3], [-1.5, 1.3], [-1.32, 0.93], [-1.2, 0.905],
  ])
  const sideFacing = (0.36 - Math.abs(n[2])) * 0.25
  const pillarB = 0.016 - Math.abs(x + 0.42 + (y - 0.9) * 0.12)
  let side = Math.max(belt - y, 0.075 - arc, pillarA, sideFacing)
  side = Math.max(side, pillarB)

  // Vjetrobran i zadnje staklo: gledano odozgo
  const wsHalf = 0.7 - 0.24 * clamp((y - 0.86) / 0.38, 0, 1)
  const ws = Math.max(x - 0.93 + 0.1 * z * z, 0.2 - x + 0.1 * z * z, z - wsHalf, 0.855 - y, (n[2] - 0.72) * 0.2)
  const rwHalf = 0.6 - 0.2 * clamp((y - 0.95) / 0.3, 0, 1)
  const rw = Math.max(-1.66 - x, x + 0.72 + 0.12 * z * z, z - rwHalf, (Math.abs(n[2]) - 0.72) * 0.2)
  out[0] = Math.min(side, ws, rw)

  // Vrata (bok)
  out[1] = round(
    polygon(x, y, [[0.72, 0.27], [0.8, 0.6], [0.77, 0.9], [0.2, 1.32], [-0.5, 1.32], [-0.5, 0.9], [-0.56, 0.62], [-0.42, 0.27]]),
    0.03,
  )
  if (z < 0.42) out[1] = Math.max(out[1], 0.42 - z)

  // Hauba (odozgo)
  out[2] = round(
    polygon(x, z, [[1.0, -0.72], [1.9, -0.56], [2.0, -0.3], [2.03, 0], [2.0, 0.3], [1.9, 0.56], [1.0, 0.72], [0.93, 0.5], [0.94, 0], [0.93, -0.5]]),
    0.03,
  )
  if (y < 0.55) out[2] = Math.max(out[2], 0.55 - y)

  // Linije branika i zadnjeg poklopca
  const front = Math.max(1.86 - x + 0.35 * (0.6 - y), -(y - 0.05))
  const rear = Math.max(x + 1.82 + 0.25 * (y - 0.6), y - 0.79)
  const lid = Math.max(polygon(x, z, [[-2.3, -0.62], [-1.75, -0.6], [-1.72, 0], [-1.75, 0.6], [-2.3, 0.62]]), 0.8 - y)
  out[3] = Math.min(front, rear, lid)

  // Farovi: uska kapljica na vrhu blatobrana
  {
    const lx = x - 1.93
    const lz = z - 0.665
    const a = 0.62
    const u = lx * Math.cos(a) + lz * Math.sin(a)
    const v = -lx * Math.sin(a) + lz * Math.cos(a)
    const e = Math.pow(Math.pow(Math.abs(u) / 0.205, 2.4) + Math.pow(Math.abs(v + 0.25 * u * u) / 0.082, 2.4) + Math.pow(Math.abs(y - 0.67) / 0.15, 2.4), 1 / 2.4)
    out[4] = (e - 1) * 0.08
  }

  // Prednji usisnici
  {
    const mid = Math.max(Math.abs(y - 0.285) - 0.062, z - 0.44 + 0.5 * (y - 0.285), 1.7 - x)
    const lat = Math.max(Math.abs(y - 0.31) - 0.085, Math.abs(z - 0.655 + 0.25 * (y - 0.31)) - 0.115, 1.7 - x)
    const vent = Math.max(Math.abs(y - 0.36) - 0.055, Math.abs(z - 0.7) - 0.09, x + 1.8)
    out[5] = Math.min(mid, lat, vent) - 0.012
  }

  // Stop svjetlo cijelom širinom
  out[6] = Math.max(Math.abs(y - 0.735 - 0.02 * z * z) - 0.019, x + 1.86, z - 0.86)

  // Prag, splitter i difuzor
  const sill = y - 0.205
  const diff = Math.max(y - 0.33 + 0.12 * z * z, x + 1.75)
  out[7] = Math.min(sill, diff)
  return out
}
