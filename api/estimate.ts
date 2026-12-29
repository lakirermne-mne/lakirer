/**
 * POST /api/estimate
 * Prima zahtjev za procjenu (multipart/form-data) i šalje ga emailom preko Resend servisa.
 *
 * Promjenljive okruženja u Vercelu:
 *   RESEND_API_KEY   obavezno
 *   ESTIMATE_FROM    opciono, pošiljalac; domen mora biti potvrđen u Resendu
 *   ESTIMATE_TO      opciono, primalac
 */
const TO = process.env.ESTIMATE_TO || 'laki@lakirer.me'
const FROM = process.env.ESTIMATE_FROM || 'Lakirer.me <sajt@lakirer.me>'

const MAX_PHOTOS = 4
const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const MAX_BODY_BYTES = 4.4 * 1024 * 1024
/** Čovjek ne može da popuni formu brže od ovoga. */
const MIN_FILL_MS = 2500

const reply = (status: number, code: string) => Response.json({ ok: status === 200, code }, { status, headers: { 'Cache-Control': 'no-store' } })

const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const line = (s: string) => s.replace(/[\r\n\t]+/g, ' ')

/** Tip slike se utvrđuje po sadržaju, a ne po onome što pošiljalac tvrdi. */
function imageType(b: Uint8Array) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg'
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'png'
  const tag = (from: number) => String.fromCharCode(...b.subarray(from, from + 4))
  if (tag(0) === 'RIFF' && tag(8) === 'WEBP') return 'webp'
  return null
}

// Najviše 5 zahtjeva sa jedne adrese u 10 minuta, po instanci funkcije
const recent = new Map<string, number[]>()
function limited(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 600_000)
  hits.push(now)
  recent.set(ip, hits)
  if (recent.size > 2000) recent.delete(recent.keys().next().value!)
  return hits.length > 5
}

function sameSite(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return true
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host')
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

function email(rows: [string, string][], estimate: string, note: string, phone: string, photos: number) {
  const digits = phone.replace(/[^\d+]/g, '')
  const international = digits.startsWith('+') ? digits.slice(1) : digits.startsWith('00') ? digits.slice(2) : digits.replace(/^0/, '382')
  const block = (title: string, text: string) =>
    text ? `<h2 style="margin:28px 0 8px;font-size:16px;color:#111214">${title}</h2><p style="margin:0;font-size:15px;line-height:1.6;color:#33353b;white-space:pre-line">${escape(text)}</p>` : ''
  const cells = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:9px 16px 9px 0;font-size:15px;color:#6b6e76;vertical-align:top;white-space:nowrap">${escape(k)}</td><td style="padding:9px 0;font-size:15px;color:#111214;font-weight:600">${escape(v)}</td></tr>`,
    )
    .join('')
  const html = `<!doctype html><html lang="sr"><body style="margin:0;background:#eceded;font-family:Arial,Helvetica,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border-radius:14px;overflow:hidden">
<tr><td style="background:#08080a;padding:22px 28px;font-size:20px;font-weight:700;color:#fff">LAKIRER<span style="color:#f34336">.me</span></td></tr>
<tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font-size:22px;color:#111214">Novi zahtjev za procjenu</h1>
<table role="presentation" cellpadding="0" cellspacing="0">${cells}</table>
${block('Izbor i okvirna cijena', estimate)}
${block('Opis oštećenja', note)}
<p style="margin:28px 0 0;font-size:15px;color:#6b6e76">${photos ? `Fotografije u prilogu: ${photos}` : 'Bez fotografija.'}</p>
<p style="margin:22px 0 0"><a href="tel:${digits}" style="display:inline-block;background:#f34336;color:#111214;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px;border-radius:999px;margin:0 8px 8px 0">Pozovi</a><a href="https://wa.me/${international}" style="display:inline-block;background:#111214;color:#fff;text-decoration:none;font-weight:700;font-size:15px;padding:13px 22px;border-radius:999px">WhatsApp</a></p>
</td></tr></table></td></tr></table></body></html>`
  const text = ['Novi zahtjev za procjenu', '', ...rows.map(([k, v]) => `${k}: ${v}`), estimate && `\n${estimate}`, note && `\nOpis: ${note}`, `\nFotografije: ${photos}`].filter(Boolean).join('\n')
  return { html, text }
}

export async function POST(request: Request) {
  if (!sameSite(request)) return reply(403, 'origin')
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return reply(413, 'size')

  let data: FormData
  try {
    data = await request.formData()
  } catch {
    return reply(400, 'form')
  }
  const get = (name: string, max: number) => {
    const v = data.get(name)
    return typeof v === 'string' ? v.trim().slice(0, max) : ''
  }

  // Zamka za robote: polje koje čovjek ne vidi. Robotu se odgovara kao da je uspjelo.
  if (get('website', 200) || Number(get('trajanje', 12)) < MIN_FILL_MS) return reply(200, 'sent')

  const name = line(get('ime', 100))
  const phone = line(get('telefon', 30))
  const vehicle = line(get('vozilo', 160))
  if (!name || !vehicle || !/^[+\d][\d\s()/.-]*$/.test(phone) || phone.replace(/\D/g, '').length < 8) return reply(400, 'fields')

  const files = data.getAll('slike').filter((f): f is File => typeof f !== 'string' && f.size > 0)
  if (files.length > MAX_PHOTOS || files.some((f) => f.size > MAX_PHOTO_BYTES)) return reply(413, 'size')
  const attachments: { filename: string; content: string }[] = []
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer())
    const type = imageType(bytes)
    if (!type) return reply(415, 'image')
    attachments.push({ filename: `ostecenje-${attachments.length + 1}.${type}`, content: Buffer.from(bytes).toString('base64') })
  }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error('RESEND_API_KEY nije podešen')
    return reply(503, 'config')
  }
  // Brojač ide tek poslije provjera, da greška u kucanju ne troši pokušaje
  if (limited(request.headers.get('x-real-ip') ?? 'nepoznato')) return reply(429, 'limit')

  const rows = (
    [
      ['Ime i prezime', name],
      ['Telefon', phone],
      ['Firma', line(get('firma', 120))],
      ['Broj vozila', line(get('broj-vozila', 10))],
      ['Vozilo', vehicle],
      ['Željeni datum', line(get('datum', 20))],
      ['Željena boja', line(get('boja', 80))],
    ] as [string, string][]
  ).filter(([, v]) => v)
  const { html, text } = email(rows, get('procjena', 2500), get('opis', 2000), phone, attachments.length)

  try {
    const id = get('id', 64).replace(/[^\w-]/g, '')
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', ...(id ? { 'Idempotency-Key': `procjena-${id}` } : {}) },
      body: JSON.stringify({ from: FROM, to: [TO], subject: `Procjena: ${vehicle}, ${name}`, html, text, attachments }),
      signal: AbortSignal.timeout(20_000),
    })
    if (!res.ok) {
      console.error('Resend', res.status, (await res.text()).slice(0, 500))
      return reply(502, 'mail')
    }
  } catch (error) {
    console.error('Resend', error)
    return reply(502, 'mail')
  }
  return reply(200, 'sent')
}
