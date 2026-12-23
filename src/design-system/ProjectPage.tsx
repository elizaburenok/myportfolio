import { useEffect, useRef, useState, type MouseEventHandler } from 'react'
import type { Project } from '../content/showcase'
import { useReducedMotion } from './useReducedMotion'
import { CaseImageSwitcher } from './CaseImageSwitcher'
import { useBackdropContrast } from './useBackdropContrast'
import { PortfolioLogo } from './PortfolioLogo'
import { CaseCloseLink } from './CaseCloseLink'

function CaseProgressNote() {
  const note = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!note.current) return
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.intersectionRatio >= .5)
    }, { threshold: .5 })
    observer.observe(note.current)
    return () => observer.disconnect()
  }, [])

  return <div ref={note} className="case-progress-note" data-visible={visible}>
    <div className="case-progress-build" aria-hidden="true">
      {[5, 4, 3].map((count, row) => <div className="case-progress-row" key={count}>
        {Array.from({ length: count }, (_, brick) => <span className="case-progress-brick" key={brick}
          style={{ animationDelay: `${(row * 5 + brick) * 90}ms` }} />)}
      </div>)}
    </div>
    <p>Under construction</p>
  </div>
}

export function ProjectPage({ project, cream, onClose }: { project: Project; cream: boolean; onClose: MouseEventHandler<HTMLAnchorElement> }) {
  const layout = new URLSearchParams(location.search).get('layout')
  const homeParams = new URLSearchParams()
  if (cream) homeParams.set('style', 'cream')
  if (layout === 'canvas' || layout === 'full-height' || layout === 'strip') homeParams.set('layout', layout)
  const homeHref = homeParams.size ? `?${homeParams}${homeParams.has('layout') ? '#projects' : ''}` : './'
  const [imageIndex, setImageIndex] = useState(0)
  const [animationReady, setAnimationReady] = useState(false)
  const reduced = useReducedMotion()
  const prototypeRef = useBackdropContrast<HTMLAnchorElement>()
  const images = [{ image: project.image, alt: `${project.title} — project preview` }, ...(project.gallery ?? [])]
  const overview = [
    ['Project', project.overview?.feature ?? project.description],
    ['Goal', project.overview?.goal],
    ['Result', project.overview?.result],
  ].filter(([, body]) => body)

  useEffect(() => {
    const previousTitle = document.title
    document.title = `${project.title} — Eliza Burenok`
    return () => { document.title = previousTitle }
  }, [project.title])

  useEffect(() => {
    if (reduced) return
    let frame = 0
    let target = window.scrollY
    let position = target
    let previousTime = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      target = window.scrollY
    }
    const animate = (time: number) => {
      const elapsed = Math.min(64, Math.max(0, time - previousTime))
      previousTime = time
      position += (target - position) * (1 - Math.exp(-elapsed / 90))
      window.scrollTo({ top: position, behavior: 'instant' })
      if (Math.abs(target - position) > 1) frame = requestAnimationFrame(animate)
      else {
        window.scrollTo({ top: target, behavior: 'instant' })
        frame = 0
      }
    }
    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      // Let embedded scrollable controls handle their own wheel input.
      let node = event.target instanceof Element ? event.target : null
      while (node && node !== document.body) {
        if (node.scrollHeight > node.clientHeight && /auto|scroll/.test(getComputedStyle(node).overflowY)) return
        node = node.parentElement
      }
      event.preventDefault()
      if (!frame) position = target = window.scrollY
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
      target = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight, target + event.deltaY * unit))
      if (!frame) {
        previousTime = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    window.addEventListener('pointerdown', stop)
    return () => {
      stop()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
      window.removeEventListener('pointerdown', stop)
    }
  }, [reduced])

  return <>
    <main className="case-page">
    <article>
      <header className="case-page-header">
        <div className="case-page-title-row">
          <PortfolioLogo />
          <h1 data-case-fade>{project.title}</h1>
          <CaseCloseLink href={homeHref} onClick={onClose} />
        </div>
      </header>
      <div id="case-content" data-case-fade>
      <section className="story-overview" aria-label="Project overview">
        {overview.map(([title, body]) => <div className="story-overview-item" key={title}><h3>{title}</h3><p>{body}</p></div>)}
      </section>
      <figure className="case-page-image">
        <img src={images[imageIndex].image} alt={images[imageIndex].alt} decoding="async" fetchPriority="high" />
        {imageIndex === 0 && project.animatedPreview && !reduced &&
          <img className={`case-page-animation${animationReady ? ' is-ready' : ''}`} src={project.animatedPreview}
            alt="" aria-hidden="true" loading="lazy" decoding="async" fetchPriority="low"
            onLoad={() => setAnimationReady(true)} />}
      </figure>
      {images.length > 1 && <nav className="story-gallery-controls" aria-label="Project images">
        {images.map((image, index) => <button key={image.alt} className={`story-gallery-page${index === imageIndex ? ' is-current' : ''}`}
          aria-label={`Image ${index + 1} of ${images.length}`} aria-current={index === imageIndex ? 'page' : undefined}
          onClick={() => {
            if (index === imageIndex) return
            setAnimationReady(false)
            setImageIndex(index)
          }}>{index + 1}</button>)}
      </nav>}
      {project.Story && <project.Story />}
      {project.sections?.map(section => <section className="story-section" key={section.title}>
        <h2>{section.title}</h2>
        {section.views && section.viewsBeforeBody && <CaseImageSwitcher title={section.title} images={section.views} />}
        {(Array.isArray(section.body) ? section.body : [section.body]).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        {section.image && <figure className="story-section-image"><img src={section.image} alt={section.imageAlt ?? ''} loading="lazy" /></figure>}
        {section.views && !section.viewsBeforeBody && <CaseImageSwitcher title={section.title} images={section.views} />}
      </section>)}
      {project.status === 'in-progress' && <CaseProgressNote />}
      </div>
    </article>
  </main>
    {project.prototypeUrl && !project.hideCasePagePrototype && <a ref={prototypeRef} className="social-links story-prototype case-page-prototype" data-case-fade href={project.prototypeUrl} target="_blank" rel="noopener noreferrer">{project.prototypeLabel ?? 'View full prototype'}</a>}
  </>
}
