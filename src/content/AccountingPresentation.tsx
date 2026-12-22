import { flushSync } from 'react-dom'
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEventHandler } from 'react'
import { PortfolioLogo } from '../design-system/PortfolioLogo'
import { CaseCloseLink } from '../design-system/CaseCloseLink'
import flowMap from '../assets/cases/accounting/user-flow-map.png'
import taxFlow from '../assets/cases/accounting/tax-flow-retina.webp'
import taxFlowPoster from '../assets/cases/accounting/tax-flow-retina-poster.webp'
import taxContributions from '../assets/cases/accounting/tax-contributions-group.webp'
import simplifiedTaxComparison from '../assets/cases/accounting/simplified-tax-comparison.webp'
import simplifiedTax from '../assets/cases/accounting/simplified-tax-group.webp'
import productTax from '../assets/cases/accounting/product-tax.png'
import productPayroll from '../assets/cases/accounting/product-payroll.png'
import productReceipt from '../assets/cases/accounting/product-receipt.png'
import businessCards from '../assets/cases/accounting/tochka-business-cards.webp'
import taxForecast from '../assets/cases/accounting/knopka-tax-forecast.jpeg'
import reportingCalendar from '../assets/cases/accounting/kontur-reporting-calendar.png'
import sentReports from '../assets/cases/accounting/kontur-sent-reports.png'
import knopka from '../assets/cases/accounting/knopka.jpeg'
import chatDeadline from '../assets/cases/accounting/chat-deadline.webp'
import chatFlow from '../assets/cases/accounting/shared-chat-flow.webp'
import chatFlowPoster from '../assets/cases/accounting/shared-chat-flow-poster.webp'
import cover from '../assets/cases/accounting/accountant-cover.png'
import homepagePrototype from '../assets/cases/accounting/homepage-prototype.png'
import monthEndTotalCard from '../assets/cases/accounting/month-end-total-card.png'
import monthEndTotal from '../assets/cases/accounting/month-end-total.png'
import grid from '../assets/cases/accounting/tested-grid.webp'
import single from '../assets/cases/accounting/single.webp'
import employee from '../assets/cases/accounting/employee.webp'
import previousHome from '../assets/cases/accounting/previous-task-home.webp'
import previousTasks from '../assets/cases/accounting/previous-task-list.webp'
import portrait from '../images/logo/me.jpeg'
import statusExploration from '../assets/cases/accounting/exploration-status.webp'
import listExploration from '../assets/cases/accounting/exploration-payments.webp'
import categoryExploration from '../assets/cases/accounting/exploration-categories.webp'
import tilePayments from '../assets/cases/accounting/delivery/payments.svg'
import { CurvedBadges } from '../assets/cases/accounting/delivery/CurvedBadges'
import tileSwoosh from '../assets/cases/accounting/delivery/swoosh.svg'
import tileHomepage from '../assets/cases/accounting/delivery/homepage.svg'
import tileAccountant from '../assets/cases/accounting/delivery/accountant.svg'
import tileInstallment from '../assets/cases/accounting/delivery/vat-installment.svg'
import tileResult from '../assets/cases/accounting/delivery/client-result.svg'
import tileAccounts from '../assets/cases/accounting/delivery/account-selector.svg'
import './accounting-presentation.css'

const explorations = [
  { id: 'tested-variations', caption: 'Payment status', image: statusExploration, alt: 'Overdue payments, tax still being calculated, and employee payments in the To pay list.' },
  { id: 'variation-payment-list', caption: 'Payment list', image: listExploration, alt: 'A single list of payments with due dates and amounts, below shortcuts to settings and the plan.' },
  { id: 'variation-category-cards', caption: 'Category cards', image: categoryExploration, alt: 'Four cards group taxes, VAT, employees and reporting, with the overdue tax highlighted.' },
]

const accountingScreens = [
  { image: knopka, caption: 'Accountants managed client work in Knopka', alt: 'Knopka task list with payroll, tax calculations and accounting documents.' },
  { image: taxForecast, caption: 'Knopka showed the year’s tax forecast', alt: 'Annual tax forecast with past contributions and upcoming payments.' },
  { image: reportingCalendar, caption: 'Accountants tracked filing deadlines in Kontur.Extern', alt: 'Kontur.Extern reporting calendar with upcoming deadlines and notifications.' },
  { image: sentReports, caption: 'Kontur.Extern showed the status of each submitted report', alt: 'Submitted reports with filing dates and statuses, including accepted and canceled.' },
]

