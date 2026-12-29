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
| Telefon, Instagram, adresa, boje u studiju | `src/config.ts` |
| Cijene i dijelovi u kalkulatoru | `src/estimate.ts` |
| Telefon i adresa za Google (strukturirani podaci) | `index.html` |
| Logo | `src/ui/Logo.tsx`, `public/logo.svg`, `public/favicon.svg` |
| Slike "prije i poslije" | `public/stills/` |

Telefon se mijenja u `src/config.ts` i u `index.html` (dva mjesta).

## Forma i slanje emaila

Zahtjev sa slikama prima `api/estimate.ts` (Vercel funkcija) i preko servisa [Resend](https://resend.com) ga šalje na `laki@lakirer.me`.

| Promjenljiva u Vercelu | Vrijednost |
| --- | --- |
| `RESEND_API_KEY` | API ključ iz Resenda (obavezno) |
| `ESTIMATE_FROM` | Opciono. Podrazumijevano `Lakirer.me <sajt@lakirer.me>` |
| `ESTIMATE_TO` | Opciono. Podrazumijevano `laki@lakirer.me` |

U Resendu domen `lakirer.me` mora biti potvrđen (DNS zapisi), inače slanje sa te adrese ne radi.
Dok ključ nije unesen, forma korisniku nudi slanje na WhatsApp. `npm run dev` ne pokreće funkciju; za to služi `npx vercel dev`.

## 3D automobil i slike

Model je originalan i nastaje iz koda, bez tuđih licenci. `scripts/car-field.mjs` opisuje oblik,
`npm run car` od njega pravi `public/car/body.bin`. Slike na sajtu snimljene su iz istog modela
komandom `npm run stills` (traži pokrenut `npm run dev` i Playwright).

Slike sjedišta za dubinsko čišćenje pravi `python3 scripts/render-seat.py` (numpy i Pillow).
