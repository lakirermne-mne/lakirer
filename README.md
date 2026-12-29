# Lakirer.me

Sajt auto-limarske i auto-lakirerske radionice Lazara Mujovića, Kakaricka gora, Podgorica.

React, TypeScript, Tailwind CSS, GSAP (ScrollTrigger, SplitText) i Three.js.

## Pokretanje

```bash
npm install
npm run dev      # razvoj
npm run build    # gotov sajt u folderu dist/
npm run preview  # pregled gotovog sajta
```

`dist/` je statičan i može na bilo koji hosting (Cloudflare Pages, Netlify, Vercel, cPanel).

## Šta se mijenja i gdje

| Podatak | Fajl |
| --- | --- |
| Telefon, adresa, boje u studiju, adresa servisa za formu | `src/config.ts` |
| Cijene i dijelovi u kalkulatoru | `src/estimate.ts` |
| Telefon i adresa za Google (strukturirani podaci) | `index.html` |
| Partneri | `src/sections/Partners.tsx` |
| Logo | `src/ui/Logo.tsx`, `public/logo.svg`, `public/favicon.svg` |
| Slike "prije i poslije" | `public/stills/` |

Telefon `+382 67 000 000` je privremen. Zamijeniti ga u `src/config.ts` i u `index.html` (dva mjesta).

## Forma

Kad je `formEndpoint` prazan, forma otvara gotovu WhatsApp poruku, a fotografije korisnik dodaje u razgovoru.
Kad se upiše adresa servisa (npr. Formspree), zahtjev i fotografije se šalju direktno.

## 3D automobil

Model je originalan i nastaje iz koda, bez tuđih licenci. `scripts/car-field.mjs` opisuje oblik,
`npm run car` od njega pravi `public/car/body.bin`. Slike na sajtu snimljene su iz istog modela
komandom `npm run stills` (traži pokrenut `npm run dev` i Playwright).
