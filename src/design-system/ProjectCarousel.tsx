import { lazy, Suspense, useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import type { CardFinish, EdgeGradient } from './WebGLCarousel'
import type { Project } from '../content/showcase'
import { CARD_RING_RADIUS } from './carouselGeometry'

const WebGLCarousel = lazy(() => import('./WebGLCarousel'))
interface Props { finish?: CardFinish; edgeGradient?: EdgeGradient; holdRotation?: boolean; projects: Project[]; onOpen: (project: Project) => void; paused?: boolean }

// Match the WebGL camera and card geometry while its bundle and textures load.
function makeSilhouettes(width: number, height: number, count: number) {
  const aspect = width / height
  const cameraZ = Math.max(1.85, 3.6 / aspect) / Math.tan(13 * Math.PI / 180) + 1.2
  const cameraY = .15
  const distance = Math.hypot(cameraY, cameraZ)
  const focalLength = height / (2 * Math.tan(13 * Math.PI / 180))
  return Array.from({ length: count }, (_, index) => {
    const angle = index * Math.PI * 2 / count
    const yaw = angle + Math.PI / 2 + 5 * Math.PI / 180
    const cx = Math.sin(angle) * CARD_RING_RADIUS
    const cz = Math.cos(angle) * CARD_RING_RADIUS
    const points = Array.from({ length: 97 }, (_, step) => {
      const t = step / 96 * Math.PI * 2
      const c = Math.cos(t), s = Math.sin(t)
      const localX = Math.sign(c) * Math.abs(c) ** .34 * .81
      const y = Math.sign(s) * Math.abs(s) ** .34 * 1.296
      const x = cx + localX * Math.cos(yaw)
      const z = cz - localX * Math.sin(yaw)
      const depth = distance - (y * cameraY + z * cameraZ) / distance
      const screenY = (y * cameraZ - z * cameraY) / distance
      return `${step ? 'L' : 'M'}${(width / 2 + x * focalLength / depth).toFixed(2)},${(height / 2 - screenY * focalLength / depth).toFixed(2)}`
    })
    return { index, depth: cz, path: points.join(' ') + 'Z' }
  }).sort((a, b) => a.depth - b.depth)
}

function GalleryLoader({ ready, count, cream }: { ready: boolean; count: number; cream: boolean }) {
  const gradient = useId().replaceAll(':', '')
  const container = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 960, height: 460 })
  useEffect(() => {
    if (!container.current) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      if (width && height) setSize({ width, height })
    })
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [])
  const silhouettes = makeSilhouettes(size.width, size.height, count)
  return <div ref={container} className="gallery-loader" data-finished={ready || undefined} aria-hidden={ready}>
    <svg className="gallery-loader-ring" viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={cream ? '#fffaf0' : '#39445b'} />
          <stop offset=".48" stopColor={cream ? '#e7dfd0' : '#192132'} />
          <stop offset="1" stopColor={cream ? '#c9bba6' : '#0b101c'} />
        </linearGradient>
      </defs>
      {silhouettes.map(card => <path key={card.index} d={card.path} fill={`url(#${gradient})`}
        style={{ '--glow-delay': `${card.index * -.16}s` } as CSSProperties} />)}
    </svg>
  </div>
}

export function ProjectCarousel(props: Props) {
  const [ready, setReady] = useState(false)
  const [motionStarted, setMotionStarted] = useState(false)
  const onReady = useCallback(() => setReady(true), [])
  useEffect(() => {
    if (!ready) return
    const timer = window.setTimeout(() => setMotionStarted(true), 400)
    return () => window.clearTimeout(timer)
  }, [ready])
  // Local preview of the loading design, without delaying real page loads.
  const previewLoading = import.meta.env.DEV && new URLSearchParams(window.location.search).has('gallery-loading')
  return <div className="carousel webgl-carousel" data-ready={ready} aria-label="Selected projects" aria-busy={!ready}>
    {props.projects.map(project => <link key={project.id} rel="preload" as="image" href={project.texture ?? project.image} />)}
    <GalleryLoader ready={ready} count={props.projects.length} cream={props.finish === 'cream'} />
    {!previewLoading && <Suspense fallback={null}>
      <WebGLCarousel {...props} holdRotation={!motionStarted || props.holdRotation} onReady={onReady} />
    </Suspense>}
  </div>
}
