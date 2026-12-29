import * as THREE from 'three'
import type { LightId } from '../config'

type Panel = { at: [number, number, number]; size: [number, number]; color: string; power: number }

/** Raspored svjetlosnih panela u komori. Oni crtaju odsjaje na laku. */
const RIGS: Record<LightId, { room: string; floor: string; panels: Panel[] }> = {
  studio: {
    room: '#0b0c0e',
    floor: '#08080a',
    panels: [
      { at: [0, 5, 1.5], size: [9, 0.8], color: '#ffffff', power: 17 },
      { at: [0, 5, -1.5], size: [9, 0.8], color: '#ffffff', power: 17 },
      { at: [0, 2.1, 7], size: [11, 0.7], color: '#f3f6ff', power: 9 },
      { at: [0, 2.1, -7], size: [11, 0.7], color: '#f3f6ff', power: 9 },
      { at: [7.5, 2.4, 0], size: [5, 1.3], color: '#ffffff', power: 7 },
      { at: [-7.5, 2.4, 0], size: [5, 1.1], color: '#ffffff', power: 7 },
    ],
  },
  day: {
    room: '#8d99a6',
    floor: '#3c3d3e',
    panels: [
      { at: [0, 6, 0], size: [12, 7], color: '#eef5ff', power: 4.2 },
      { at: [3, 4.6, 6], size: [4, 2], color: '#fff3df', power: 16 },
      { at: [0, 1.6, -8], size: [14, 1.6], color: '#dfeaf5', power: 2.2 },
      { at: [8, 1.7, 0], size: [12, 1.6], color: '#e6edf5', power: 2.4 },
      { at: [-8, 1.7, 0], size: [12, 1.6], color: '#e6edf5', power: 2.2 },
    ],
  },
  night: {
    room: '#030407',
    floor: '#030304',
    panels: [
      { at: [1, 5, 0], size: [10, 0.35], color: '#9fc3ff', power: 15 },
      { at: [-2, 1.7, 7], size: [6, 0.35], color: '#ffd2a1', power: 12 },
      { at: [3, 2.6, -7], size: [8, 0.4], color: '#6ea2ff', power: 13 },
      { at: [7.5, 2, 1], size: [2.5, 0.4], color: '#bcd4ff', power: 10 },
      { at: [-7.5, 1.9, -1], size: [5, 0.4], color: '#ff5a4a', power: 6 },
    ],
  },
}

export function buildEnvironment(pmrem: THREE.PMREMGenerator, id: LightId, size = 512) {
  const rig = RIGS[id]
  const scene = new THREE.Scene()
  const disposables: { dispose(): void }[] = []
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(20, 12, 20),
    [0, 1, 2, 3, 4, 5].map((f) => new THREE.MeshBasicMaterial({ color: f === 3 ? rig.floor : rig.room, side: THREE.BackSide })),
  )
  room.position.y = 5.2
  scene.add(room)
  disposables.push(room.geometry, ...(room.material as THREE.Material[]))
  for (const p of rig.panels) {
    const material = new THREE.MeshBasicMaterial({ color: new THREE.Color(p.color).multiplyScalar(p.power), side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(...p.size), material)
    mesh.position.set(...p.at)
    mesh.lookAt(0, 0.6, 0)
    if (Math.abs(p.at[1]) > 4.5 && Math.abs(p.at[2]) < 2) mesh.rotation.set(Math.PI / 2, 0, 0)
    scene.add(mesh)
    disposables.push(mesh.geometry, material)
  }
  const target = pmrem.fromScene(scene, 0.012, 0.1, 40, { size })
  disposables.forEach((d) => d.dispose())
  return target.texture
}