const problemPoints = [
  { title: 'Documents and signatures', text: 'Owners shared documents and arranged signatures in chat.' },
  { title: 'Payment instructions', text: 'The accountant used the same thread to explain a tax bill and say when it was ready to pay.' },
  { title: 'Approaching deadlines', text: 'As the deadline approached, owners had to find that message or ask again.' },
]

const allChapters = [
  { id: 'overview', title: 'Personal online accounting' },
  { id: 'intro', label: 'About me', title: 'Hi, I’m Eliza Burenok.' },
  { id: 'company', title: 'Tochka Bank serves more than 700,000 business clients' },
  { id: 'release', title: 'Final design' },
  { id: 'product', title: 'A personal accountant for each business' },
  { id: 'problem', label: 'Before the workspace', title: 'The service ran through a chat with a personal accountant' },
  { id: 'shared-chat', label: 'Before the workspace', title: accountingScreens[0].caption },
  { id: 'product-problems', title: 'Payment instructions got buried in chat' },
  { id: 'goals', label: 'Product goals', title: 'We had only two months to launch the workspace' },
  { id: 'previous-navigator', label: 'Before the redesign', title: 'From the homepage to the full task list' },
  { id: 'methods', label: 'Research methods', title: 'What still fell to the owner?' },
  { id: 'tested-variations', label: 'Tested homepage variations', title: explorations[0].caption },
  { id: 'hypothesis', title: 'My hypothesis' },
  { id: 'test', label: 'Homepage prototypes', title: 'Where would an owner look first?' },
  { id: 'sessions', label: 'Usability findings', title: 'How much should I keep in my account?' },
  { id: 'pay-all', label: 'Usability findings', title: 'Show which bills “Pay all” settles' },
  { id: 'shortcut', hidden: true, label: 'Usability findings', title: 'Give every payment row the same first step' },
  { id: 'tax-groups', title: 'Payment groups' },
  { id: 'participant-quote', label: 'Usability test participant', title: '“This interface looks familiar to me. I’ve worked with it before.”' },
  { id: 'engineering', label: 'Engineering handoff', title: 'I specified how each payment scenario should work' },
  { id: 'flow-map', label: 'Engineering handoff', title: 'A map of the payment flow' },
  { id: 'measurement', label: 'Post-launch measurement plan', title: 'Group opens, completed payments and use of “Pay all”' },
  { id: 'results', title: 'Results' },
  { id: 'ownership', label: 'My contribution', title: 'I helped the team decide what to build' },
  { id: 'delivered-work', title: 'The payment workspace' },
]
const chapters = allChapters.filter(chapter => !chapter.hidden)
const mergedChapters: Record<string, string> = { brief: 'goals', habits: 'test', 'next-iteration': 'results', navigator: 'release', clients: 'problem', workflow: 'problem', handoff: 'goals', setup: 'problem', overdue: 'sessions', 'usability-testing': 'sessions', retrospective: 'delivered-work' }
const chapterFromUrl = () => {
  const hash = window.location.hash.slice(1)
  if (explorations.some(screen => screen.id === hash)) return chapters.findIndex(chapter => chapter.id === 'tested-variations')
  const start = allChapters.findIndex(chapter => chapter.id === (mergedChapters[hash] ?? hash))
  if (start < 0) return -1
  const destination = allChapters.slice(start).find(chapter => !chapter.hidden)
  return destination ? chapters.indexOf(destination) : chapters.length - 1
}

function variationFromUrl() {
  return Math.max(0, explorations.findIndex(screen => screen.id === window.location.hash.slice(1)))
}

function Ownership() {
  return <section className="ac-object ac-ownership-list" aria-label="My responsibilities">
    <h2 className="sr-only">What I owned</h2>
    <dl>
      <div><dt>Define the need</dt><dd>I turned recurring requests into job stories and used them to agree with the team on which decisions belonged to the owner.</dd></div>
      <div><dt>Explore the options</dt><dd>I compared accounting services and prototyped two ways to organize the homepage around those decisions.</dd></div>
      <div><dt>Test and deliver</dt><dd>I moderated the sessions, revised the payment groups and status rules, and prepared the designs for engineering.</dd></div>
    </dl>
  </section>
}

type ScreenOption = { label: string; image: string; alt: string }

