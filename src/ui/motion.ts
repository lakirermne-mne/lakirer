import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import type { RefObject } from 'react'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)
export { gsap, ScrollTrigger, useGSAP }

export const MOTION = '(prefers-reduced-motion: no-preference)'

/**
 * Zajednička pravila pokreta u sekciji:
 * [data-title] otkriva red po red, [data-rise] ulazi u grupi, [data-drift] je paralaks.
 */
export function useReveal(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MOTION, () => {
        gsap.utils.toArray<HTMLElement>('[data-title]').forEach((el) => {
          SplitText.create(el, {
            type: 'lines',
            mask: 'lines',
            autoSplit: true,
            onSplit: (s) => {
              gsap.set(s.masks, { paddingBottom: '0.16em', marginBottom: '-0.16em' })
              return gsap.from(s.lines, {
                yPercent: 118,
                duration: 1.1,
                ease: 'power4.out',
                stagger: 0.09,
                scrollTrigger: { trigger: el, start: 'top 88%', once: true },
              })
            },
          })
        })
        ScrollTrigger.batch('[data-rise]', {
          start: 'top 92%',
          once: true,
          onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, duration: 0.95, ease: 'power3.out', stagger: 0.08 }),
        })
        gsap.set('[data-rise]', { y: 38, autoAlpha: 0 })
        gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
          const by = Number(el.dataset.drift) || 8
          gsap.fromTo(
            el,
            { yPercent: -by },
            { yPercent: by, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })
      })
    },
    { scope },
  )
}
