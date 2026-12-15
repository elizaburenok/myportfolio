import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, CircleUserRound, ListFilter, Plus, SlidersHorizontal, X } from 'lucide-react'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './FilterDemo.css'
import FolderViewsHeading from './FolderViewsHeading'

type Variant = 'quickSaved' | 'quick' | 'facets' | 'views'
type Project = { id: number; name: string; sessions: number; daysAgo: number; status: 'active' | 'completed'; preview: string }
type SessionRange = 'any' | 'none' | 'oneToThree' | 'fourPlus'
type DateRange = 'any' | 'recent' | 'older'
type SavedView = 'all' | 'recent' | 'empty' | 'large'

const projects: Project[] = [
  { id: 1, name: 'Outsourced Online Accounting', sessions: 8, daysAgo: 1, status: 'active', preview: 'Accounting' },
  { id: 2, name: 'Mobile Payments', sessions: 3, daysAgo: 4, status: 'active', preview: 'Payments' },
  { id: 3, name: 'Business Onboarding', sessions: 0, daysAgo: 7, status: 'active', preview: 'Welcome' },
  { id: 4, name: 'Tax Calendar', sessions: 12, daysAgo: 19, status: 'completed', preview: 'Calendar' },
  { id: 5, name: 'Team Access', sessions: 2, daysAgo: 42, status: 'completed', preview: 'Access' },
  { id: 6, name: 'Task Creation', sessions: 0, daysAgo: 76, status: 'completed', preview: 'Tasks' },
]

const variants: { id: Variant; title: string; description: string }[] = [
  { id: 'quickSaved', title: '1 · Quick + Saved', description: 'Status and ready-made lists' },
  { id: 'quick', title: '2 · Quick filters', description: 'Status and sorting' },
  { id: 'facets', title: '3 · Detailed filters', description: 'Sessions and last activity' },
  { id: 'views', title: '4 · Saved views', description: 'One-click project lists' },
]

const savedViews: { id: SavedView; label: string }[] = [
  { id: 'all', label: 'All projects' },
  { id: 'recent', label: 'Recently active' },
  { id: 'empty', label: 'No sessions' },
  { id: 'large', label: '4+ sessions' },
]

