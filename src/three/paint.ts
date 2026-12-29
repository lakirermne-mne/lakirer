import * as THREE from 'three'
import type { FinishId } from '../config'

/** Stanje mlaza: 0 = stara boja, 1 = nova boja preko cijelog auta. */
export interface PaintUniforms {
  uFrom: { value: THREE.Color }
  uTo: { value: THREE.Color }
  uSweep: { value: number }
  uPearl: { value: number }
  uFlake: { value: number }
  uLights: { value: number }
  uDamage: { value: number }
}

export const FINISH: Record<FinishId, { metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; pearl: number; flake: number }> = {
  gloss: { metalness: 0, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.025, pearl: 0, flake: 0 },
  metallic: { metalness: 0.72, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.03, pearl: 0, flake: 1 },
  matte: { metalness: 0.12, roughness: 0.5, clearcoat: 0.02, clearcoatRoughness: 0.5, pearl: 0, flake: 0 },
  pearl: { metalness: 0.45, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.025, pearl: 1, flake: 0.55 },
}

const HEAD = /* glsl */ `
varying vec3 vObj;
varying vec4 vZa;
varying vec4 vZb;
uniform vec3 uFrom;
uniform vec3 uTo;
uniform float uSweep;
uniform float uPearl;
uniform float uFlake;
uniform float uLights;
uniform float uDamage;

float h31(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float n3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float edge(float d){ float w = max(fwidth(d), 1e-5); return 1. - smoothstep(-w*.6, w*.6, d); }
float seam(float d, float w){ float a = abs(d); float f = max(fwidth(d), 1e-5); return 1. - smoothstep(w, w + f*1.2, a); }

/* Oštećenja za prikaz "prije": x = visina udubljenja, y = ogrebotina, z = prajmer */
float dent(vec3 p, vec3 c, float r){ float d = length(p - c) / r; return exp(-d*d*2.6); }
float damageHeight(vec3 p){
  float h = 0.;
  if (uDamage < .5) return 0.;
  if (uDamage < 1.5) {
    h -= .05 * dent(p*vec3(1.,1.5,1.), vec3(.2,.6*1.5,.92), .17);
    h -= .014 * dent(p*vec3(.35,3.2,1.), vec3(.1*.35,.5*3.2,.92), .13);
    h -= .02 * dent(p*vec3(1.2,1.,1.), vec3(-.12*1.2,.52,.92), .13);
    h += .006 * (n3(p*16.)-.5) * dent(p, vec3(.1,.58,.92), .3);
  } else if (uDamage < 2.5) {
    h -= .05 * dent(p*vec3(1.3,1.,1.), vec3(1.95*1.3,.5,.72), .17);
    h -= .02 * dent(p, vec3(1.78,.62,.86), .13);
    h += .012 * (n3(p*14.)-.5) * dent(p, vec3(1.92,.52,.75), .3);
  } else {
    vec2 g = p.xz * 9.5;
    for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) {
      vec2 c = floor(g) + vec2(float(i), float(j));
      float r1 = h31(vec3(c, 3.1)), r2 = h31(vec3(c, 7.7)), r3 = h31(vec3(c, 1.3));
      if (r3 < .42) continue;
      vec2 o = c + vec2(r1, r2);
      float rad = .2 + .22 * r3;
      float d = length(g - o) / rad;
      h -= .0034 * (r3) * exp(-d*d*2.2);
    }
  }
  return h;
}
vec2 scratches(vec3 p){
  vec2 q; vec3 c; float ang;
  if (uDamage < .5 || uDamage > 2.5) return vec2(0.);
  if (uDamage < 1.5) { q = p.xy; c = vec3(.1,.57,.33); ang = .1; }
  else { q = vec2(p.x*.6 - p.z*.9, p.y); c = vec3(1.92*.6-.75*.9,.5,.26); ang = -.18; }
  vec2 r = q - c.xy;
  r = mat2(cos(ang), -sin(ang), sin(ang), cos(ang)) * r;
  float m = 0., deep = 0.;
  for (int i=0;i<9;i++) {
    float fi = float(i);
    float s1 = h31(vec3(fi,2.,5.)), s2 = h31(vec3(fi,9.,1.)), s3 = h31(vec3(fi,4.,8.));
    float y0 = (s1-.5)*.2 + r.x*(s2-.5)*.16 + .006*sin(r.x*22.+fi);
    float w = .0009 + .0022*s3*s3 + .0012*n3(vec3(r.x*60.,fi,1.));
    float l = smoothstep(c.z, c.z*.5, abs(r.x - (s2-.5)*.2) / (.5+.7*s3));
    float k = (1.-smoothstep(w, w+.0012, abs(r.y-y0))) * l;
    k *= smoothstep(.12,.4,n3(vec3(r.x*24.,fi*3.,2.)));
    m = max(m, k); if (s3>.55) deep = max(deep, k);
  }
  vec2 rr = mat2(.8,.6,-.6,.8) * r;
  float patchy = n3(vec3(rr*24.,1.)) *.55 + n3(vec3(r.yx*58.,4.))*.28 + n3(vec3(rr*170.,9.))*.17;
  float core = smoothstep(.62,.74, patchy * smoothstep(.17,.02,length(r*vec2(.7,2.))) * 1.5);
  return vec2(max(m, core), max(deep*.8, core));
}
`

