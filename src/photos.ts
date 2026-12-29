/** Smanjuje fotografiju u pregledaču, da slanje bude brzo i ispod limita servera. */
const MAX_SIDE = 1600
/** Četiri slike zajedno moraju stati u jedan zahtjev od oko 4 MB. */
const TARGET_BYTES = 900 * 1024

const toBlob = (canvas: HTMLCanvasElement, quality: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality))

export async function compress(file: File, index: number): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  try {
    let side = MAX_SIDE
    let quality = 0.82
    for (let attempt = 0; attempt < 6; attempt++) {
      const k = Math.min(1, side / Math.max(bitmap.width, bitmap.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(bitmap.width * k))
      canvas.height = Math.max(1, Math.round(bitmap.height * k))
      const g = canvas.getContext('2d')!
      g.fillStyle = '#fff'
      g.fillRect(0, 0, canvas.width, canvas.height)
      g.imageSmoothingQuality = 'high'
      g.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      const blob = await toBlob(canvas, quality)
      if (blob && blob.size <= TARGET_BYTES) return new File([blob], `ostecenje-${index}.jpg`, { type: 'image/jpeg' })
      quality = Math.max(0.55, quality - 0.1)
      if (attempt > 1) side *= 0.8
    }
    throw new Error('Slika je prevelika')
  } finally {
    bitmap.close()
  }
}
