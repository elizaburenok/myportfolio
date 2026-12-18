import { lazy, StrictMode, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { LinkHoverDemo } from './design-system/LinkHoverDemo'
import { ProjectPage } from './design-system/ProjectPage'
import { showcaseProjects } from './content/showcase'
import { inject } from '@vercel/analytics'
import { initializeAnalytics } from './analytics/initializeAnalytics'
import { AnalyticsNotice } from './analytics/AnalyticsNotice'
import './design-system/tokens.css'
import './page.css'
import './cream.css'

const App = lazy(() => import('./App').then(module => ({ default: module.App })))
const AccountingPresentation = lazy(() => import('./content/AccountingPresentation').then(module => ({ default: module.AccountingPresentation })))

const cream = new URLSearchParams(window.location.search).get('style') === 'cream'
if (cream) document.documentElement.dataset.portfolioStyle = 'cream'
const accountingPresentation = new URLSearchParams(window.location.search).get('case') === 'accounting'
  && new URLSearchParams(window.location.search).get('view') === 'presentation'
const project = showcaseProjects.find(project => project.id === new URLSearchParams(window.location.search).get('case'))
const linkDemo = new URLSearchParams(window.location.search).has('link-demo')
const analyticsMessage = initializeAnalytics({ production: import.meta.env.PROD, browser: window, inject })
createRoot(document.getElementById('root')!).render(<StrictMode>
  {analyticsMessage && <AnalyticsNotice message={analyticsMessage} />}
  <Suspense fallback={<main className="case-page" role="status">Loading…</main>}>{accountingPresentation ? <AccountingPresentation prototypeUrl={project?.prototypeUrl} /> : project ? <ProjectPage project={project} cream={cream} /> : linkDemo ? <LinkHoverDemo cream={cream} /> : <App cream={cream} />}</Suspense>
</StrictMode>)
