import { useEffect, useRef, useState } from 'react'
import { accentFrom } from './color'
import { COLORS, type FinishId, type LightId } from './config'
import { EMPTY, type Selection } from './estimate'
import { BeforeAfter } from './sections/BeforeAfter'
import { Contact } from './sections/Contact'
import { Estimator } from './sections/Estimator'
import { Fleet } from './sections/Fleet'
import { Footer } from './sections/Footer'
import { Hero } from './sections/Hero'
import { Master } from './sections/Master'
import { Nav } from './sections/Nav'
import { Process } from './sections/Process'
import { StudioBanner } from './ui/StudioBanner'
import { Services } from './sections/Services'
import { Technology } from './sections/Technology'
import { FloatingContact } from './ui/FloatingContact'
import { ViberHelp } from './ui/ViberHelp'
import { useReveal } from './ui/motion'

export interface Paint {
  name: string
  hex: string
  finish: FinishId
  light: LightId
}

export function App() {
  const main = useRef<HTMLElement>(null)
  const [paint, setPaint] = useState<Paint>({ ...COLORS[1], finish: 'gloss', light: 'studio' })
  const [selection, setSelection] = useState<Selection>(EMPTY)
  const [company, setCompany] = useState(false)
  useReveal(main)

  // Akcenat cijelog sajta prati boju koju je posjetilac izabrao
  useEffect(() => {
    document.documentElement.style.setProperty('--paint', accentFrom(paint.hex))
  }, [paint.hex])

  return (
    <>
      <a href="#procjena" className="sr-only z-50 rounded-full bg-silver px-5 py-3 text-ink focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Preskoči na procjenu
      </a>
      <Nav />
      <main ref={main}>
        <Hero paint={paint} onChange={(p) => setPaint((old) => ({ ...old, ...p }))} />
        <BeforeAfter />
        <Estimator selection={selection} onChange={setSelection} company={company} onCompany={setCompany} paint={paint} />
        <Services paint={paint} onInterior={() => setSelection((s) => (s.extras.includes('enterijer') ? s : { ...s, extras: [...s.extras, 'enterijer'] }))} />
        <Technology paint={paint} />
        <Process />
        <Master />
        <Fleet onRequest={() => setCompany(true)} />
        <Contact />
        <StudioBanner />
      </main>
      <Footer />
      <FloatingContact />
      <ViberHelp />
    </>
  )
}
