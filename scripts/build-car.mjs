/**
 * Pretvara implicitnu površinu iz car-field.mjs u kompaktnu mrežu (public/car/body.bin).
 * Čuva se samo jedna polovina, druga se u pregledaču dobija ogledanjem.
 *
 * Format: "LKR1", uint32 brojTjemena, uint32 brojIndeksa,
 * int16 pozicije*3 (±2.5 m), int16 normale*3, int16 zone*8 (±0.2 m), uint32 indeksi
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { field, gradient, zones } from './car-field.mjs'

const H = 0.024
const X0 = -2.36
const Y0 = 0.09
const NX = Math.ceil(4.8 / H)
const NY = Math.ceil(1.24 / H)
const NZ = Math.ceil(1.1 / H)

const px = (i) => X0 + i * H
const py = (j) => Y0 + j * H
const pz = (k) => (k - 0.5) * H
const at = (i, j, k) => (i * NY + j) * NZ + k

const grid = new Float32Array(NX * NY * NZ)
for (let i = 0; i < NX; i++)
  for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) grid[at(i, j, k)] = field(px(i), py(j), pz(k))

const cell = new Int32Array(NX * NY * NZ).fill(-1)
const pos = []
const nor = []
const zon = []
const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, (c >> 2) & 1])
const edges = []
for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if ([1, 2, 4].includes(a ^ b)) edges.push([a, b])

for (let i = 0; i < NX - 1; i++)
  for (let j = 0; j < NY - 1; j++)
    for (let k = 0; k < NZ - 1; k++) {
      const v = corners.map(([a, b, c]) => grid[at(i + a, j + b, k + c)])
      const inside = v.filter((t) => t < 0).length
      if (inside === 0 || inside === 8) continue
      let sx = 0, sy = 0, sz = 0, n = 0
      for (const [a, b] of edges) {
        if (v[a] < 0 === v[b] < 0) continue
        const t = v[a] / (v[a] - v[b])
        sx += corners[a][0] + t * (corners[b][0] - corners[a][0])
        sy += corners[a][1] + t * (corners[b][1] - corners[a][1])
        sz += corners[a][2] + t * (corners[b][2] - corners[a][2])
        n++
      }
      let p = [px(i + sx / n), py(j + sy / n), pz(k + sz / n)]
      let g
      for (let s = 0; s < 6; s++) {
        g = gradient(...p)
        const d = field(...p) / Math.max(g[3], 0.3)
        p = p.map((t, q) => t - g[q] * d)
        if (k === 0) p[2] = 0
      }
      g = gradient(...p)
      if (k === 0) g[2] = 0
      cell[at(i, j, k)] = pos.length / 3
      pos.push(...p)
      nor.push(g[0], g[1], g[2])
      zon.push(...zones(...p, g))
    }

const idx = []
const quad = (a, b, c, d, flip) => {
  if (a < 0 || b < 0 || c < 0 || d < 0) return
  if (flip) idx.push(a, c, b, b, c, d)
  else idx.push(a, b, c, b, d, c)
}
for (let i = 1; i < NX - 1; i++)
  for (let j = 1; j < NY - 1; j++)
    for (let k = 1; k < NZ - 1; k++) {
      const s = grid[at(i, j, k)] < 0
      if (s !== grid[at(i + 1, j, k)] < 0)
        quad(cell[at(i, j - 1, k - 1)], cell[at(i, j, k - 1)], cell[at(i, j - 1, k)], cell[at(i, j, k)], !s)
      if (s !== grid[at(i, j + 1, k)] < 0)
        quad(cell[at(i - 1, j, k - 1)], cell[at(i - 1, j, k)], cell[at(i, j, k - 1)], cell[at(i, j, k)], !s)
      if (s !== grid[at(i, j, k + 1)] < 0)
        quad(cell[at(i - 1, j - 1, k)], cell[at(i, j - 1, k)], cell[at(i - 1, j, k)], cell[at(i, j, k)], !s)
    }

const count = pos.length / 3
const q = (arr, range) => Int16Array.from(arr, (t) => Math.round(Math.max(-1, Math.min(1, t / range)) * 32767))
const head = Buffer.alloc(12)
head.write('LKR1')
head.writeUInt32LE(count, 4)
head.writeUInt32LE(idx.length, 8)
const pad = Buffer.alloc((4 - ((count * 28) % 4)) % 4)
mkdirSync('public/car', { recursive: true })
const out = Buffer.concat([
  head,
  ...[q(pos, 2.5), q(nor, 1), q(zon, 0.2)].map((a) => Buffer.from(a.buffer)),
  pad,
  Buffer.from(Uint32Array.from(idx).buffer),
])
writeFileSync('public/car/body.bin', out)
console.log(`${count} tjemena, ${idx.length / 3} trouglova, ${(out.length / 1024).toFixed(0)} KB`)
