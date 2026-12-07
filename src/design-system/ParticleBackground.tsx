import { useEffect, useRef } from 'react'

export type ParticleVariant = 'trace' | 'echo' | 'field'

type Particle = { x: number; y: number; seed: number; size: number; accent: boolean; fieldOnly?: boolean }

function random(seed: number) {
  const value = Math.sin(seed * 127.1 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function makeParticles(): Particle[] {
  const source = document.createElement('canvas')
  source.width = 1160
  source.height = 96
  const context = source.getContext('2d', { willReadFrequently: true })
  if (!context) return []
  context.fillStyle = '#fff'
  context.font = '600 60px Arial, sans-serif'
  context.textBaseline = 'middle'
  context.fillText('TOCHKA  SAMOKAT  SBERHEALTH', 8, 50)
  const pixels = context.getImageData(0, 0, source.width, source.height).data
  const particles: Particle[] = []
  for (let y = 0; y < source.height; y += 3) {
    for (let x = 0; x < source.width; x += 3) {
      const seed = x * 31 + y * 131
      if (pixels[(y * source.width + x) * 4 + 3] < 120 || random(seed) < .32) continue
      particles.push({ x: x / source.width, y: y / source.height, seed, size: .7 + random(seed + 1) * 1.4, accent: x < 150 })
    }
  }
  // Fill the open center independently of the scattered letter shapes.
  for (let index = 0; index < 850; index++) {
    const seed = 100000 + index * 17
    particles.push({
      x: index < 550 ? .02 + random(seed) * .96 : .5 + (random(seed) - .5) * .55,
      y: random(seed + 1),
      seed,
      size: .7 + random(seed + 2) * 1.2,
      accent: random(seed + 3) < .08,
      fieldOnly: true,
    })
  }
  return particles
}

export function ParticleBackground({ variant, reduced, paused }: { variant: ParticleVariant; reduced: boolean; paused: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return
    const particles = makeParticles()
    let frame = 0
    let width = 0
    let height = 0
    let dpr = 1
    let running = true
    const resize = () => {
      const bounds = canvas.getBoundingClientRect()
      width = bounds.width
      height = bounds.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw(0)
    }
    const draw = (time: number) => {
      context.clearRect(0, 0, width, height)
      const compact = width < 650
      const centerX = width / 2
      const baseY = compact ? 174 : 203
      const spread = variant === 'field' ? width * .98 : Math.min(width * (compact ? .92 : .8), 1040)
      for (const particle of particles) {
        if (particle.fieldOnly && variant !== 'field') continue
        const r1 = random(particle.seed + 2) - .5
        const r2 = random(particle.seed + 3) - .5
        const r3 = random(particle.seed + 4)
        let x = particle.fieldOnly ? particle.x * width : centerX + (particle.x - .5) * spread
        let y = particle.fieldOnly ? 165 + particle.y * Math.max(150, Math.min(390, height - 285)) : baseY + (particle.y - .5) * 72
        let alpha = .12 + r3 * .22
        if (variant === 'trace') {
          x += (particle.x - .28) * 110 + r1 * (30 + particle.x * 95)
          y += r2 * (18 + particle.x * 58)
          alpha *= 1 - particle.x * .5
        } else if (variant === 'echo') {
          const layer = Math.floor(r3 * 3)
          x += r1 * 42 + layer * 44
          y += layer * 37 + r2 * 18 - 35
          alpha *= layer === 0 ? 1.1 : .72
        } else {
          if (!particle.fieldOnly) {
            x += r1 * (compact ? 250 : 570)
            y += (compact ? 260 : 370) + r2 * (compact ? 400 : 520) + (particle.x - .5) * 100
          }
          alpha *= particle.fieldOnly ? 1.25 : 1.15
        }
        if (!reduced && !paused) {
          if (variant === 'field') {
            const wave = x / width * Math.PI * 3.2 - time * .0018 + y / height * .7
            x += Math.cos(wave) * (compact ? 2 : 3.5)
            y += Math.sin(wave) * (compact ? 11 : 19)
            alpha *= .8 + .2 * Math.sin(wave + particle.seed * .011)
          } else {
            const phase = time * .00022 + particle.seed * .03
            x += Math.sin(phase) * 4
            y += Math.cos(phase * 1.17) * 5
          }
        }
        if (y > height - 110 || y < 120 || x < 16 || x > width - 16) continue
        context.fillStyle = particle.accent
          ? `rgba(235, 24, 91, ${alpha * (variant === 'field' ? .65 : 1.7)})`
          : `rgba(188, 202, 231, ${alpha})`
        const size = particle.size * (variant === 'field' ? .75 : 1)
        context.fillRect(x, y, size, size)
      }
    }
    const tick = (time: number) => {
      if (!running) return
      if (!document.hidden) draw(time)
      frame = requestAnimationFrame(tick)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()
    if (!reduced && !paused) frame = requestAnimationFrame(tick)
    return () => { running = false; cancelAnimationFrame(frame); observer.disconnect() }
  }, [variant, reduced, paused])

  return <canvas ref={canvasRef} className="particle-background" aria-hidden="true" />
}
