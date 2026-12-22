import type { CardFinish, EdgeGradient } from './design-system/WebGLCarousel'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { categories, carouselProjects, showcaseProjects, type Project } from './content/showcase'
import { ProjectCarousel } from './design-system/ProjectCarousel'
import { LegacyProjectCarousel } from './design-system/LegacyProjectCarousel'
import { ProjectDialog } from './design-system/ProjectDialog'
import { PortfolioLogo } from './design-system/PortfolioLogo'
import { ParticleBackground, type ParticleVariant } from './design-system/ParticleBackground'
import { useReducedMotion } from './design-system/useReducedMotion'
import { useBackdropContrast } from './design-system/useBackdropContrast'
import { HoverLink, getLinkEffect, LinkEffectPreview } from './design-system/HoverLink'

const effects = [
  ['shine', 'Блик', 'Полоса света скользит по поверхности карточек.'],
  ['wave', 'Волна', 'Карточки по очереди слегка приподнимаются от центра к краям.'],
  ['zoom', 'Приближение', 'Обложки медленно приближаются внутри неподвижной рамки.'],
  ['color', 'Проявление цвета', 'Цвет по очереди возвращается в приглушённые обложки.'],
  ['lift', 'Подъём', 'Наведи курсор или перейди клавишей Tab — выбранная карточка поднимется.'],
  ['reveal', 'Деталь', 'Наведи курсор или перейди клавишей Tab — кадр сдвинется, открывая другую часть проекта.'],
] as const

const materials: { key: CardFinish; name: string; description: string }[] = [
  { key: 'original', name: 'Исходный', description: 'Большие скругления, светлый контур и глянцевая поверхность.' },
  { key: 'matte', name: 'Матовые карточки', description: 'Меньше скругления, тоньше торец, без светлого контура и лака. Объём остаётся мягким.' },
  { key: 'paper', name: 'Тонкие листы', description: 'Почти прямые углы и минимальная толщина. Чистые цвета обложек без бликов и светотени.' },
  { key: 'panel', name: 'Строгие панели', description: 'Небольшие скругления и тёмный торец. Более архитектурный, собранный силуэт.' },
]
const edgeGradients: { key: EdgeGradient; name: string; description: string }[] = [
  { key: 'current', name: 'Текущий', description: 'Ровный цвет с тонкой фактурой слоёв.' },
  { key: 'soft', name: 'Мягкий', description: 'Лёгкое высветление с одной стороны и мягкая тень с другой.' },
  { key: 'light', name: 'Световой', description: 'Мягкий световой акцент ближе к лицевой стороне.' },
  { key: 'deep', name: 'Объёмный', description: 'Более выразительный переход от света к тени.' },
]
const backgrounds = [
  { name: 'Текущий', canvas: '#081226', glow: '#0d1a30', halo: '#060c18' },
  { name: 'Сумерки', canvas: '#090e1a', glow: '#15233b', halo: '#101a2d' },
  { name: 'Глубокий синий', canvas: '#0b1220', glow: '#192b47', halo: '#132138' },
  { name: 'Синий туман', canvas: '#0d1729', glow: '#1c3151', halo: '#162640' },
] as const
const particleVariants: { key: ParticleVariant; name: string; description: string }[] = [
  { key: 'trace', name: 'След', description: 'Буквы распадаются в тонкий горизонтальный шлейф, как на исходном кадре.' },
  { key: 'echo', name: 'Эхо', description: 'Несколько смещённых слоёв оставляют полупрозрачный отпечаток текста.' },
  { key: 'field', name: 'Поле', description: 'Частицы рассыпаются по странице, а через всё поле проходит плавная волна.' },
]

const featuredProjects = [
  { id: 'accounting', title: 'Personal online accounting', summary: 'A shared workspace where business owners track payments and deadlines with their personal accountant.' },
  { id: 'risks', title: "Clients' risks", summary: 'A dashboard helping entrepreneurs spot accounting risks and keep track of upcoming payments.' },
  { id: 'interface-1', title: 'Money savings', summary: 'Business owners can set money aside for taxes while reviewing upcoming tasks or finishing a payment.' },
  { id: 'hypothesis-testing', title: 'Hypothesis Testing', note: 'Side project', summary: 'A workspace to define hypotheses, run moderated prototype sessions, and review findings with notes and screenshots.' },
].map(card => ({ ...card, project: showcaseProjects.find(project => project.id === card.id)! }))

