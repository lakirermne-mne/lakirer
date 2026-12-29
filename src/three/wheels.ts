import * as THREE from 'three'

const R = 0.345

/** Točak: guma, bačva, dupli kraci, disk i kliješta. Spoljna strana gleda ka +z. */
export function createWheel(width: number, materials: { rim: THREE.Material; tyre: THREE.Material; disc: THREE.Material; caliper: THREE.Material }) {
  const group = new THREE.Group()
  const spin = new THREE.Group()
  const hw = width / 2

  const lathe = (pts: number[][], mat: THREE.Material, seg = 72) => {
    const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg)
    g.rotateX(Math.PI / 2)
    return new THREE.Mesh(g, mat)
  }

  const rr = 0.268
  spin.add(
    lathe(
      [
        [rr, -hw + 0.012], [rr + 0.022, -hw], [R - 0.026, -hw + 0.004], [R - 0.008, -hw + 0.02], [R, -hw + 0.045],
        [R, hw - 0.045], [R - 0.008, hw - 0.02], [R - 0.026, hw - 0.004], [rr + 0.022, hw], [rr, hw - 0.012],
      ],
      materials.tyre,
    ),
    lathe(
      [
        [0.236, -hw + 0.02], [0.236, hw - 0.075], [0.25, hw - 0.03], [0.262, hw - 0.018], [rr + 0.004, hw - 0.004],
        [rr + 0.008, hw - 0.008], [rr + 0.002, hw - 0.022],
      ],
      materials.rim,
    ),
  )

  // Krak: blago zakrivljen, sužava se ka obodu
  const shape = new THREE.Shape()
  shape.moveTo(0.04, -0.017)
  shape.lineTo(0.15, -0.0125)
  shape.quadraticCurveTo(0.215, -0.012, 0.256, -0.022)
  shape.lineTo(0.256, 0.006)
  shape.quadraticCurveTo(0.215, 0.007, 0.15, 0.0075)
  shape.lineTo(0.04, 0.012)
  const spoke = new THREE.ExtrudeGeometry(shape, { depth: 0.018, bevelEnabled: true, bevelSize: 0.0035, bevelThickness: 0.005, bevelSegments: 2, curveSegments: 8 })
  const pos = spoke.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const r = Math.hypot(pos.getX(i), pos.getY(i))
    pos.setZ(i, pos.getZ(i) + 0.05 * Math.pow(r / 0.256, 2) - 0.05)
  }
  spoke.computeVertexNormals()
  const count = 10
  const spokes = new THREE.InstancedMesh(spoke, materials.rim, count)
  const m = new THREE.Matrix4()
  for (let i = 0; i < count; i++) {
    const pair = i % 2 ? 0.17 : -0.17
    const a = (Math.floor(i / 2) / (count / 2)) * Math.PI * 2 + pair + Math.PI / 2
    m.makeRotationZ(a)
    m.setPosition(0, 0, hw - 0.036)
    spokes.setMatrixAt(i, m)
  }
  spokes.computeBoundingSphere()
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 0.035, 40).rotateX(Math.PI / 2), materials.rim)
  hub.position.z = hw - 0.068
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.012, 32).rotateX(Math.PI / 2), materials.tyre)
  cap.position.z = hw - 0.05
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.026, 56).rotateX(Math.PI / 2), materials.disc)
  disc.position.z = hw - 0.135
  spin.add(spokes, hub, cap, disc)

  const cal = new THREE.Shape()
  cal.absarc(0, 0, 0.212, -0.5, 0.5, false)
  cal.absarc(0, 0, 0.128, 0.5, -0.5, true)
  const caliper = new THREE.Mesh(
    new THREE.ExtrudeGeometry(cal, { depth: 0.05, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2 }),
    materials.caliper,
  )
  caliper.position.z = hw - 0.142
  caliper.rotation.z = Math.PI * 0.86
  group.add(spin, caliper)
  return { group, spin }
}
