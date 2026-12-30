import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { categories, showcaseProjects } from './content/showcase'
import { useReducedMotion } from './design-system/useReducedMotion'
import './focus-gallery.css'

const studies = [
  { id: 'accounting', headline: 'Working with an accountant', credit: 'Tochka Bank, 2026' },
  { id: 'risks', headline: 'Spotting risks early', credit: 'Tochka Bank, 2026' },
  { id: 'interface-1', headline: 'Saving for tax day', credit: 'Tochka Bank · In progress' },
  { id: 'hypothesis-testing', headline: 'Testing a prototype', credit: 'Side project, 2026' },
].map(study => ({ ...study, project: showcaseProjects.find(p => p.id === study.id)! }))

const indexOf = (position: number) => (position % studies.length + studies.length) % studies.length
const number = (value: number) => String(value).padStart(2, '0')

function shouldPlayIntro() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  if (navigation?.type === 'back_forward') return false
  if (navigation?.type === 'reload') return true
  const from = document.referrer && new URL(document.referrer)
  return !(from && from.origin === location.origin && from.pathname === location.pathname && from.searchParams.has('case'))
}

function Header({ reduced, returningFromCase }: { reduced: boolean; returningFromCase: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [intro, setIntro] = useState(() => !reduced && !returningFromCase && shouldPlayIntro())

  useLayoutEffect(() => {
    if (!intro) return
    if (reduced) dialog.current?.close()
    else dialog.current?.showModal()
  }, [intro, reduced])

  const company = ({ company, href, icon }: typeof categories[number]) => {
    const label = <><img src={icon} width="26" height="26" alt="" />{company}</>
    return intro ? <span className="focus-company">{label}</span>
      : <a className="focus-company" href={href} target="_blank" rel="noopener noreferrer">{label}</a>
  }

  return <header className="focus-header">
    <nav className="social-links" aria-label="Portfolio">
      <button className="focus-about" aria-haspopup="dialog" aria-controls="biography"
        onClick={() => dialog.current?.showModal()}>About me</button>
      <a className="cv-link" href={`${import.meta.env.BASE_URL}eliza-burenok-cv.pdf`} target="_blank" rel="noopener noreferrer">CV</a>
      <a href="https://www.linkedin.com/in/eliza-burenok/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="https://t.me/elizaburenok" target="_blank" rel="noopener noreferrer">Telegram</a>
      <a className="email-button" href="mailto:burenok.eliza@gmail.com">Email me</a>
    </nav>
    <dialog ref={dialog} id="biography" className="focus-bio" data-intro={intro}
      aria-labelledby="bio-heading" onClose={() => setIntro(false)}
      onAnimationEnd={event => {
        if (event.target === event.currentTarget && intro) event.currentTarget.close()
      }}
      onClick={event => {
        if (intro || event.target === event.currentTarget) event.currentTarget.close()
      }}>
      <div className="focus-bio-copy">
        <h2 id="bio-heading">Hi, I’m Eliza Burenok.</h2>
        {intro ? <p>Senior product designer at {company(categories[0])}</p>
          : <dl className="focus-experience">
            <div>
              <dt>Senior product designer at {company(categories[0])}</dt>
              <dd>I design online accounting tools that help business owners manage tax payments and marketplace income. I also lead AI training for designers and coordinate a team of six designers who build tools and workflows for the wider team.</dd>
            </div>
            <div>
              <dt>{company(categories[2])}</dt>
              <dd>I led design for the tools merchandising teams used to publish promotions across Samokat and Megamarket, including a promo-page builder, banners, offers, and curated collections.</dd>
            </div>
            <div>
              <dt>{company(categories[1])}</dt>
              <dd>I designed a lab-test catalogue that lets patients compare tests, choose the ones they need, and pay online in one flow.</dd>
            </div>
          </dl>}
      </div>
      {intro ? <button className="focus-skip" aria-label="Skip introduction" />
        : <button className="focus-close" onClick={() => dialog.current?.close()}>Close</button>}
    </dialog>
  </header>
}

export function FocusGallery({ returningFromCase = false }: { returningFromCase?: boolean }) {
  const [position, setPosition] = useState(() => {
    const start = studies.findIndex(study => study.id === location.hash.slice(1))
    return start === -1 ? 1 : start
  })
  const reduced = useReducedMotion()
  const active = studies[indexOf(position)]
  const move = (delta: number) => setPosition(previous => previous + delta)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const swiped = useRef(false)
  const center = useRef<HTMLAnchorElement>(null)
  const restoreFocus = useRef(false)

  useEffect(() => {
    if (location.hash !== '#' + active.id) history.replaceState(history.state, '', '#' + active.id)
    if (restoreFocus.current) {
      center.current?.focus({ preventScroll: true })
      restoreFocus.current = false
    }
  }, [active.id])

  useEffect(() => {
    let lastWheel = 0
    let distance = 0
    let moved = false
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || document.querySelector('dialog[open]')) return
      if (event.timeStamp - lastWheel > 160) {
        moved = false
        distance = 0
      }
      lastWheel = event.timeStamp
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      distance += delta * (event.deltaMode ? 30 : 1)
      if (!moved && Math.abs(distance) >= 45) {
        move(Math.sign(distance))
        moved = true
      }
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault()
        restoreFocus.current = event.target === center.current
        move(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel)
    }
  }, [])

  const endDrag = (event: PointerEvent) => {
    if (!drag.current) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    drag.current = null
    if (Math.abs(dx) > Math.max(34, Math.abs(dy))) {
      swiped.current = true
      move(-Math.sign(dx))
    }
  }

  return <main id="projects" className="focus-demo" data-active={active.id}>
    <div className="focus-scene" aria-hidden="true">
      {studies.map(({ id, project }) => <div key={id} className={'focus-scene-layer scene-' + id} data-visible={id === active.id}>
        {id === 'risks' && <div style={{ backgroundImage: `url("${reduced ? project.image : project.animatedPreview}")` }} />}
      </div>)}
    </div>
    <Header reduced={reduced} returningFromCase={returningFromCase} />
    <section className="focus-gallery" aria-label="Selected work" aria-roledescription="carousel"
      onPointerDown={event => {
        if (!event.isPrimary || event.button !== 0) return
        swiped.current = false
        drag.current = { x: event.clientX, y: event.clientY }
        if (event.target instanceof Element) event.target.setPointerCapture(event.pointerId)
      }}
      onPointerUp={endDrag} onPointerCancel={() => { drag.current = null }}
      onClickCapture={event => {
        if (swiped.current && event.detail) {
          event.stopPropagation()
          event.preventDefault()
        }
      }}
      onDragStart={event => event.preventDefault()}>
      <div className="focus-track">
        {/* Keep a hidden card on each side so the carousel can wrap in both directions. */}
        {[-2, -1, 0, 1, 2].map(slot => {
          const index = indexOf(position + slot)
          const { project, id } = studies[index]
          const focused = slot === 0
          const cover = id === 'risks' ? (reduced ? project.image : project.animatedPreview) : project.cardImage ?? project.image
          const title = id === 'hypothesis-testing' ? 'Hypothesis testing' : project.title
          const contents = <>
            <span className="focus-index">{number(index + 1)}{focused && ' / ' + number(studies.length)}</span>
            <span className="focus-frame"><img src={cover} alt="" draggable="false" /></span>
            <span className="focus-label">
              <span className="focus-title">
                {id === 'accounting' ? <span><span className="focus-prefix">Personal </span>online accounting</span> : title}
              </span>
              <span className="focus-action">
                {focused ? 'View case study' : 'Open'}
              </span>
            </span>
          </>
          return <div key={position + slot} className="focus-card" data-slot={slot} inert={Math.abs(slot) > 1}>
            {focused
              ? <a ref={center} href={'?case=' + id} aria-label={'Open case study: ' + title}>{contents}</a>
              : <button tabIndex={-1} aria-label={'Show ' + title} onClick={() => move(slot)}>{contents}</button>}
          </div>
        })}
      </div>
    </section>
    <div className="focus-description" aria-live="polite" aria-atomic="true">
      <div key={active.id}>
        <h1>{active.headline}</h1>
        <p>{active.credit}</p>
      </div>
    </div>
  </main>
}
