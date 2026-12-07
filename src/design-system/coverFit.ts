// Fractions of the source image, measured from its top-left corner.
export type CoverRegion = readonly [x: number, y: number, width: number, height: number]

export function coverFit(imageAspect: number, cardAspect: number, region?: CoverRegion) {
  const width = Math.min(1, cardAspect / imageAspect)
  const height = Math.min(1, imageAspect / cardAspect)
  const [x, y, w, h] = region ?? [0.5, 0.5, 0, 0]
  const left = Math.max(0, Math.min(1 - width, x + (w - width) / 2))
  const top = Math.max(0, Math.min(1 - height, y + (h - height) / 2))
  return { width, height, left, top }
}
