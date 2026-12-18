import { useEffect, useRef } from 'react'

type Pixel = [number, number, number, number]

function colorPixel(color: string): Pixel {
  const values = color.match(/[\d.]+/g)?.map(Number) ?? []
  return [values[0] ?? 0, values[1] ?? 0, values[2] ?? 0, values[3] ?? 1]
}

function luminance([r, g, b]: Pixel) {
  const linear = [r, g, b].map(value => {
    const channel = value / 255
    return channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4
  })
  return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722
}

export function useBackdropContrast<T extends HTMLElement>() {
  const ref = useRef<T>(null)

  useEffect(() => {
    const button = ref.current
    if (!button) return
    // Sample small local copies once; scrolling only reads the cached pixels.
    const samples = new Map<string, ImageData | null>()
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { willReadFrequently: true })
    let frame = 0

    const imagePixel = (image: HTMLImageElement, x: number, y: number): Pixel | null => {
      if (!context || !image.complete || !image.naturalWidth) return null
      const source = image.currentSrc || image.src
      let pixels = samples.get(source)
      if (pixels === undefined) {
        try {
          const scale = Math.min(1, 128 / Math.max(image.naturalWidth, image.naturalHeight))
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          pixels = context.getImageData(0, 0, canvas.width, canvas.height)
        } catch {
          // An unreadable external image falls back to its element background.
          pixels = null
        }
        samples.set(source, pixels)
      }
      if (!pixels) return null
      const rect = image.getBoundingClientRect()
      const style = getComputedStyle(image)
      let width = rect.width
      let height = rect.height
      if (style.objectFit === 'contain' || style.objectFit === 'cover') {
        const scale = (style.objectFit === 'contain' ? Math.min : Math.max)(
          width / image.naturalWidth, height / image.naturalHeight,
        )
        width = image.naturalWidth * scale
        height = image.naturalHeight * scale
      }
      // Portfolio images use centered content or object-position: center top.
      const left = rect.left + (rect.width - width) / 2
      const top = rect.top + (style.objectPosition.split(' ')[1] === '0%' ? 0 : (rect.height - height) / 2)
      const u = (x - left) / width
      const v = (y - top) / height
      if (u < 0 || u >= 1 || v < 0 || v >= 1) return null
      const index = (Math.floor(v * pixels.height) * pixels.width + Math.floor(u * pixels.width)) * 4
      return [pixels.data[index], pixels.data[index + 1], pixels.data[index + 2], pixels.data[index + 3] / 255]
    }

    const backdrop = (x: number, y: number): Pixel => {
      let result: Pixel = [0, 0, 0, 0]
      for (const element of document.elementsFromPoint(x, y)) {
        if (button.contains(element)) continue
        const style = getComputedStyle(element)
        if (style.visibility !== 'visible' || Number(style.opacity) === 0) continue
        const background = colorPixel(style.backgroundColor)
        const image = element instanceof HTMLImageElement ? imagePixel(element, x, y) : null
        const layers = image ? [image, background] : [background]
        for (const pixel of layers) {
          const alpha = pixel[3] * Number(style.opacity) * (1 - result[3])
          result = [result[0] + pixel[0] * alpha, result[1] + pixel[1] * alpha,
            result[2] + pixel[2] * alpha, result[3] + alpha]
          if (result[3] >= .99) return result
        }
      }
      return result
    }

    const update = () => {
      frame = 0
      const rect = button.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const values: number[] = []
      for (const u of [.15, .5, .85]) {
        for (const v of [.25, .5, .75]) {
          values.push(luminance(backdrop(rect.left + rect.width * u, rect.top + rect.height * v)))
        }
      }
      // The brighter samples protect the label when an image crosses only part
      // of the button. Continuous opacity avoids flickering at section edges.
      values.sort((a, b) => a - b)
      const brightness = values[6]
      const amount = Math.max(0, Math.min(1, (brightness - .08) / .52))
      const opacity = .5 + .44 * amount * amount * (3 - 2 * amount)
      button.style.setProperty('--floating-fill-opacity', opacity.toFixed(3))
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    const observer = new ResizeObserver(schedule)
    observer.observe(button)
    observer.observe(document.body)
    document.addEventListener('scroll', schedule, { capture: true, passive: true })
    document.addEventListener('load', schedule, true)
    window.addEventListener('resize', schedule, { passive: true })
    schedule()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('scroll', schedule, true)
      document.removeEventListener('load', schedule, true)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return ref
}
