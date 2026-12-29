import * as THREE from 'three'
import { createPaint } from './paint'
import { createWheel } from './wheels'

function parseBody(buffer: ArrayBuffer) {
  const view = new DataView(buffer)
  const n = view.getUint32(4, true)
  const m = view.getUint32(8, true)
  let o = 12
  const pos = new Int16Array(buffer, o, n * 3)
  o += n * 6
  const nor = new Int16Array(buffer, o, n * 3)
  o += n * 6
  const zon = new Int16Array(buffer, o, n * 8)
  o += n * 16
  o += (4 - (o % 4)) % 4
  const idx = new Uint32Array(buffer, o, m)

  // Druga polovina karoserije nastaje ogledanjem po z osi
  const P = new Float32Array(n * 6)
  const N = new Int16Array(n * 6)
  const A = new Int16Array(n * 8)
  const B = new Int16Array(n * 8)
  const k = 2.5 / 32767
  for (let i = 0; i < n; i++) {
    for (let s = 0; s < 2; s++) {
      const j = i + s * n
      const f = s ? -1 : 1
      P[j * 3] = pos[i * 3] * k
      P[j * 3 + 1] = pos[i * 3 + 1] * k
      P[j * 3 + 2] = pos[i * 3 + 2] * k * f
      N[j * 3] = nor[i * 3]
      N[j * 3 + 1] = nor[i * 3 + 1]
      N[j * 3 + 2] = nor[i * 3 + 2] * f
      for (let c = 0; c < 4; c++) {
        A[j * 4 + c] = zon[i * 8 + c]
        B[j * 4 + c] = zon[i * 8 + 4 + c]
      }
    }
  }
  const I = new Uint32Array(m * 2)
  I.set(idx)
  for (let t = 0; t < m; t += 3) {
    I[m + t] = idx[t] + n
    I[m + t + 1] = idx[t + 2] + n
    I[m + t + 2] = idx[t + 1] + n
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(P, 3))
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true))
  g.setAttribute('za', new THREE.BufferAttribute(A, 4, true))
  g.setAttribute('zb', new THREE.BufferAttribute(B, 4, true))
  g.setIndex(new THREE.BufferAttribute(I, 1))
  g.computeBoundingSphere()
  return g
}

export async function createCar(url: string) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Model nije učitan (${res.status})`)
  const geometry = parseBody(await res.arrayBuffer())
  const { material, uniforms } = createPaint()

  const car = new THREE.Group()
  car.add(new THREE.Mesh(geometry, material))

  const shade = new THREE.MeshBasicMaterial({ color: 0x030303 })
  const well = new THREE.MeshBasicMaterial({ color: 0x030303, side: THREE.BackSide })
  const gloss = new THREE.MeshStandardMaterial({ color: 0x08080a, roughness: 0.55 })
  const rim = new THREE.MeshStandardMaterial({ color: 0xa3a6ac, metalness: 1, roughness: 0.24 })
  const tyre = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, roughness: 0.82 })
  const disc = new THREE.MeshStandardMaterial({ color: 0x77797d, metalness: 1, roughness: 0.34 })
  const caliper = new THREE.MeshPhysicalMaterial({ color: 0xc4121a, roughness: 0.4, clearcoat: 1 })

  const spins: THREE.Group[] = []
  for (const [x, w] of [[1.36, 0.25], [-1.3, 0.29]]) {
    // Unutrašnjost blatobrana
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.76, 48, 1, true).rotateX(Math.PI / 2), well)
    liner.position.set(x, 0.345, 0)
    car.add(liner)
    for (const s of [1, -1]) {
      const wheel = createWheel(w, { rim, tyre, disc, caliper })
      wheel.group.position.set(x, 0.345, s * (x > 0 ? 0.835 : 0.845))
      if (s < 0) wheel.group.rotation.y = Math.PI
      spins.push(wheel.spin)
      car.add(wheel.group)
    }
  }
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.06, 1.3), shade)
  floor.position.set(0, 0.17, 0)
  car.add(floor)

  // Splitter, pragovi i peraja difuzora
  const splitter = new THREE.Shape()
  splitter.moveTo(1.8, -0.82)
  splitter.quadraticCurveTo(2.3, -0.62, 2.31, 0)
  splitter.quadraticCurveTo(2.3, 0.62, 1.8, 0.82)
  const sp = new THREE.Mesh(new THREE.ExtrudeGeometry(splitter, { depth: 0.014, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, curveSegments: 40 }), gloss)
  sp.rotation.x = Math.PI / 2
  sp.position.y = 0.152
  car.add(sp)
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.012), gloss)
    fin.position.set(-2.0, 0.2, i * 0.17)
    fin.rotation.z = -0.25
    car.add(fin)
  }
  for (const z of [-0.5, 0.5]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.047, 0.16, 40, 1, true).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8a8c90, metalness: 1, roughness: 0.25, side: THREE.DoubleSide }))
    pipe.position.set(-2.09, 0.265, z)
    car.add(pipe)
  }

  // Retrovizori u boji karoserije
  const mirrorGeo = new THREE.SphereGeometry(1, 40, 28)
  mirrorGeo.scale(0.075, 0.052, 0.105)
  const far = new Float32Array(mirrorGeo.getAttribute('position').count * 4).fill(1)
  mirrorGeo.setAttribute('za', new THREE.BufferAttribute(far, 4))
  mirrorGeo.setAttribute('zb', new THREE.BufferAttribute(far, 4))
  for (const s of [1, -1]) {
    const mirror = new THREE.Mesh(mirrorGeo, material)
    mirror.position.set(0.5, 0.965, s * 0.915)
    mirror.rotation.y = s * 0.16
    const stem = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.018, 0.2), gloss)
    stem.position.set(0.52, 0.93, s * 0.8)
    stem.rotation.x = s * -0.25
    car.add(mirror, stem)
  }
  return { car, material, uniforms, spins }
}