function ProjectCard({ project }: { project: Project }) {
  const date = new Date(Date.now() - project.daysAgo * 86400000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
  return <article className="research-filter-project-card">
    <div className={`research-filter-project-preview research-filter-project-preview--${project.id}`}><span>{project.preview}</span></div>
    <div className="research-filter-project-copy">
      <h2>{project.name}</h2>
      <p>{project.sessions} {project.sessions === 1 ? 'session' : 'sessions'}</p>
      <p>{date}</p>
    </div>
  </article>
}

export default function FilterDemo() {
  const [variant, setVariant] = useState<Variant>('quickSaved')
  const [status, setStatus] = useState<'all' | 'active' | 'completed'>('all')
  const [sort, setSort] = useState<'recent' | 'name'>('recent')
  const [sessionRange, setSessionRange] = useState<SessionRange>('any')
  const [dateRange, setDateRange] = useState<DateRange>('any')
  const [savedView, setSavedView] = useState<SavedView>('all')

  useEffect(() => {
    const previous = document.title
    document.title = 'Project Filters Demo — Testes'
    return () => { document.title = previous }
  }, [])

  const filtered = projects.filter(project => {
    if (variant === 'quickSaved') {
      if (status !== 'all' && project.status !== status) return false
      if (savedView === 'recent') return project.daysAgo <= 14
      if (savedView === 'empty') return project.sessions === 0
      if (savedView === 'large') return project.sessions >= 4
      return true
    }
    if (variant === 'quick') return status === 'all' || project.status === status
    if (variant === 'facets') {
      if (status !== 'all' && project.status !== status) return false
      if (sessionRange === 'none' && project.sessions !== 0) return false
      if (sessionRange === 'oneToThree' && (project.sessions < 1 || project.sessions > 3)) return false
      if (sessionRange === 'fourPlus' && project.sessions < 4) return false
      if (dateRange === 'recent' && project.daysAgo > 14) return false
      if (dateRange === 'older' && project.daysAgo <= 14) return false
      return true
    }
    if (savedView === 'recent') return project.daysAgo <= 14
    if (savedView === 'empty') return project.sessions === 0
    if (savedView === 'large') return project.sessions >= 4
    return true
  }).sort((a, b) => sort === 'name' && variant === 'quick' ? a.name.localeCompare(b.name) : a.daysAgo - b.daysAgo)

  const reset = () => { setStatus('all'); setSessionRange('any'); setDateRange('any'); setSavedView('all') }

  return <div className="research-layout research-filter-demo">
    <header className="research-topbar research-topbar--profile"><div className="research-topbar-account"><div className="research-topbar-user"><CircleUserRound size={22} aria-hidden="true" /><strong>Eliza</strong></div><Link className="research-filter-exit" to="/moderator"><X size={17} aria-hidden="true" />Close demo</Link></div></header>
    <div className="research-filter-demo-variants" role="group" aria-label="Filter layout options">{variants.map(item => <button key={item.id} type="button" aria-pressed={variant === item.id} className={variant === item.id ? 'is-selected' : ''} onClick={() => { setVariant(item.id); reset() }}><strong>{item.title}</strong><span>{item.description}</span></button>)}</div>
    <div className="research-workspace">
      <aside className="research-sidebar research-filter-rail"></aside>
      <main className="research research-filter-demo-main">
        <div className="research-filter-demo-inner">
        <div className="research-filter-panel" aria-label="Project filters">
          {variant === 'quickSaved' && <>
            <div className="research-filter-panel-heading"><ListFilter size={19} aria-hidden="true" /><h2>Find a project</h2></div>
            <div className="research-filter-group"><p className="research-filter-label">Quick filters</p><div className="research-filter-options">{(['all', 'active', 'completed'] as const).map(value => <button key={value} type="button" aria-pressed={status === value} className="research-filter-option" onClick={() => setStatus(value)}><span>{value === 'all' ? 'All projects' : value === 'active' ? 'Active' : 'Completed'}</span>{status === value && <Check size={16} aria-hidden="true" />}</button>)}</div></div>
            <div className="research-filter-group"><p className="research-filter-label">Saved views</p><nav className="research-filter-options" aria-label="Saved views">{savedViews.filter(item => item.id !== 'all').map(item => <button key={item.id} type="button" aria-pressed={savedView === item.id} className={`research-filter-view${savedView === item.id ? ' is-selected' : ''}`} onClick={() => setSavedView(savedView === item.id ? 'all' : item.id)}>{item.label}</button>)}</nav></div>
          </>}
          {variant === 'quick' && <>
            <div className="research-filter-panel-heading"><ListFilter size={19} aria-hidden="true" /><h2>Find a project</h2></div>
            <div className="research-filter-group"><p className="research-filter-label">Status</p><div className="research-filter-options">{(['all', 'active', 'completed'] as const).map(value => <button key={value} type="button" aria-pressed={status === value} className="research-filter-option" onClick={() => setStatus(value)}><span>{value === 'all' ? 'All projects' : value === 'active' ? 'Active' : 'Completed'}</span>{status === value && <Check size={16} aria-hidden="true" />}</button>)}</div></div>
            <label className="research-filter-select-label">Sort by<select value={sort} onChange={event => setSort(event.target.value as 'recent' | 'name')}><option value="recent">Recent activity</option><option value="name">Name A–Z</option></select></label>
          </>}
          {variant === 'facets' && <>
            <div className="research-filter-panel-heading"><SlidersHorizontal size={19} aria-hidden="true" /><h2>Filters</h2></div>
            <fieldset className="research-filter-fieldset"><legend>Project status</legend>{(['all', 'active', 'completed'] as const).map(value => <label key={value}><input type="radio" name="demo-status" checked={status === value} onChange={() => setStatus(value)} />{value === 'all' ? 'Any status' : value === 'active' ? 'Active' : 'Completed'}</label>)}</fieldset>
            <fieldset className="research-filter-fieldset"><legend>Sessions</legend>{([['any', 'Any number'], ['none', 'No sessions'], ['oneToThree', '1–3 sessions'], ['fourPlus', '4+ sessions']] as [SessionRange, string][]).map(([value, label]) => <label key={value}><input type="radio" name="demo-sessions" checked={sessionRange === value} onChange={() => setSessionRange(value)} />{label}</label>)}</fieldset>
            <fieldset className="research-filter-fieldset"><legend>Last activity</legend>{([['any', 'Any time'], ['recent', 'Last 14 days'], ['older', 'Earlier']] as [DateRange, string][]).map(([value, label]) => <label key={value}><input type="radio" name="demo-date" checked={dateRange === value} onChange={() => setDateRange(value)} />{label}</label>)}</fieldset>
            <button className="research-filter-clear" type="button" onClick={reset}>Reset filters</button>
          </>}
          {variant === 'views' && <>
            <FolderViewsHeading addControl={<Link to="/moderator?new-project=1" className="research-views-add" aria-label="Create new project" title="Create new project"><Plus size={16} aria-hidden="true" /></Link>} />
            <nav className="research-filter-options" aria-label="Project views">{savedViews.map(item => <button key={item.id} type="button" aria-current={savedView === item.id ? 'page' : undefined} className={`research-filter-view${savedView === item.id ? ' is-selected' : ''}`} onClick={() => setSavedView(item.id)}>{item.label}</button>)}</nav>
          </>}
        </div>
        <div className="research-filter-demo-heading"><h1>Prototypes and Sessions</h1></div>
        {filtered.length ? <div className="research-filter-project-grid">{filtered.map(project => <ProjectCard key={project.id} project={project} />)}</div> : <div className="research-filter-empty"><h2>No projects found</h2><p>Try another combination or reset the filters.</p><button type="button" onClick={reset}>Show all projects</button></div>}
        </div>
      </main>
    </div>
  </div>
}