function ScreenComparison({ label, options, scrollable = false }: {
  label: string
  options: [ScreenOption, ScreenOption]
  scrollable?: boolean
}) {
  const [selected, setSelected] = useState(0)
  const screen = options[selected]
  return <div className="ac-object">
    <div className="ac-switch" role="group" aria-label={label}>
      {options.map((option, index) =>
        <button key={option.label} aria-pressed={selected === index} onClick={() => setSelected(index)}>{option.label}</button>
      )}
    </div>
    <figure key={screen.label} className="ac-frame" aria-live="polite" tabIndex={scrollable ? 0 : undefined} aria-label={scrollable ? screen.label : undefined}>
      <img src={screen.image} alt={screen.alt} />
    </figure>
  </div>
}

function TaxGroupComparison() {
  const [split, setSplit] = useState(74)
  return <figure className="ac-tax-comparison">
    <div className="ac-comparison-stage">
      <img src={taxContributions} alt="Taxes and contributions. Property and vehicle taxes are overdue. Fixed contributions are due in December. Total ₽73,890." />
      <img src={simplifiedTaxComparison} style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        alt="Simplified tax. Two quarterly bills total ₽61,000. Only the earlier bill is overdue." />
      <div className="ac-drawer-shadow" aria-hidden="true" />
      <div className="ac-wipe-marker" style={{ left: split + '%' }} aria-hidden="true"><span>‹ ›</span></div>
      <input type="range" min="0" max="100" step="1" value={split}
        aria-label="Compare the two tax drawers"
        aria-valuetext={`${split}% simplified tax, ${100 - split}% taxes and contributions`}
        onChange={event => setSplit(event.currentTarget.valueAsNumber)}
        onKeyDown={event => event.stopPropagation()} />
    </div>
  </figure>
}

function DeliveredWork() {
  return <figure className="ac-delivery-grid" aria-label="Online accounting, from reviewing payments to choosing an account">
    <img src={tilePayments} alt="The payments list shows simplified tax and VAT due October 20–28." />
    <CurvedBadges />
    <img src={tileSwoosh} alt="" />
    <img src={tileHomepage} alt="Online accounting homepage with taxes, VAT and employee payments and a total of ₽105,804." />
    <img src={tileAccountant} alt="" />
    <img src={tileInstallment} alt="Third VAT installment for Q2 2026: ₽14,443." />
    <img src={tileResult} alt="311 new business clients." />
    <img src={tileAccounts} alt="Account selector showing available balances and a warning for insufficient funds." />
  </figure>
}

