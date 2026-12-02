function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image()
    img.onload = () => res(img)
    img.onerror = () => rej(new Error('image'))
    img.src = src
  })
}

/** Read an image file and downscale it to a JPEG data URL (long side at most max px). */
export async function fileToPhoto(file: File, max = 1200): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k))
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.82)
  } finally { URL.revokeObjectURL(url) }
}

/** Sepia-toned copy of a photo data URL (baked in, since Attachment carries only the image). */
export async function sepiaPhoto(src: string): Promise<string> {
  const img = await loadImage(src)
  const c = document.createElement('canvas')
  c.width = img.naturalWidth; c.height = img.naturalHeight
  const ctx = c.getContext('2d')!
  ctx.drawImage(img, 0, 0)
  const d = ctx.getImageData(0, 0, c.width, c.height)
  const p = d.data
  for (let i = 0; i < p.length; i += 4) {
    const g = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]
    const v = 20 + g * 0.9
    p[i] = Math.min(255, v * 1.07 + 14); p[i + 1] = Math.min(255, v * 0.93 + 6); p[i + 2] = v * 0.72
  }
  ctx.putImageData(d, 0, 0)
  return c.toDataURL('image/jpeg', 0.82)
}