/** Ubacuje zone, spojeve panela, mlaz boje i oštećenja u fizički materijal. */
export function createPaint(): { material: THREE.MeshPhysicalMaterial; uniforms: PaintUniforms } {
  const uniforms: PaintUniforms = {
    uFrom: { value: new THREE.Color('#888') },
    uTo: { value: new THREE.Color('#888') },
    uSweep: { value: 1 },
    uPearl: { value: 0 },
    uFlake: { value: 0 },
    uLights: { value: 0.6 },
    uDamage: { value: 0 },
  }
  const material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, clearcoat: 1, alphaToCoverage: true })

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute vec4 za; attribute vec4 zb;
        varying vec3 vObj; varying vec4 vZa; varying vec4 vZb;`,
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vObj = position; vZa = za * .2; vZb = zb * .2;`)

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace(
        '#include <color_fragment>',
        /* glsl */ `
        #include <color_fragment>
        // Otvori za točkove
        float wf = length(vec2(vObj.x - 1.36, vObj.y - .345)) - .392;
        float wr = length(vec2(vObj.x + 1.3, vObj.y - .345)) - .398;
        float arch = min(wf, wr);
        if (abs(vObj.z) > .45) {
          float aw = max(fwidth(arch), 1e-5);
          diffuseColor.a = smoothstep(-aw*.7, aw*.7, arch);
          if (diffuseColor.a < .02) discard;
        }

        float kGlass = edge(vZa.x);
        float kLamp = edge(vZb.x);
        float kVent = edge(vZb.y);
        float kTail = edge(vZb.z);
        float kTrim = edge(vZb.w);
        float kSeam = max(max(seam(vZa.y, .0021), seam(vZa.z, .0021)), seam(vZa.w, .0021));
        kSeam *= (1.-kGlass) * (1.-kLamp) * (1.-kVent) * (1.-kTrim);
        float kSeal = seam(vZa.x - .006, .006) * (1.-kGlass);
        float kLip = 1. - smoothstep(.004, .011, arch);
        if (abs(vObj.z) < .45) kLip = 0.;
        // Ručka na vratima
        vec2 hd = abs(vec2(vObj.x + .3, vObj.y - .765)) - vec2(.085, .004);
        float handle = length(max(hd, 0.)) - .012;
        float kHandle = seam(handle, .0018) * step(.6, abs(vObj.z));

        // Mlaz boje prelazi od nosa ka repu
        float grain = n3(vObj * 9.) * .22 + n3(vObj * 120.) * .1;
        float front = mix(2.75, -2.75, uSweep);
        float cover = smoothstep(-.07, .12, vObj.x + grain - .16 - front);
        vec3 paint = mix(uFrom, uTo, cover);
        float wet = cover * (1. - smoothstep(0., .9, vObj.x - front)) * step(uSweep, .999);

        vec3 nv = normalize(vNormal);
        float fres = 1. - clamp(dot(nv, normalize(vViewPosition)), 0., 1.);
        vec3 shifted = paint.brg * .55 + vec3(.24,.1,.34);
        paint = mix(paint, mix(paint * 1.1 + .03, shifted, smoothstep(.25, .95, fres)), uPearl * .6);

        vec2 scr = scratches(vObj);
        vec3 primer = mix(vec3(.62,.62,.6), vec3(.2,.17,.15), smoothstep(.55,.95, scr.y * (n3(vObj.zyx*34.)*.6 + n3(vObj*140.)*.4) * 1.75));
        paint = mix(paint, primer, scr.x * .85);

        float kBlack = max(max(kGlass, kVent), max(kTrim, kSeal));
        vec3 dark = mix(vec3(.012), vec3(.018), kTrim);
        diffuseColor.rgb = mix(paint, dark, kBlack);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.03,.032,.036), kLamp);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.22,.0,.005), kTail);
        diffuseColor.rgb *= 1. - .94 * max(kSeam, kHandle);
        diffuseColor.rgb *= 1. - .6 * kLip;
        // Mrežica usisnika
        vec2 mesh = abs(fract(vec2(vObj.z*.5 + vObj.y*.86, vObj.z*.5 - vObj.y*.86) * 46.) - .5);
        diffuseColor.rgb += kVent * .035 * smoothstep(.38,.46, max(mesh.x, mesh.y));
        // Meko zatamnjenje pri podu
        float ao = smoothstep(.1, .5, vObj.y) * .4 + .6;
        diffuseColor.rgb *= ao;
        float kNonPaint = max(max(kBlack, kLamp), max(kTail, max(kSeam, kHandle)));
        float kSmooth = max(kGlass, max(kLamp, kTail));
        `,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, .16, wet * .6);
        roughnessFactor = mix(roughnessFactor, .75, max(max(kVent, kTrim), max(kSeal, scr.x)));
        roughnessFactor = mix(roughnessFactor, .06, kSmooth);`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
        metalnessFactor *= 1. - max(kNonPaint, scr.x);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          // Metalne ljuspice, gase se kad postanu sitnije od piksela
          vec3 cellP = floor(vObj * 420.);
          float lod = 1. - smoothstep(.25, 1.1, length(fwidth(vObj)) * 420.);
          vec3 fl = vec3(h31(cellP), h31(cellP + 17.), h31(cellP + 41.)) - .5;
          normal = normalize(normal + fl * .22 * uFlake * lod * (1. - kNonPaint));
        }
        if (uDamage > .5) {
          float hgt = damageHeight(vObj) - scr.y * .0006;
          vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
          vec3 r1 = cross(dpy, nonPerturbedNormal), r2 = cross(nonPerturbedNormal, dpx);
          float det = dot(dpx, r1);
          vec3 grad = sign(det) * (dFdx(hgt) * r1 + dFdy(hgt) * r2);
          normal = normalize(abs(det) * normal - grad * (1. - kNonPaint));
        }`,
      )
      .replace(
        '#include <clearcoat_normal_fragment_maps>',
        `#include <clearcoat_normal_fragment_maps>
        #ifdef USE_CLEARCOAT
        if (uDamage > .5) clearcoatNormal = normal;
        #endif`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        {
          float line = seam(vZb.x + .019, .0045) * kLamp;
          float core = kLamp * smoothstep(.012, .0, abs(vZb.x + .045));
          totalEmissiveRadiance += vec3(.86,.93,1.) * (line * 4.5 + core * 1.1) * uLights;
          float bar = kTail * (.55 + .45 * smoothstep(.0,.016,-vZb.z));
          totalEmissiveRadiance += vec3(1.,.02,.015) * bar * (1.1 + 1.5 * uLights);
        }`,
      )
      .replace(
        '#include <opaque_fragment>',
        `outgoingLight *= smoothstep(.135, .2, vObj.y) + step(abs(vObj.y), .06);
        #include <opaque_fragment>`,
      )
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
        #ifdef USE_CLEARCOAT
          material.clearcoat *= 1. - max(max(kVent, kTrim), max(kSeal, max(kSeam, scr.x * .8)));
          material.clearcoat = max(material.clearcoat, max(kSmooth, wet));
          material.clearcoatRoughness = mix(material.clearcoatRoughness, .03, max(kSmooth, wet));
          if (uDamage > .5) material.clearcoatRoughness = max(material.clearcoatRoughness, .09);
        #endif`,
      )
  }
  return { material, uniforms }
}