type GalleryLayout = 'strip' | 'canvas' | 'full-height'

function ProjectGallery({ layout }: { layout: GalleryLayout }) {
  const [cards] = useState(() => {
    const order = [...featuredProjects]
    if (layout === 'canvas') {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[order[i], order[j]] = [order[j], order[i]]
      }
    }
    return order
  })
  const rowRef = useRef<HTMLDivElement>(null)
  const openingAnimation = useRef<Animation | null>(null)
  const reduced = useReducedMotion()

  useEffect(() => () => { openingAnimation.current?.cancel() }, [])

  const openProject = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (reduced || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const card = event.currentTarget.closest<HTMLElement>('.work-card')
    if (!card) return
    event.preventDefault()
    if (openingAnimation.current) return
    const destination = event.currentTarget.href
    const animation = card.animate([
      { scale: '1', offset: 0, easing: 'ease-in-out' },
      { scale: '.994', offset: .45, easing: 'ease-in-out' },
      { scale: '1.001', offset: .8, easing: 'ease-in-out' },
      { scale: '1', offset: 1 },
    ], { duration: 400, easing: 'linear' })
    openingAnimation.current = animation
    try {
      await animation.finished
    } catch {
      return
    }
    window.location.assign(destination)
  }

  useEffect(() => {
    const row = rowRef.current
    if (!row || reduced || layout !== 'strip') return
    const cards = Array.from(row.querySelectorAll<HTMLElement>('.work-card'))
    let frame = 0
    let hasScrolled = false

    const updateScale = () => {
      frame = 0
      const center = row.scrollLeft + row.clientWidth / 2
      const gap = parseFloat(getComputedStyle(row).columnGap)
      // Layout measurements stay stable while the cards are visually scaled.
      for (const card of cards) {
        const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center)
        const proximity = Math.max(0, 1 - distance / (card.offsetWidth + gap))
        const emphasis = proximity * proximity * (3 - 2 * proximity)
        card.style.setProperty('--scroll-scale', String(1 + .065 * emphasis))
      }
    }
    const scheduleUpdate = () => {
      if (hasScrolled && !frame) frame = requestAnimationFrame(updateScale)
    }
    const onScroll = () => {
      hasScrolled = true
      scheduleUpdate()
    }
    const observer = new ResizeObserver(scheduleUpdate)
    observer.observe(row)
    row.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      row.removeEventListener('scroll', onScroll)
      observer.disconnect()
      cancelAnimationFrame(frame)
      cards.forEach(card => card.style.removeProperty('--scroll-scale'))
    }
  }, [reduced, layout])

  return <section id="projects" className="work-gallery" aria-label="Projects">
    <div ref={rowRef} className="work-cards" data-layout={layout}>
      {cards.map(({ id, title, note, summary, project }, index) => <article key={id} className="work-card" data-project={id} data-status={project.status}>
        <div className="work-media">
          <picture className="work-cover">
            {layout === 'full-height' && project.mobileCardImage &&
              <source media="(max-width: 900px) and (orientation: portrait)" srcSet={project.mobileCardImage} />}
            <img className="work-image" src={project.cardImage ?? project.image} alt={project.overview?.feature}
              loading={index === 0 ? 'eager' : 'lazy'} decoding="async" fetchPriority={index === 0 ? 'high' : 'auto'} />
          </picture>
          {project.status === 'in-progress' && <span className="work-status" id={`work-status-${id}`}>In progress</span>}
          <div className="work-description">
            <div className="work-card-heading">
              <h3>{title}</h3>
              {note && <span className="work-pet-note" id={`work-note-${id}`}>{note}</span>}
            </div>
            <p id={`work-summary-${id}`}>{summary}</p>
          </div>
        </div>
        <a className="work-card-open" href={`?case=${id}&layout=${layout}${document.documentElement.dataset.portfolioStyle === 'cream' ? '&style=cream' : ''}`}
          onClick={openProject}
          aria-label={`View ${title} project details`} aria-describedby={`work-summary-${id}${note ? ` work-note-${id}` : ''}${project.status === 'in-progress' ? ` work-status-${id}` : ''}`} />
      </article>)}
    </div>
  </section>
}

function CompanyLink({ category }: { category: typeof categories[number] }) {
  return <HoverLink className="intro-company" href={category.href} target="_blank" rel="noopener noreferrer"
    label={category.company} icon={category.icon} effect={getLinkEffect()} />
}

