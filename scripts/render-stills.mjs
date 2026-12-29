/**
 * Slike sajta snimljene iz istog 3D modela (public/stills).
 * Traži pokrenut `npm run dev` i Playwright sa Chromiumom.
 *   npm run stills            sve slike
 *   npm run stills -- vrata   samo one čije ime počinje sa "vrata"
 */
import { createRequire } from 'node:module'
import { mkdirSync, writeFileSync } from 'node:fs'

const { chromium } = createRequire(import.meta.url)('playwright')
const only = process.argv[2] ?? ''
const url = process.env.STILLS_URL ?? 'http://localhost:5173'

const pair = (name, options, damage, position, target, fov) => [
  { name: `${name}-prije`, options, damage, position, target, fov, size: [800, 500] },
  { name: `${name}-poslije`, options, damage: 0, position, target, fov, size: [800, 500] },
]
const step = (n, extra) => ({ name: `proces-${n}`, damage: 0, position: [5.6, 1.35, 4.6], target: [0.35, 0.52, 0], fov: 23, size: [800, 560], ...extra })
const SHOTS = [
  step(1, { options: { color: '#8f1015', finish: 'gloss', light: 'studio' }, damage: 2 }),
  step(2, { options: { color: '#85888a', finish: 'matte', light: 'studio' } }),
  step(3, { options: { color: '#a80a10', finish: 'gloss', light: 'studio' }, sweep: { from: '#85888a', at: 0.47 } }),
  step(4, { options: { color: '#a80a10', finish: 'gloss', light: 'day' } }),
  ...pair('vrata', { color: '#7c8084', finish: 'gloss', light: 'studio' }, 1, [1.3, 1.15, 4.1], [0.02, 0.62, 0.9], 21),
  ...pair('branik', { color: '#c40a10', finish: 'gloss', light: 'studio' }, 2, [4.9, 1.2, 3], [1.75, 0.52, 0.6], 20),
  ...pair('grad', { color: '#0d1f4a', finish: 'metallic', light: 'day' }, 3, [4.4, 2.1, 1.3], [1.35, 0.7, 0.1], 23),
  ...[['siva', '#a9adb1', 'metallic'], ['bijela', '#e6e7e8', 'gloss'], ['crna', '#17181b', 'gloss']].map(([n, color, finish]) => ({
    name: `flota-${n}`, options: { color, finish, light: 'day' }, damage: 0, bare: true, alpha: true, position: [3.4, 1.25, 9], target: [0, 0.76, 0], fov: 13.4, size: [700, 300],
  })),
  { name: 'auto', options: { color: '#c40a10', finish: 'gloss', light: 'studio' }, damage: 0, position: [6, 1.5, 5.4], target: [0, 0.5, 0], fov: 21, size: [800, 420], alpha: true },
  { name: 'komora', options: { color: '#7c8084', finish: 'metallic', light: 'studio' }, damage: 0, position: [-1.2, 1.5, 6.4], target: [-0.35, 0.72, 0], fov: 22, size: [800, 500] },
  { name: 'linija', options: { color: '#131416', finish: 'gloss', light: 'studio' }, damage: 0, position: [-6.2, 1.25, 3.6], target: [-0.5, 0.62, 0.1], fov: 17, size: [800, 700] },
]

const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
mkdirSync('public/stills', { recursive: true })
await Promise.all(
  [0, 1, 2].map(async (lane) => {
    const page = await browser.newPage({ deviceScaleFactor: 2 })
    page.on('pageerror', (e) => console.error(e.message))
    for (const s of SHOTS.filter((x) => x.name.startsWith(only)).filter((_, i) => i % 3 === lane)) {
      await page.setViewportSize({ width: s.size[0], height: s.size[1] })
      await page.goto(`${url}/scripts/stills.html`)
      await page.waitForFunction('window.ready')
      const data = await page.evaluate(async (shot) => {
        await window.make(shot.options)
        window.studio.setDamage(shot.damage)
        if (shot.bare) window.studio.bare()
        if (shot.sweep) window.studio.freezeSweep(shot.sweep.from, shot.sweep.at)
        window.studio.renderStill(shot.position, shot.target, shot.fov)
        const src = document.querySelector('canvas')
        const out = document.createElement('canvas')
        out.width = src.width
        out.height = src.height
        const g = out.getContext('2d')
        if (!shot.alpha) {
          g.fillStyle = '#0b0b0d'
          g.fillRect(0, 0, out.width, out.height)
        }
        g.drawImage(src, 0, 0)
        return out.toDataURL('image/webp', 0.84)
      }, s)
      const file = Buffer.from(data.split(',')[1], 'base64')
      writeFileSync(`public/stills/${s.name}.webp`, file)
      console.log(s.name, `${(file.length / 1024).toFixed(0)} KB`)
    }
  }),
)
await browser.close()
