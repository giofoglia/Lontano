/**
 * Only pictures carried inside the letter itself (data or blob URLs) are shown. A design is arbitrary JSON
 * from the sender, and an outside address would let them see when and where the reader opened it.
 */
export const safeSrc = (src: string | undefined | null): string | undefined =>
  src && /^(data:image\/|blob:)/.test(src) ? src : undefined