function slideVisual(id: string) {
  switch (id) {
    case 'overview':
      return <figure className="ac-cover">
        <svg viewBox="0 0 600 327.273" role="img" aria-label="An accountant with a clipboard beside a purple line that draws from top to bottom">
          <defs>
            <clipPath id="ac-cover-reveal">
              {/* Keep the figure visible as the rest of the original illustration is revealed. */}
              <path d="M375 10H500V148L479 210L482 235L484 296L505 312V327H462L461 290L457 256L457 240L450 208L447 204L445 239L451 259L455 324H407L408 313L430 296L427 270L420 247L414 213L405 161L375 144Z" />
              <rect className="ac-line-reveal" width="600" height="328" />
            </clipPath>
          </defs>
          <image href={cover} width="600" height="327.273" clipPath="url(#ac-cover-reveal)" />
        </svg>
      </figure>
    case 'company':
      return <figure className="ac-company-art"><img src={businessCards} alt="Two purple Tochka Bank business cards" /></figure>
    case 'product':
      return <figure className="ac-product-icons" aria-label="Tax, payroll and receipts">
        <img src={productTax} alt="" />
        <img src={productPayroll} alt="" />
        <img src={productReceipt} alt="" />
      </figure>
    case 'problem':
      return <figure className="ac-frame"><picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={chatFlowPoster} />
        <img src={chatFlow} alt="The owner types a follow-up in the bank homepage’s support chat. Karina confirms the supplier’s bank received the payment and attaches the confirmation PDF." />
      </picture></figure>
    case 'test':
      return <ScreenComparison label="Compare homepage prototypes" options={[
        { label: 'Payment list', image: homepagePrototype, alt: 'An early payment list shows due dates and amounts, with the monthly total beside it and accountant tasks below.' },
        { label: 'Category cards', image: grid, alt: 'Four category cards for employee payments, VAT, reporting and tax. The overdue employee payments are highlighted.' },
      ]} />
    case 'sessions':
      return <figure className="ac-frame">
        <div className="ac-month-end-scene">
          <img src={monthEndTotal} width="1280" height="720" alt="Accounting homepage showing the upcoming tax payments" />
          <div className="ac-month-end-card" onPointerMove={event => {
            // A zoom can place the card under a stationary pointer.
            if ((event.movementX || event.movementY) && !document.documentElement.dataset.acCloseup) {
              event.currentTarget.dataset.hoverReady = ''
            }
          }}>
            <img src={monthEndTotalCard} width="320" height="106" tabIndex={0} alt="₽136,250 to set aside by month-end for taxes and contributions" />
          </div>
        </div>
      </figure>
    case 'pay-all':
      return <figure className="ac-frame"><img src={simplifiedTax} alt="Payment overview with the simplified-tax drawer open, showing two quarterly bills of ₽18,400 and ₽42,600, a group total of ₽61,000 and the Pay all button" /></figure>
    case 'shortcut':
      return <ScreenComparison label="Compare prototype destinations" options={[
        { label: 'One bill', image: single, alt: 'Full payment page for a single quarterly tax bill of 42,600 rubles' },
        { label: 'Five bills', image: employee, alt: 'Employee payment group opening in a side panel over the same homepage' },
      ]} />
    case 'previous-navigator':
      return <ScreenComparison label="Original task navigator views" scrollable options={[
        { label: 'Main page', image: previousHome, alt: 'Original homepage showing three accounting tasks with due dates and a Show all button.' },
        { label: 'Task list', image: previousTasks, alt: 'Original accounting task list with Current, Upcoming and Completed tabs. Current tasks are grouped by priority and progress.' },
      ]} />
    case 'tax-groups':
      return <TaxGroupComparison />
    case 'flow-map':
      return <figure className="ac-frame ac-flow-example">
        <a href="https://www.figma.com/design/GkgjSvgnazNklJKlKwV2PT/?node-id=4059-19806" target="_blank" rel="noreferrer" aria-label="Explore the payment flow map in Figma">
          <img src={flowMap} width="4096" height="1914" alt="Figma screens connected by decision points for service access, payment status, and payment success or failure." />
        </a>
      </figure>
    case 'release':
      return <figure className="ac-release-board">
        <div className="ac-release-stage">
          <div className="ac-release-screen">
            <picture>
              <source media="(prefers-reduced-motion: reduce)" srcSet={taxFlowPoster} />
              <img src={taxFlow} width="3840" height="2160" alt="Simplified-tax payment flow from the navigator to the group drawer, the individual bill and the payment confirmation" />
            </picture>
            <span className="ac-release-badge" aria-hidden="true" />
          </div>
        </div>
      </figure>
    default:
      return null
  }
}

