import gsap from 'gsap'
import * as THREE from 'three'
import type { FinishId, LightId } from '../config'
import { createCar } from './car'
import { buildEnvironment } from './environment'
import { FINISH } from './paint'

const EXPOSURE: Record<LightId, { exposure: number; lamps: number; floor: string; reflect: number }> = {
  day: { exposure: 0.62, lamps: 0.35, floor: '#4a4d52', reflect: 0.7 },
  studio: { exposure: 0.8, lamps: 0.7, floor: '#1b1c20', reflect: 0.7 },
  night: { exposure: 1.25, lamps: 1.7, floor: '#0b0d14', reflect: 0.62 },
}

export interface StudioOptions {
  modelUrl: string
  color: string
  finish: FinishId
  light: LightId
  /** Mirna kamera za izradu fotografija */
  still?: boolean
}

export class CarStudio {
  readonly renderer: THREE.WebGLRenderer
  readonly scene = new THREE.Scene()
  readonly camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60)
  readonly view = { azimuth: 0.72, polar: 1.4, distance: 9, x: 0, y: 0.56, lift: 0 }
  private readonly pmrem: THREE.PMREMGenerator
  private readonly env = new Map<LightId, THREE.Texture>()
  private parts!: Awaited<ReturnType<typeof createCar>>
  private floor!: THREE.Mesh<THREE.CircleGeometry, THREE.ShaderMaterial>
  private velocity = 0
  private idle = true
  private dragging = false
  private visible = true
  private frame = 0
  private last = 0
  private dirty = 4
  private mirror?: THREE.Object3D
  private quality = 2
  /** Telefoni i tableti: manja rezolucija, 30 fps kad se auto sam okreće. */
  private readonly light = matchMedia('(pointer: coarse)').matches || innerWidth < 900
  private slow = 0
  private cleanup: (() => void)[] = []

  private constructor(private readonly canvas: HTMLCanvasElement, private readonly options: StudioOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!options.still })
    this.renderer.toneMapping = THREE.NeutralToneMapping
    this.renderer.setClearAlpha(0)
    this.pmrem = new THREE.PMREMGenerator(this.renderer)
  }

  static async create(canvas: HTMLCanvasElement, options: StudioOptions) {
    const studio = new CarStudio(canvas, options)
    try {
      await studio.init()
    } catch (error) {
      studio.dispose()
      throw error
    }
    return studio
  }

  private async init() {
    this.parts = await createCar(this.options.modelUrl)
    const { car, uniforms } = this.parts
    this.scene.add(car)

    // Odraz u podu: ista geometrija, ogledana ispod poluprovidnog poda
    const mirror = car.clone(true)
    mirror.scale.y = -1
    this.scene.add(mirror)
    this.mirror = mirror
    const memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8
    if (!this.options.still && this.light && (memory <= 3 || navigator.hardwareConcurrency <= 4)) mirror.visible = false

    this.floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 64).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        transparent: true,
        uniforms: { uColor: { value: new THREE.Color() }, uReflect: { value: 0.8 } },
        vertexShader: `varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vP; uniform vec3 uColor; uniform float uReflect;
          float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x,q.y),0.) - r; }
          void main(){
            float r = length(vP * vec2(.8, 1.));
            float contact = 1. - smoothstep(-.5, .42, box(vP, vec2(2.18, .9), .4));
            float glow = exp(-r * r * .085);
            vec3 c = uColor * glow * (1. - contact * .97);
            float near = 1. - smoothstep(1.6, 3.6, r);
            float a = mix(1., uReflect, near);
            a = max(a, contact * .97);
            a *= 1. - smoothstep(3.2, 6.2, r);
            gl_FragColor = vec4(c, a);
            #include <colorspace_fragment>
          }`,
      }),
    )
    this.floor.renderOrder = 2
    this.scene.add(this.floor)

    uniforms.uFrom.value.set(this.options.color)
    uniforms.uTo.value.set(this.options.color)
    this.applyFinish(this.options.finish, 0)
    this.applyLight(this.options.light, 0)

    this.resize()
    const ro = new ResizeObserver(() => this.resize())
    ro.observe(this.canvas.parentElement!)
    this.cleanup.push(() => ro.disconnect())
    await this.renderer.compileAsync(this.scene, this.camera)

    if (!this.options.still) {
      const io = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting
        if (this.visible) this.start()
      })
      io.observe(this.canvas)
      const wake = () => this.start()
      document.addEventListener('visibilitychange', wake)
      this.cleanup.push(() => io.disconnect(), () => document.removeEventListener('visibilitychange', wake))
      this.bindDrag()
      this.start()
    }
  }

  /* ---------- Javni dio ---------- */

  paint(color: string) {
    const { uFrom, uTo, uSweep } = this.parts.uniforms
    const next = new THREE.Color(color)
    if (next.equals(uTo.value)) return
    if (uSweep.value > 0.5) uFrom.value.copy(uTo.value)
    uTo.value.copy(next)
    gsap.killTweensOf(uSweep)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      uSweep.value = 1
      this.invalidate()
      return
    }
    uSweep.value = 0
    gsap.to(uSweep, { value: 1, duration: 1.7, ease: 'power1.inOut', onUpdate: () => this.invalidate() })
  }

  /** Bez mlaza, za birač boja koji šalje mnogo vrijednosti u sekundi. */
  tint(color: string) {
    const { uFrom, uTo, uSweep } = this.parts.uniforms
    gsap.killTweensOf(uSweep)
    uFrom.value.set(color)
    uTo.value.set(color)
    uSweep.value = 1
    this.invalidate()
  }

  applyFinish(id: FinishId, duration = 1.1) {
    const f = FINISH[id]
    const { material, uniforms } = this.parts
    const { pearl, flake, ...surface } = f
    const onUpdate = () => this.invalidate()
    gsap.to(material, { ...surface, duration, onUpdate })
    gsap.to(uniforms.uPearl, { value: pearl, duration, onUpdate })
    gsap.to(uniforms.uFlake, { value: flake, duration, onUpdate })
    if (!duration) {
      Object.assign(material, surface)
      uniforms.uPearl.value = pearl
      uniforms.uFlake.value = flake
    }
  }

  applyLight(id: LightId, duration = 0.9) {
    const preset = EXPOSURE[id]
    const swap = () => {
      let tex = this.env.get(id)
      if (!tex) this.env.set(id, (tex = buildEnvironment(this.pmrem, id, this.light ? 256 : 512)))
      this.scene.environment = tex
    }
    const { uLights } = this.parts.uniforms
    const { uColor, uReflect } = this.floor.material.uniforms
    const floor = new THREE.Color(preset.floor)
    if (!duration) {
      swap()
      this.renderer.toneMappingExposure = preset.exposure
      uLights.value = preset.lamps
      uColor.value.copy(floor)
      uReflect.value = preset.reflect
      this.invalidate()
      return
    }
    const onUpdate = () => this.invalidate()
    gsap.killTweensOf(this.renderer)
    gsap
      .timeline({ onUpdate })
      .to(this.renderer, { toneMappingExposure: 0.02, duration: duration * 0.35, ease: 'power2.in', onComplete: swap })
      .to(this.renderer, { toneMappingExposure: preset.exposure, duration: duration * 0.9, ease: 'power2.out' })
      .to(uLights, { value: preset.lamps, duration }, 0)
      .to(uColor.value, { r: floor.r, g: floor.g, b: floor.b, duration }, 0)
      .to(uReflect, { value: preset.reflect, duration }, 0)
  }

  setDamage(kind: number) {
    this.parts.uniforms.uDamage.value = kind
  }

  /** Samo auto, bez poda i odraza (za izrezane fotografije). */
  bare() {
    this.floor.visible = false
    this.mirror!.visible = false
  }

  /** Zaustavlja mlaz na pola puta (za fotografije procesa). */
  freezeSweep(from: string, at: number) {
    const { uFrom, uSweep } = this.parts.uniforms
    uFrom.value.set(from)
    uSweep.value = at
  }

  rotate(delta: number) {
    this.idle = false
    gsap.to(this.view, { azimuth: this.view.azimuth + delta, duration: 0.7, ease: 'power3.out', overwrite: 'auto', onUpdate: () => this.invalidate() })
  }

  invalidate() {
    this.dirty = 3
    this.start()
  }

  renderStill(position: [number, number, number], target: [number, number, number], fov: number) {
    this.camera.position.set(...position)
    this.camera.fov = fov
    this.camera.updateProjectionMatrix()
    this.camera.lookAt(...target)
    this.renderer.render(this.scene, this.camera)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    this.visible = false
    this.cleanup.forEach((f) => f())
    this.env.forEach((t) => t.dispose())
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh
      m.geometry?.dispose()
      const mats = m.material ? (Array.isArray(m.material) ? m.material : [m.material]) : []
      mats.forEach((x) => x.dispose())
    })
    this.pmrem.dispose()
    this.renderer.dispose()
  }

  /* ---------- Petlja ---------- */

  private start() {
    if (this.frame || !this.visible || document.hidden || this.options.still) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  private tick = (now: number) => {
    this.frame = 0
    if (!this.visible || document.hidden) return
    // Dok se auto samo lagano okreće, na telefonu je dovoljno oko 30 kadrova u sekundi
    const resting = this.light && this.idle && !this.dragging && this.dirty > 0 && this.dirty <= 2
    if (resting && now - this.last < 28) {
      this.frame = requestAnimationFrame(this.tick)
      return
    }
    const dt = Math.min(0.05, (now - this.last) / 1000)
    this.adapt(now - this.last, resting ? 56 : 38)
    this.last = now
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (this.idle && !this.dragging && !calm) {
      this.view.azimuth += dt * 0.1
      this.dirty = 2
    }
    if (!this.dragging && Math.abs(this.velocity) > 0.002) {
      this.view.azimuth += this.velocity * dt
      this.velocity *= Math.exp(-dt * 3.2)
      this.dirty = 2
    }
    if (this.dirty > 0) {
      this.dirty--
      this.placeCamera()
      this.renderer.render(this.scene, this.camera)
      this.frame = requestAnimationFrame(this.tick)
    }
  }

  /** Na slabijim uređajima prvo smanjuje rezoluciju, pa gasi odraz u podu. */
  private adapt(ms: number, limit: number) {
    this.slow = ms > limit ? this.slow + 1 : Math.max(0, this.slow - 0.5)
    if (this.slow < 14 || this.quality === 0) return
    this.slow = 0
    this.quality--
    if (this.quality === 0) this.mirror!.visible = false
    this.resize()
  }

  private placeCamera() {
    const { azimuth, polar, distance, x, y, lift } = this.view
    const s = Math.sin(polar)
    this.camera.position.set(Math.sin(azimuth) * s * distance, Math.cos(polar) * distance + y, Math.cos(azimuth) * s * distance)
    this.camera.lookAt(0, y + lift, 0)
    if (x) this.camera.translateX(x)
  }

  private resize() {
    const box = this.canvas.parentElement!
    const w = box.clientWidth
    const h = box.clientHeight
    if (!w || !h) return
    const aspect = w / h
    this.renderer.setPixelRatio(this.options.still ? 2 : Math.min(devicePixelRatio, this.quality < 2 ? 1 : this.light ? 1.5 : 2))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = aspect
    // Auto uvijek staje po širini, i kad je bočno okrenut
    const vfov = (this.camera.fov * Math.PI) / 180
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect)
    this.view.distance = Math.max(aspect > 1.2 ? 8.2 : 6, 2.62 / Math.tan(hfov / 2) + 0.7)
    this.camera.updateProjectionMatrix()
    this.invalidate()
  }

  private bindDrag() {
    const el = this.canvas
    let px = 0
    let py = 0
    let t = 0
    const down = (e: PointerEvent) => {
      if (e.button) return
      this.dragging = true
      this.idle = false
      this.velocity = 0
      gsap.killTweensOf(this.view, 'azimuth')
      px = e.clientX
      py = e.clientY
      t = performance.now()
      el.setPointerCapture(e.pointerId)
      el.dataset.dragging = 'true'
    }
    const move = (e: PointerEvent) => {
      if (!this.dragging) return
      const now = performance.now()
      const d = -((e.clientX - px) / el.clientWidth) * Math.PI * (el.clientWidth < 700 ? 1.3 : 1.7)
      this.view.azimuth += d
      if (e.pointerType === 'mouse') this.view.polar = Math.min(1.5, Math.max(0.85, this.view.polar - (e.clientY - py) * 0.003))
      this.velocity = this.velocity * 0.6 + (d / Math.max(0.008, (now - t) / 1000)) * 0.4
      px = e.clientX
      py = e.clientY
      t = now
      this.invalidate()
    }
    const up = () => {
      if (!this.dragging) return
      this.dragging = false
      if (performance.now() - t > 90) this.velocity = 0
      delete el.dataset.dragging
      this.invalidate()
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') this.rotate(-0.4)
      else if (e.key === 'ArrowRight') this.rotate(0.4)
      else return
      e.preventDefault()
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('keydown', key)
    this.cleanup.push(() => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('keydown', key)
    })
  }
}
