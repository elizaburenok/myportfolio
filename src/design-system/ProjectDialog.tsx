import { useCallback, useEffect, useRef, useState } from 'react'
import type { Project } from '../content/showcase'

export function ProjectDialog({ project, onClose, reduced }: { project: Project; onClose: () => void; reduced: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const swipeCloseTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [imageIndex, setImageIndex] = useState(0)
  const touchStartY = useRef<number | null>(null)
  const images = [
    { image: project.image, alt: `${project.title} — project preview` },
    ...(project.gallery ?? []),
  ]
  const close = useCallback(() => {
    clearTimeout(swipeCloseTimer.current)
    dialog.current?.close()
    onClose()
  }, [onClose])
  const closeWithSwipe = useCallback(() => {
    const element = dialog.current
    if (!element || element.classList.contains('is-closing')) return
    if (reduced) {
      close()
      return
    }
    element.classList.add('is-closing')
    swipeCloseTimer.current = setTimeout(close, 500)
  }, [close, reduced])
  useEffect(() => {
    const element = dialog.current!
    const overflow = document.body.style.overflow
    const rootOverflow = document.documentElement.style.overflow
    const previousFocus = document.activeElement as HTMLElement | null
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    element.showModal()
    element.focus({ preventScroll: true })
    const story = element.querySelector<HTMLElement>('.project-story')!
    const image = element.querySelector<HTMLElement>('.story-image-frame')!
    const prototype = element.querySelector<HTMLElement>('.story-prototype')
    let lastWheelTime = -Infinity
    let lastDirection = 0
    let lastMagnitude = 0
    const header = element.querySelector<HTMLElement>('.story-header')!
    let stage: 'intro' | 'image' | 'reading' = 'intro'
    let consumed = false
    let frame = 0
    let readingStart = 0
    let fraction = 1

    const moveSheet = (delta: number) => {
      if (consumed || element.classList.contains('is-closing')) return true
      if (stage === 'reading' && (delta > 0 || story.scrollTop + delta > readingStart + 2)) return false
      if (stage === 'intro' && delta < 0) {
        closeWithSwipe()
        return true
      }

      stage = delta > 0 ? (stage === 'intro' ? 'image' : 'reading') : 'intro'
      const reading = stage === 'reading'
      consumed = !reading
      cancelAnimationFrame(frame)
      const clearance = prototype ? prototype.offsetHeight + 32 : 16
      const travel = Math.max(1, element.offsetHeight - window.innerHeight * .68)
      const imageBounds = image.getBoundingClientRect()
      const origin = element.getBoundingClientRect().top - story.scrollTop
      // Leave room for both the sticky title and the floating prototype link.
      const spare = element.clientHeight - imageBounds.height - header.offsetHeight - clearance - 16
      const imageOffset = Math.max(0, Math.min(travel, spare))
      const targetFraction = stage === 'intro' ? 1 : stage === 'image' ? imageOffset / travel : 0
      const startScroll = story.scrollTop
      const imageScroll = imageBounds.bottom - origin - element.clientHeight + imageOffset + clearance
      const targetScroll = stage === 'image'
        ? Math.max(0, Math.min(story.scrollHeight - story.clientHeight, imageScroll))
        : reading ? startScroll : 0
      if (reading) readingStart = startScroll
      const startFraction = fraction
      const distance = Math.abs(targetScroll - startScroll) + Math.abs(targetFraction - startFraction) * travel
      const focusingImage = stage === 'image'
      const duration = focusingImage ? Math.min(950, 520 + distance * 0.55) : Math.min(820, 400 + distance * 0.45)
      const start = performance.now()
      element.classList.toggle('is-scrollable', stage !== 'intro')
      const animate = (now: number) => {
        const t = reduced ? 1 : Math.min(1, Math.max(0, now - start) / duration)
        const eased = focusingImage
          ? 0.97 * t ** 1.12 + 0.03 * t ** 3
          : t * (0.9 + 0.1 * t)
        fraction = startFraction + (targetFraction - startFraction) * eased
        element.style.setProperty('--folded-fraction', String(fraction))
        // During reading the browser owns scrollTop, including trackpad inertia.
        if (!reading) story.scrollTop = startScroll + (targetScroll - startScroll) * eased
        frame = t < 1 ? requestAnimationFrame(animate) : 0
      }
      animate(start)
      return !reading
    }
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const now = performance.now()
      const direction = Math.sign(event.deltaY)
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? story.clientHeight : 1
      const magnitude = Math.abs(event.deltaY) * unit
      // Wheel events have no gesture-end event. Keep a continuous burst at the
      // image, including its momentum tail, until a fresh scroll starts.
      // A new stroke can interrupt the fading momentum without a silent gap.
      const newStroke = stage === 'image' && !frame && magnitude > lastMagnitude * 1.5 + 2
      if (now - lastWheelTime > 140 || direction !== lastDirection || newStroke) consumed = false
      lastMagnitude = magnitude
      lastWheelTime = now
      lastDirection = direction
      const delta = direction * magnitude
      if (moveSheet(delta)) event.preventDefault()
      else if (!story.contains(event.target as Node)) {
        event.preventDefault()
        story.scrollTop += delta
      }
    }
    const onTouchStart = (event: TouchEvent) => {
      touchStartY.current = event.touches.length === 1 ? event.touches[0].clientY : null
      consumed = false
    }
    const onTouchMove = (event: TouchEvent) => {
      if (touchStartY.current === null || event.touches.length !== 1) return
      const delta = touchStartY.current - event.touches[0].clientY
      if (Math.abs(delta) < 6) return
      touchStartY.current = event.touches[0].clientY
      if (moveSheet(delta)) event.preventDefault()
    }
    const onTouchEnd = () => { touchStartY.current = null }
    const onExpandKey = (event: KeyboardEvent) => {
      if (stage === 'reading' || !['ArrowDown', 'PageDown', ' '].includes(event.key)) return
      if (event.key === ' ' && event.target instanceof HTMLButtonElement) return
      if (event.repeat) { event.preventDefault(); return }
      consumed = false
      if (moveSheet(1)) event.preventDefault()
      consumed = false
    }
    element.addEventListener('keydown', onExpandKey)
    element.addEventListener('wheel', onWheel, { passive: false })
    element.addEventListener('touchstart', onTouchStart, { passive: true })
    element.addEventListener('touchmove', onTouchMove, { passive: false })
    element.addEventListener('touchend', onTouchEnd)
    return () => {
      cancelAnimationFrame(frame)
      element.removeEventListener('keydown', onExpandKey)
      element.removeEventListener('wheel', onWheel)
      element.removeEventListener('touchstart', onTouchStart)
      element.removeEventListener('touchmove', onTouchMove)
      element.removeEventListener('touchend', onTouchEnd)
      clearTimeout(swipeCloseTimer.current)
      element.close(); document.body.style.overflow = overflow
      document.documentElement.style.overflow = rootOverflow
      previousFocus?.focus({ preventScroll: true })
    }
  }, [close, closeWithSwipe, reduced])
  const overviewItems = ([
    ['Feature', project.overview?.feature ?? (project.id.startsWith('study-') || project.id === 'intro' ? 'Details coming soon' : project.title)],
    ['Goal', project.overview ? project.overview.goal : 'Details coming soon'],
    ['Result', project.overview ? project.overview.result : 'Details coming soon'],
  ] as const).filter(([, body]) => body)

  return <dialog ref={dialog} tabIndex={-1} className="project-dialog"
    data-project={project.id}
    aria-labelledby="project-title"
    onCancel={event => { event.preventDefault(); close() }}
    onKeyDown={event => {
      if (event.key === ' ' && event.target instanceof HTMLButtonElement) return
      if (event.key === 'ArrowLeft' && imageIndex > 0) {
        event.preventDefault()
        setImageIndex(imageIndex - 1)
      }
      if (event.key === 'ArrowRight' && imageIndex < images.length - 1) {
        event.preventDefault()
        setImageIndex(imageIndex + 1)
      }
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const bounds = event.currentTarget.getBoundingClientRect()
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) close()
    }}>
    <article className="project-story">
      <header className="story-header">
        <div className="story-title-row">
          <h2 id="project-title">{project.title}</h2>
          <button className="dialog-close" type="button" aria-label="Close project" onClick={close}>
            <svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" /></svg>
          </button>
        </div>
      </header>
      <section className="story-overview" aria-label="Project overview">
        {overviewItems.map(([heading, body]) => <div className="story-overview-item" key={heading}>
          <h3>{heading}</h3>
          <p>{body}</p>
        </div>)}
      </section>
      <figure className="story-image" aria-live="polite">
        <div className="story-image-frame">
          {images.map((image, index) => <img key={image.image}
            className={index === imageIndex ? 'is-current' : undefined}
            src={image.image} alt={image.alt} aria-hidden={index !== imageIndex} />)}
        </div>
      </figure>
      <nav className="story-gallery-controls" aria-label="Project images">
        {images.map((image, index) => images.length === 1
          ? <span className="story-gallery-page is-current" key={image.image}>1</span>
          : <button className={`story-gallery-page${index === imageIndex ? ' is-current' : ''}`}
              type="button" key={image.image} aria-label={`Image ${index + 1} of ${images.length}`}
              aria-current={index === imageIndex ? 'page' : undefined}
              onClick={() => setImageIndex(index)}>{index + 1}</button>)}
      </nav>
      {project.Story && <project.Story />}
      {project.sections?.map(section => <section className="story-section" key={section.title}><h3>{section.title}</h3><p>{section.body}</p></section>)}
    </article>
    {project.id === 'accounting' ? <a className="social-links story-prototype" href={document.documentElement.dataset.portfolioStyle === 'cream' ? '?case=accounting&style=cream' : '?case=accounting'}>
      Open interactive case study →
    </a> : project.prototypeUrl && <a className="social-links story-prototype" href={project.prototypeUrl} target="_blank" rel="noopener noreferrer">
      View full prototype
    </a>}
  </dialog>
}
