import { STUDIO } from '../config'

/** Potpis agencije. Tooltip se prikazuje na hover i na fokus tastaturom. */
export function StudioBadge() {
  return (
    <span className="group relative inline-flex">
      <a
        href={STUDIO.url}
        target="_blank"
        rel="noopener"
        aria-describedby="nanostar-poruka"
        className="glass inline-flex min-h-11 items-center gap-2.5 rounded-full bg-gradient-to-b from-white/10 to-white/2 px-5 text-[0.95rem] whitespace-nowrap text-[#c9cad0] transition-[color,box-shadow] duration-300 group-hover:text-white group-hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.2),inset_0_0_0_1px_rgb(255_255_255/0.22)]"
      >
        <span aria-hidden className="size-2 rounded-full bg-paint" />
        <span>
          Dizajn i razvoj: <span className="font-semibold text-silver">{STUDIO.name}</span>
        </span>
        <span aria-hidden className="transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
          ↗
        </span>
      </a>
      <span
        id="nanostar-poruka"
        role="tooltip"
        className="pointer-events-none invisible absolute right-0 bottom-[calc(100%+10px)] w-max max-w-72 translate-y-1.5 rounded-xl bg-silver px-4 py-2.5 text-[0.92rem] leading-snug text-ink opacity-0 transition-[opacity,translate,visibility] duration-300 pointer-coarse:hidden group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100"
      >
        Želite ovakav sajt za vaš biznis? Posjetite Nanostar.me
      </span>
    </span>
  )
}