function GalleryIntro({ children, reduced, returningFromCase }: { children: ReactNode; reduced: boolean; returningFromCase: boolean }) {
  const [introFinished, setIntroFinished] = useState(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const referrer = document.referrer ? new URL(document.referrer) : null
    const fromCase = referrer?.origin === location.origin && referrer.pathname === location.pathname
      && referrer.searchParams.has('case')
    return reduced || returningFromCase || fromCase || navigation?.type === 'back_forward'
  })
  const [open, setOpen] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const ready = introFinished || reduced
  const expanded = !ready || open

  useEffect(() => {
    const closeOnRestore = (event: PageTransitionEvent) => {
      if (!event.persisted) return
      setIntroFinished(true)
      setOpen(false)
    }
    window.addEventListener('pageshow', closeOnRestore)
    return () => window.removeEventListener('pageshow', closeOnRestore)
  }, [])

  useEffect(() => {
    if (ready) return
    const timer = window.setTimeout(() => {
      if (panel.current?.contains(document.activeElement)) setOpen(true)
      setIntroFinished(true)
    }, 2000)
    return () => window.clearTimeout(timer)
  }, [ready])

  return <header ref={panel} className="intro gallery-intro" data-expanded={expanded} data-intro-ready={ready}
    onPointerLeave={event => {
      if (event.pointerType === 'mouse' && !panel.current?.querySelector(':focus-visible')) setOpen(false)
    }}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}
    onKeyDown={event => {
      if (event.key === 'Escape') {
        button.current?.focus()
        setIntroFinished(true)
        setOpen(false)
      }
    }}>
    <button ref={button} className="gallery-intro-toggle" type="button" aria-label="About Eliza Burenok"
      aria-expanded={expanded} aria-controls="gallery-biography"
      onPointerMove={event => { if (ready && !expanded && event.pointerType === 'mouse') setOpen(true) }}
      onClick={() => {
        setIntroFinished(true)
        setOpen(!expanded)
      }}>
      <PortfolioLogo alt="" />
    </button>
    <div id="gallery-biography" inert={!expanded}>{children}</div>
  </header>
}

