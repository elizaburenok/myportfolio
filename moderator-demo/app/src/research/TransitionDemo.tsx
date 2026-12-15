import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { CircleUserRound, X } from 'lucide-react'
import ResearchHome from './ResearchHome'
import { type PrototypeFolder, type Session } from './types'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './TransitionDemo.css'

type View = 'index' | 'folder'
type Variant = 'fade' | 'card' | 'reveal'
type Pace = 'original' | 'gentle' | 'balanced' | 'slow'

const folder: PrototypeFolder = {
  id: 'transition-demo-folder',
  name: 'Outsourced Online Accounting',
  prototypeUrl: '/home',
  mode: 'instrumented',
  description: '',
  task: 'You need your accountant to prepare an income statement for the bank. Show how you would request it.',
  hypothesis: '',
  hypotheses: [{ id: 'demo-hypothesis', text: 'To assign work to the accountant, participants will first select Create Task at the top rather than open chat.' }],
  createdAt: new Date(2026, 10, 21).getTime(),
}

const sessions: Session[] = ['Eliza', 'Anna', 'Lisa'].map((name, index) => ({
  id: `demo-session-${index}`,
  folderId: folder.id,
  name,
  participantToken: '',
  status: 'closed',
  createdAt: new Date(2026, 10, 21, 17, 28 - index * 6).getTime(),
  startedAt: new Date(2026, 10, 21, 17, 28 - index * 6).getTime(),
  endedAt: null,
  lastSeen: null,
  events: [],
  notes: [],
  hypothesisResults: index === 1 ? { 'demo-hypothesis': 'confirmed' } : undefined,
  outcome: '',
  version: '',
}))

const variants: { id: Variant; title: string; description: string }[] = [
  { id: 'fade', title: '1 · Gentle Transition', description: 'The title and actions animate; the task and table stay still' },
  { id: 'card', title: '2 · Through a Card', description: 'A card links the list to the prototype page' },
  { id: 'reveal', title: '3 · Expansion', description: 'The new page opens from the click point' },
]

