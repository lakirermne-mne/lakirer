import { useEffect, useState } from 'react'
import { BUSINESS } from '../config'
import { copy } from '../links'
import { AppIcon, IconClose } from './primitives'

/**
 * Viber nema web verziju, pa link ne radi ništa kad aplikacije nema ili je pregledač unutar
 * druge aplikacije. Ako stranica ostane u prvom planu poslije dodira, ponudi se broj.
 */
export function ViberHelp() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    let timer = 0
    const cancel = () => clearTimeout(timer)
    const start = () => {
      cancel()
      timer = window.setTimeout(() => {
        setCopied(false)
        setOpen(true)
      }, 2500)
    }
    const click = (e: MouseEvent) => (e.target as Element).closest?.('a[href^="viber:"]') && start()
    const left = () => {
      if (!document.hidden) return
      cancel()
      setOpen(false)
    }
    addEventListener('click', click)
    addEventListener('viber', start)
    addEventListener('pagehide', cancel)
    document.addEventListener('visibilitychange', left)
    return () => {
      cancel()
      removeEventListener('click', click)
      removeEventListener('viber', start)
      removeEventListener('pagehide', cancel)
      document.removeEventListener('visibilitychange', left)
    }
  }, [])
  return (
    <div role="status" className="fixed inset-x-4 bottom-[max(16px,env(safe-area-inset-bottom))] z-50 mx-auto max-w-[420px]">
      {open && (
        <div className="rounded-2xl bg-[#1d1e23] p-4 shadow-[inset_0_0_0_1px_#3a3c43,0_20px_50px_rgb(0_0_0/0.6)]">
          <div className="flex items-start gap-3">
            <AppIcon app="viber" />
            <p className="flex-1 leading-snug">
              <span className="font-semibold">Viber se nije otvorio?</span>
              <br />
              <span className="text-[#c9cad0]">Sačuvajte broj <span className="whitespace-nowrap">{BUSINESS.phoneDisplay}</span> i pišite Lazaru iz Vibera.</span>
            </p>
            <button type="button" aria-label="Zatvori" onClick={() => setOpen(false)} className="-mt-2 -mr-2 grid size-11 place-items-center">
              <IconClose />
            </button>
          </div>
          <button type="button" onClick={async () => setCopied(await copy(BUSINESS.phone))} className="mt-3 min-h-11 w-full rounded-full bg-silver font-semibold text-ink">
            {copied ? 'Broj je kopiran' : 'Kopiraj broj'}
          </button>
        </div>
      )}
    </div>
  )
}