export function App({ cream = false, returningFromCase = false }: { cream?: boolean; returningFromCase?: boolean }) {
  const layoutParam = new URLSearchParams(location.search).get('layout')
  const layout = layoutParam === 'canvas' || layoutParam === 'strip' ? layoutParam : 'full-height'
  const socialRef = useBackdropContrast<HTMLElement>()
  const [selected, setSelected] = useState<Project | null>(null)
  const [finish, setFinish] = useState(1)
  const [still, setStill] = useState(false)
  const [edgeGradient, setEdgeGradient] = useState<EdgeGradient>('light')
  const [backgroundIndex, setBackgroundIndex] = useState(0)
  const [particleVariant, setParticleVariant] = useState<ParticleVariant>('field')
  const particleDemo = new URLSearchParams(window.location.search).has('particle-demo')
  const backgroundDemo = new URLSearchParams(window.location.search).has('background-demo')
  const edgeDemo = new URLSearchParams(window.location.search).has('edge-demo')
  const materialDemo = new URLSearchParams(window.location.search).has('card-materials')
  const [variant, setVariant] = useState(0)
  const demo = new URLSearchParams(window.location.search).has('card-demo')
  const reduced = useReducedMotion()
  const closeProject = useCallback(() => setSelected(null), [])
  const biography = <>
        <h1>Hi, I'm Eliza Burenok.</h1>
        <div className="intro-copy">
          <p>I’m a senior product designer with six years of experience,<br className="intro-desktop-break" />{' '}and I lead an AI team in the design community.<br /><span className="intro-company-phrase">At<CompanyLink category={categories[0]} /></span>, I built an online accounting product.</p>
          <p>Previously, I designed a product for launching promotions and curated collections <span className="intro-company-phrase">at<CompanyLink category={categories[2]} /></span> and the lab tests storefront <span className="intro-company-phrase">at<CompanyLink category={categories[1]} /></span>.</p>
        </div>
  </>
  return <>
    {edgeDemo ? <main className="card-demo material-demo" lang="ru">
      <h1>Градиент ребра карточек</h1>
      <div className="effect-picker" role="group" aria-label="Градиент ребра">
        {edgeGradients.map(option => <button key={option.key} aria-pressed={edgeGradient === option.key}
          onClick={() => setEdgeGradient(option.key)}>{option.name}</button>)}
      </div>
      <p aria-live="polite">{edgeGradients.find(option => option.key === edgeGradient)?.description}</p>
      <ProjectCarousel projects={carouselProjects} onOpen={setSelected} paused={Boolean(selected)} edgeGradient={edgeGradient} holdRotation={still} />
      <div className="effect-picker"><button aria-pressed={still} onClick={() => setStill(!still)}>
        {still ? 'Продолжить вращение' : 'Остановить для сравнения'}
      </button></div>
    </main> : materialDemo ? <main className="card-demo material-demo" lang="ru">
      <h1>Характер карточек</h1>
      <div className="effect-picker" role="group" aria-label="Отображение карточек">
        {materials.map((material, index) => <button key={material.key} aria-pressed={index === finish}
          onClick={() => setFinish(index)}>{material.name}</button>)}
      </div>
      <p aria-live="polite">{materials[finish].description}</p>
      <ProjectCarousel projects={carouselProjects} onOpen={setSelected} paused={Boolean(selected)}
        finish={materials[finish].key} holdRotation={still} />
      <div className="effect-picker"><button aria-pressed={still} onClick={() => setStill(!still)}>
        {still ? 'Продолжить вращение' : 'Остановить для сравнения'}
      </button></div>
    </main> : demo ? <main className="card-demo" data-effect={effects[variant][0]} lang="ru">
      <h1>Движение карточек</h1>
      <div className="effect-picker" role="group" aria-label="Вариант движения">
        {effects.map(([key, name], index) => <button key={key} aria-pressed={index === variant}
          onClick={() => setVariant(index)}>{name}</button>)}
      </div>
      <p aria-live="polite">{effects[variant][2]}</p>
      <LegacyProjectCarousel projects={carouselProjects} onOpen={setSelected} paused={Boolean(selected)} />
    </main> : <main className={`portfolio${cream ? ' portfolio-cream' : ''}`} data-layout={layout} data-case-return={returningFromCase}
      style={backgroundDemo && !cream ? {
        '--preview-canvas': backgrounds[backgroundIndex].canvas,
        '--preview-glow': backgrounds[backgroundIndex].glow,
        '--preview-halo': backgrounds[backgroundIndex].halo,
      } as CSSProperties : undefined}>
      {particleDemo && !cream && <ParticleBackground variant={particleVariant} reduced={reduced} paused={Boolean(selected)} />}
      {particleDemo && !cream && <div className="particle-picker" role="group" aria-label="Вариант фона">
        {particleVariants.map(option => <button key={option.key} type="button"
          aria-pressed={option.key === particleVariant} onClick={() => setParticleVariant(option.key)}>{option.name}</button>)}
        <p aria-live="polite">{particleVariants.find(option => option.key === particleVariant)?.description}</p>
      </div>}
      {backgroundDemo && !cream && <div className="background-picker" role="group" aria-label="Оттенок фона страницы">
        {backgrounds.map((option, index) => <button key={option.name} type="button"
          aria-pressed={index === backgroundIndex} onClick={() => setBackgroundIndex(index)}>
          <span className="background-swatch" style={{ backgroundColor: option.canvas }} aria-hidden="true" />{option.name}
        </button>)}
      </div>}
      {getLinkEffect() && <LinkEffectPreview cream={cream} />}
      {layout === 'full-height' ? <GalleryIntro reduced={reduced} returningFromCase={returningFromCase}>{biography}</GalleryIntro>
        : <header className="intro"><PortfolioLogo className="portfolio-logo-fixed" />{biography}</header>}
      <ProjectGallery layout={layout} />
      <footer className="social-footer">
      <nav ref={socialRef} className="social-links" aria-label="Social links">
        <a className="cv-link" href={`${import.meta.env.BASE_URL}eliza-burenok-cv.pdf`} target="_blank" rel="noopener noreferrer">CV</a>
        <HoverLink effect={getLinkEffect()} href="https://www.linkedin.com/in/eliza-burenok/" target="_blank" rel="noopener noreferrer" label="LinkedIn" />
        <HoverLink effect={getLinkEffect()} href="https://t.me/elizaburenok" target="_blank" rel="noopener noreferrer" label="Telegram" />
        <HoverLink effect={getLinkEffect()} className="email-button" href="mailto:burenok.eliza@gmail.com" label="Email me" />
      </nav>
      </footer>
    </main>}
    {selected && <ProjectDialog project={selected} onClose={closeProject} reduced={reduced} />}
  </>
}
