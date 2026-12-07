import { CarouselCover } from './CarouselCover'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from './useReducedMotion'
import type { Project } from '../content/showcase'

interface Props { projects: Project[]; onOpen: (project: Project) => void; paused?: boolean }

export function LegacyProjectCarousel({ projects, onOpen, paused = false }: Props) {
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLButtonElement | null)[]>([])
  const reduced = useReducedMotion()
  const phase = useRef(0)
  const [label, setLabel] = useState('')
  const [opening, setOpening] = useState<Project | null>(null)
  useEffect(() => {
    if (!opening) return
    const timer = window.setTimeout(() => {
      onOpen(opening)
      setOpening(null)
    }, 150)
    return () => window.clearTimeout(timer)
  }, [opening, onOpen])

  useEffect(() => {
    const element = stage.current!
    const radius = 150
    const turn = Math.PI * 2
    const spacing = turn / Math.max(1, projects.length)
    let frame = 0
    let previous: number | null = null
    let scale = 1
    const render = () => {
      cards.current.forEach((card, index) => {
        if (!card) return
        const angle = phase.current + index * spacing
        const x = radius * Math.sin(angle)
        const z = radius * Math.cos(angle)
        const y = z * .02
        const viewAngle = Math.atan2(-x * scale, 1600 - z * scale) * 180 / Math.PI
        // Mirror the inward lean across the centre, without a face-on reveal
        // or a full spin as a card travels around the ring.
        const yaw = 90 - 34 * Math.tanh(3 * Math.sin(angle)) + viewAngle
        card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) rotateY(${yaw}deg)`
        card.style.zIndex = String(Math.round(z + radius))
        card.style.setProperty('--wave-delay', `${index * .16}s`)
      })
    }
    const layout = () => {
      scale = Math.min(1, Math.max(.25, (element.clientWidth - 32) / 720))
      element.style.setProperty('--scene-scale', String(scale))
      render()
    }
    const tick = (now: number) => {
      if (previous !== null) phase.current = (phase.current + (now - previous) * turn / 32000) % turn
      previous = now
      render()
      frame = requestAnimationFrame(tick)
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = null
      if (!paused && !opening && !reduced && !document.hidden) frame = requestAnimationFrame(tick)
    }
    layout()
    const resize = new ResizeObserver(layout)
    resize.observe(element)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [projects, paused, opening, reduced])
  return <div className="carousel" ref={stage} data-paused={Boolean(opening) || undefined} aria-label="Selected projects">
    <div className="carousel-world"
      onPointerLeave={() => setLabel('')}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setLabel('') }}>
      {projects.map((project, index) => <button
        key={project.id} ref={node => { cards.current[index] = node }}
        className="project-card" data-opening={opening === project || undefined} style={{ '--card-edge': project.edge } as CSSProperties}
        aria-label={`View ${project.title}`} aria-haspopup="dialog"
        onPointerEnter={() => setLabel(project.title)} onPointerLeave={() => setLabel('')} onFocus={() => setLabel(project.title)}
        onClick={() => {
          if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) onOpen(project)
          else setOpening(project)
        }}>
        <span className="card-body">
          {Array.from({ length: 14 }, (_, layer) => <span key={layer} className="card-edge" style={{ transform: `translateZ(${0.5 - layer * 0.5}px)` }} />)}
          <span className="card-back"><CarouselCover project={project} /></span>
          <span className="card-front"><CarouselCover project={project} /><span className="card-light" /></span>
        </span>
      </button>)}
    </div>
    <p className={`project-caption${label ? ' is-visible' : ''}`} aria-hidden="true">{label || 'Select a project'}</p>
  </div>
}