export function AccountingPresentation({ prototypeUrl, onClose }: { prototypeUrl?: string; onClose: MouseEventHandler<HTMLAnchorElement> }) {
  const [page, setPage] = useState(() => Math.max(0, chapterFromUrl()))
  const [visiblePoints, setVisiblePoints] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const { id, label, title } = chapters[page]
  const [screenIndex, setScreenIndex] = useState(variationFromUrl)
  const isVariation = id === 'tested-variations'
  const screens = isVariation ? explorations : accountingScreens
  const isGallery = isVariation || id === 'shared-chat'
  const slideTitle = isGallery ? screens[screenIndex].caption : title
  const hasNextScreen = isGallery && screenIndex < screens.length - 1
  const visual = isGallery ? <figure className="ac-screen-gallery" data-screen={screenIndex}
    style={{ '--screen-index': screenIndex } as CSSProperties} aria-label={label}>
    <div className="ac-screen-row">
      {screens.map((screen, index) => <img key={screen.image} src={screen.image}
        alt={screen.alt} aria-hidden={index !== screenIndex}
        data-state={index === screenIndex ? 'current' : index < screenIndex ? 'previous' : 'upcoming'} />)}
    </div>
  </figure> : slideVisual(id)
  const hasNextPoint = id === 'product-problems' && visiblePoints < problemPoints.length
  const goToSlide = useCallback((index: number, screen = 0) => {
    const chapter = chapters[index]
    if (!chapter) return
    const navigate = () => {
      setPage(index)
      setScreenIndex(screen)
      const hash = '#' + (chapter.id === 'tested-variations' ? explorations[screen].id : chapter.id)
      if (window.location.hash === hash) return
      try {
        window.history.pushState(null, '', hash)
      } catch {
        window.location.hash = hash
      }
    }
    const entering = id === 'test' && chapter.id === 'sessions'
    const leaving = id === 'sessions' && chapter.id === 'test'
    if ((entering || leaving) && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const root = document.documentElement
      root.dataset.acCloseup = entering ? 'in' : 'out'
      const transition = document.startViewTransition(async () => {
        flushSync(navigate)
        const images = document.querySelectorAll<HTMLImageElement>('.ac-slide .ac-frame img')
        await Promise.allSettled(Array.from(images, img => img.decode()))
      })
      void transition.finished.then(() => { delete root.dataset.acCloseup })
    } else {
      navigate()
    }
  }, [id])

  useEffect(() => {
    const syncFromUrl = () => {
      const index = chapterFromUrl()
      setScreenIndex(variationFromUrl())
      if (index >= 0) setPage(index)
      else if (!window.location.hash) setPage(0)
    }
    window.addEventListener('popstate', syncFromUrl)
    window.addEventListener('hashchange', syncFromUrl)
    return () => {
      window.removeEventListener('popstate', syncFromUrl)
      window.removeEventListener('hashchange', syncFromUrl)
    }
  }, [])
  useEffect(() => {
    if (id !== 'product-problems') setVisiblePoints(0)
  }, [id])
  const advance = useCallback(() => {
    if (hasNextScreen && isVariation) goToSlide(page, screenIndex + 1)
    else if (hasNextScreen) setScreenIndex(index => Math.min(index + 1, screens.length - 1))
    else if (hasNextPoint) setVisiblePoints(count => Math.min(count + 1, problemPoints.length))
    else goToSlide((page + 1) % chapters.length)
  }, [hasNextScreen, hasNextPoint, isVariation, screenIndex, screens.length, page, goToSlide])
  const previous = useCallback(() => {
    if (isVariation && screenIndex > 0) goToSlide(page, screenIndex - 1)
    else if (isGallery && screenIndex > 0) setScreenIndex(index => Math.max(0, index - 1))
    else goToSlide(page - 1, chapters[page - 1]?.id === 'tested-variations' ? explorations.length - 1 : 0)
  }, [isVariation, isGallery, screenIndex, page, goToSlide])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
      if (delta && chapters[page + delta]) {
        event.preventDefault()
        if (delta > 0) advance()
        else previous()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [page, previous, advance])
  useEffect(() => {
    document.title = slideTitle + ' · Eliza Burenok'
  }, [slideTitle])
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [id])
  return <>
    <PortfolioLogo className="portfolio-logo-fixed" />
    <CaseCloseLink className="case-presentation-close" href={document.documentElement.dataset.portfolioStyle === 'cream' ? '?style=cream' : './'} onClick={onClose} />
    {prototypeUrl && <a className="case-prototype-button case-presentation-prototype" data-case-fade href={prototypeUrl} target="_blank" rel="noopener noreferrer">View full prototype ↗</a>}
    <main id="case-content" className="ac-deck" data-case-fade>
    <article key={id} className={`ac-slide ac-${id}${visual ? ' ac-media-first' : ''}`} aria-labelledby="ac-title" onClick={isGallery || hasNextPoint ? advance : undefined}>
      {visual}
      <section className={['release', 'delivered-work', 'results', 'product-problems'].includes(id) ? 'sr-only' : 'ac-copy'}>
        {label && <p className="ac-kicker">{label}</p>}
        <h1 id="ac-title" ref={heading} tabIndex={-1} className={id === 'tax-groups' || label === 'Usability findings' ? 'sr-only' : undefined}
          aria-live={isGallery ? 'polite' : undefined}>{slideTitle}</h1>
        {id === 'overview' && <p className="ac-lead">Business owners hired an accountant to prepare their taxes. They still had to pay, and the details they needed were scattered across support chats.</p>}
        {id === 'intro' && <><p className="ac-lead">I’m a senior product designer with six years of experience. At Tochka Bank, I designed online accounting for business owners.</p>
          <p>Previously, I designed tools for promotions and product collections at Samokat, and the lab-test storefront at SberHealth.</p></>}
        {id === 'company' && <p className="ac-lead">Entrepreneurs and companies use this Russian bank to manage their business accounts, take payments and run their books online.</p>}
        {id === 'product' && <p className="ac-lead">With Tochka’s online accounting service, a dedicated accountant keeps the books and prepares tax filings.</p>}
        {id === 'tax-groups' && <p className="ac-lead">I mapped every tax type for limited companies and sole proprietors.</p>}
        {id === 'flow-map' && <p className="ac-lead">I created a skill that maps every Figma frame to its step in the user flow. The team could follow a payment from start to finish or trace what happens when it fails.</p>}
        {id === 'hypothesis' && <p className="ac-lead">Owners wanted to check the accountant’s work without opening every task.</p>}
        {id === 'test' && <p className="ac-lead">I prototyped two ways to organize the homepage. I wanted to see how an owner would find the payment that needed attention when other work was still with the accountant.</p>}
        {id === 'previous-navigator' && <p className="ac-lead">The homepage showed three accounting tasks. “Show all” opened the full list, where payments appeared alongside tax returns and notices.</p>}
      </section>
      {id === 'intro' && <figure className="ac-portrait"><img src={portrait} alt="Eliza Burenok" /></figure>}
      {id === 'product-problems' && <div className="ac-problem-story">
        <figure className="ac-chat-screen">
          <img src={chatDeadline} width="1440" height="900" alt="After exchanging documents with the accountant, the owner asks for the tax payment details again on the day the bill is due." />
        </figure>
        <section className="ac-evidence-pair" aria-label="Product problems" aria-live="polite">
          {problemPoints.map((point, index) => <div key={point.title} className={index >= visiblePoints ? 'ac-pending-point' : undefined}>
            <span>{point.title}</span><p>{point.text}</p>
          </div>)}
        </section>
      </div>}
      {id === 'goals' && <section className="ac-evidence-pair ac-object" aria-label="Product goals">
        <div><span>Integration</span><p>Prepare one workspace that both accounting teams could use when the partner bank joined.</p></div>
        <div><span>Future workflows</span><p>Give new accounting requests a place alongside onboarding and payments as the team developed them.</p></div>
        <div><span>Everyday work</span><p>Make it easier to check setup progress, find a payment and see who needs to act next.</p></div>
      </section>}
      {id === 'delivered-work' && <DeliveredWork />}
      {id === 'ownership' && <Ownership />}
      {id === 'methods' && <section className="ac-evidence-pair ac-object" aria-label="How I prepared for design">
        <div><span>Reviewing client requests</span><p>I grouped recurring chat requests by what the owner wanted to achieve, from sending missing documents to checking a tax bill.</p></div>
        <div><span>Tracing the workflow</span><p>I followed a tax calculation from the other team’s product to the payment task an owner would see.</p></div>
        <div><span>Comparing the market</span><p>I reviewed how other accounting services organized similar tasks to identify patterns worth testing.</p></div>
      </section>}
      {id === 'engineering' && <section className="ac-evidence-pair ac-object" aria-label="What I prepared for development">
        <div><span>User scenarios</span><p>I mapped the path from the overview to a group, then through paying one item or settling the whole group with “Pay all”.</p></div>
        <div><span>Component logic</span><p>I specified what a row opens, which amount and deadline it shows, and how to label overdue items when other payments in the group are still on time.</p></div>
      </section>}
      {id === 'measurement' && <section className="ac-evidence-pair ac-object" aria-label="Planned usage metrics">
        <div><span>Navigator click-through rate (CTR)</span><p>Of the times the navigator was shown, what percentage led to a click into a payment group?</p></div>
        <div><span>Payment flow completion</span><p>Of the owners who entered the payment flow, what percentage completed a payment?</p></div>
        <div><span>Tasks closed with “Pay all”</span><p>Of all payment tasks closed, what percentage were settled as part of a whole-group payment?</p></div>
      </section>}
      {id === 'results' && <div className="ac-outcomes"><div><strong>120</strong><h2>Active clients before the redesign</h2></div><span className="ac-result-arrow" aria-hidden="true">→</span><div><strong>433</strong><h2>New service connections in November</h2></div></div>}
    </article>
    <footer className="ac-footer"><div className="ac-progress"><span>{String(page + 1).padStart(2, '0')} / {String(chapters.length).padStart(2, '0')}</span><div aria-hidden="true">{chapters.map((chapter, i) => <i key={chapter.id} data-complete={i <= page} />)}</div></div>
      <nav className="ac-controls" aria-label="Slide navigation">{page > 0 && <button type="button" className="ac-prev" onClick={previous} aria-label={isGallery && screenIndex > 0 ? 'Previous screen' : 'Previous slide'}>←</button>}
        <button type="button" className="ac-next" onClick={advance}>{hasNextScreen ? 'Next screen' : hasNextPoint ? 'Next point' : page === 0 ? 'Start case study' : page === chapters.length - 1 ? 'Restart' : 'Next'} <span aria-hidden="true">{page === chapters.length - 1 ? '↺' : '→'}</span></button>
      </nav>
    </footer>
    </main>
  </>
}