const paces: { id: Pace; label: string; multiplier: number }[] = [
  { id: 'original', label: 'Original', multiplier: 1 },
  { id: 'gentle', label: 'A little slower · +15%', multiplier: 1.15 },
  { id: 'balanced', label: 'Balanced · +30%', multiplier: 1.3 },
  { id: 'slow', label: 'Unhurried · +45%', multiplier: 1.45 },
]

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function TransitionDemo() {
  const [variant, setVariant] = useState<Variant>('fade')
  const [pace, setPace] = useState<Pace>('gentle')
  const [view, setView] = useState<View>('index')
  const [incoming, setIncoming] = useState<View | null>(null)
  const [moving, setMoving] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const baseRef = useRef<HTMLDivElement>(null)
  const incomingRef = useRef<HTMLDivElement>(null)
  const cardRectRef = useRef<DOMRect | null>(null)
  const movingRef = useRef(false)
  const duration = (milliseconds: number) => Math.round(milliseconds * paces.find(item => item.id === pace)!.multiplier)

  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Transitions Demo — Testes'
    return () => { document.title = previousTitle }
  }, [])

  function cardRect() {
    const card = baseRef.current?.querySelector('.research-folder-card--visual')
    if (card) return card.getBoundingClientRect()
    if (cardRectRef.current) return cardRectRef.current
    const stage = stageRef.current!.getBoundingClientRect()
    return new DOMRect(stage.left, stage.top + 80, Math.min(stage.width, 400), 265)
  }

  async function navigate(target: View) {
    if (movingRef.current || target === view || !baseRef.current) return
    movingRef.current = true
    setMoving(true)
    if (prefersReducedMotion()) {
      flushSync(() => setView(target))
      movingRef.current = false
      setMoving(false)
      return
    }

    try {
      const current = baseRef.current
      const opening = target === 'folder'
      if (opening) cardRectRef.current = cardRect()

      if (variant === 'fade') {
        const exit = current.animate(
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: duration(100), easing: 'ease-in', fill: 'forwards' },
        )
        await exit.finished
        flushSync(() => setView(target))
        exit.cancel()
        const next = baseRef.current!
        const title = next.querySelector<HTMLElement>('.research-home-title h1')
        const deleteButton = target === 'folder' ? next.querySelector<HTMLElement>('.research-folder-launch-delete') : null
        const launchButton = target === 'folder' ? next.querySelector<HTMLElement>('.research-folder-launch-primary') : null
        const enter = [title, deleteButton, launchButton].filter((element): element is HTMLElement => Boolean(element)).map(element => element.animate(
          [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: duration(225), easing: 'cubic-bezier(.2,.7,.2,1)' },
        ))
        await Promise.all(enter.map(animation => animation.finished))
      } else {
        flushSync(() => setIncoming(target))
        const next = incomingRef.current!
        if (variant === 'card') {
          const source = opening ? cardRect() : current.querySelector('.research-folder-heading h1')?.getBoundingClientRect() ?? current.getBoundingClientRect()
          const destination = opening ? next.querySelector('.research-folder-heading h1')?.getBoundingClientRect() ?? next.getBoundingClientRect() : cardRectRef.current ?? cardRect()
          const bridge = document.createElement('div')
          bridge.className = 'research-transition-bridge'
          bridge.textContent = folder.name
          document.body.appendChild(bridge)
          let leave: Animation | undefined
          const from = { left: `${source.left}px`, top: `${source.top}px`, width: `${source.width}px`, height: `${source.height}px`, opacity: 1, borderRadius: opening ? '24px' : '12px' }
          const to = { left: `${destination.left}px`, top: `${destination.top}px`, width: `${destination.width}px`, height: `${Math.max(destination.height, 70)}px`, opacity: 0, borderRadius: opening ? '12px' : '24px' }
          try {
            const bridgeMotion = bridge.animate([from, { ...to, opacity: .78, offset: .66 }, to], { duration: duration(430), easing: 'cubic-bezier(.22,.8,.22,1)', fill: 'forwards' })
            leave = current.animate([{ opacity: 1 }, { opacity: 0 }], { duration: duration(170), easing: 'ease-in', fill: 'forwards' })
            const arrive = next.animate([{ opacity: 0 }, { opacity: 0, offset: .38 }, { opacity: 1 }], { duration: duration(430), easing: 'ease-out', fill: 'forwards' })
            await Promise.all([bridgeMotion.finished, leave.finished, arrive.finished])
          } finally {
            bridge.remove()
          }
          flushSync(() => { setView(target); setIncoming(null) })
          leave?.cancel()
        } else {
          const anchor = opening ? current.querySelector('.research-folder-card--visual') : current.querySelector('.research-back')
          const anchorRect = anchor?.getBoundingClientRect() ?? current.getBoundingClientRect()
          const area = next.getBoundingClientRect()
          const x = anchorRect.left + anchorRect.width / 2 - area.left
          const y = anchorRect.top + anchorRect.height / 2 - area.top
          const radius = Math.max(Math.hypot(x, y), Math.hypot(area.width - x, y), Math.hypot(x, area.height - y), Math.hypot(area.width - x, area.height - y)) + 20
          const motion = next.animate(
            [{ clipPath: `circle(20px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }],
            { duration: duration(420), easing: 'cubic-bezier(.25,.8,.2,1)', fill: 'forwards' },
          )
          await motion.finished
          flushSync(() => { setView(target); setIncoming(null) })
        }
      }
    } finally {
      movingRef.current = false
      setMoving(false)
    }
  }

  function pageContent(forView: View) {
    return <ResearchHome onChangeHypothesisResult={async () => false}
      folders={[folder]}
      sessions={sessions}
      folder={forView === 'folder' ? folder : undefined}
      busy={false}
      connected={false}
      moderatorKey=""
      onOpenFolder={id => void navigate(id ? 'folder' : 'index')}
      onOpenSession={() => {}}
      onCreateFolder={async () => false}
      onUpdateFolder={async () => false}
      onDeleteFolder={async () => false}
      onDeleteSession={async () => false}
      onDeleteScreenshot={async () => false}
      onCreateSession={() => {}}
      onDownload={() => {}}
    />
  }

  return <div className="research-layout research-transition-demo">
    <header className="research-topbar research-topbar--profile">
      <div className="research-topbar-account"><div className="research-topbar-user"><CircleUserRound size={22} aria-hidden="true" /><strong>Eliza</strong></div><Link to="/moderator" className="research-transition-close"><X size={18} aria-hidden="true" />Close Demo</Link></div>
    </header>
    <div className="research-transition-variants" role="group" aria-label="Animation Options">
      {variants.map(item => <button key={item.id} type="button" className={variant === item.id ? 'is-selected' : ''} aria-pressed={variant === item.id} disabled={moving} onClick={() => setVariant(item.id)}><strong>{item.title}</strong><span>{item.description}</span></button>)}
    </div>
    <div className="research-transition-paces" role="group" aria-label="Transition speed">
      <span>Speed</span>
      {paces.map(item => <button key={item.id} type="button" className={pace === item.id ? 'is-selected' : ''} aria-pressed={pace === item.id} disabled={moving} onClick={() => setPace(item.id)}>{item.label}</button>)}
    </div>
    <div className="research-workspace">
      <aside className="research-sidebar"></aside>
      <main className="research">
        <div className="research-transition-stage" ref={stageRef} aria-busy={moving}>
          <div className={`research-transition-page research-transition-page--${view}`} ref={baseRef}>{pageContent(view)}</div>
          {incoming && <div className={`research-transition-page research-transition-page--${incoming} research-transition-page--incoming`} ref={incomingRef}>{pageContent(incoming)}</div>}
        </div>
      </main>
    </div>
  </div>
}
