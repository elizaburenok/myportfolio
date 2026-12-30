import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { categories, showcaseProjects } from './content/showcase'
import { CaseCloseIcon } from './design-system/CaseCloseLink'
import { useReducedMotion } from './design-system/useReducedMotion'
import './focus-gallery.css'

const studies = [
  { id: 'accounting', headline: 'Working with an accountant', credit: 'Tochka Bank, 2026' },
  { id: 'risks', headline: 'Spotting risks early', credit: 'Tochka Bank, 2026' },
  { id: 'interface-1', headline: 'Saving for tax day', credit: 'Tochka Bank · In progress' },
  { id: 'hypothesis-testing', headline: 'Testing a prototype', credit: 'Side project, 2026' },
].map(study => ({ ...study, project: showcaseProjects.find(project => project.id === study.id)! }))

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
        <h2 id="bio-heading">Hi, I’m Eliza Burenok</h2>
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
        : <button type="button" className="case-back case-close focus-close" aria-label="Close" onClick={() => dialog.current?.close()}>
          <CaseCloseIcon />
        </button>}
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
    let movedDirection = 0
    let tailSamples = 0
    let renewedDistance = 0
    let horizontalGesture = false
    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || document.querySelector('dialog[open]')) return
      if (event.timeStamp - lastWheel > 180) {
        distance = 0
        movedDirection = 0
        tailSamples = 0
        renewedDistance = 0
        horizontalGesture = false
      }
      lastWheel = event.timeStamp
      const horizontalMovement = Math.abs(event.deltaX)
      if (!horizontalGesture && horizontalMovement > 0 && horizontalMovement >= Math.abs(event.deltaY) * .75) {
        horizontalGesture = true
        distance = 0
      }
      // Keep claiming the horizontal gesture even as its momentum changes.
      if (horizontalGesture && event.cancelable) event.preventDefault()
      const units = event.deltaMode === 1 ? 30 : event.deltaMode === 2 ? window.innerHeight : 1
      const delta = (horizontalGesture ? event.deltaX : event.deltaY) * units
      if (!delta) return
      const direction = Math.sign(delta)
      const threshold = horizontalGesture ? 20 : 45
      if (direction === movedDirection) {
        // A small wobble during a reversal cancels only that much travel.
        distance = direction * Math.min(0, direction * (distance + delta))
        // A swipe can coast for over a second. Look for a fresh push after
        // the tail has settled, rather than unlocking on a fixed timer.
        if (Math.abs(delta) <= 3) {
          tailSamples++
          renewedDistance = 0
          return
        }
        if (tailSamples < 2 || Math.abs(delta) < 8) {
          if (tailSamples < 2) tailSamples = 0
          renewedDistance = 0
          return
        }
        const confirmingPush = renewedDistance !== 0
        renewedDistance += delta
        if (!confirmingPush || Math.abs(renewedDistance) < threshold) return
      } else {
        renewedDistance = 0
        distance += delta
        if (Math.abs(distance) < threshold) return
      }
      movedDirection = direction
      tailSamples = 0
      renewedDistance = 0
      distance = 0
      move(direction)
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
    window.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onWheel, true)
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
          return <div key={position + slot} className="focus-card" data-project={id} data-slot={slot} inert={Math.abs(slot) > 1}>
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
