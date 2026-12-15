import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AccountingPresentation } from './content/AccountingPresentation'
import { App } from './App'
import { LinkHoverDemo } from './design-system/LinkHoverDemo'
import { ProjectPage } from './design-system/ProjectPage'
import { showcaseProjects } from './content/showcase'
import './design-system/tokens.css'
import './page.css'
import './cream.css'

const cream = new URLSearchParams(window.location.search).get('style') === 'cream'
if (cream) document.documentElement.dataset.portfolioStyle = 'cream'
const accountingPresentation = new URLSearchParams(window.location.search).get('case') === 'accounting'
  && new URLSearchParams(window.location.search).get('view') === 'presentation'
const project = showcaseProjects.find(project => project.id === new URLSearchParams(window.location.search).get('case'))
const linkDemo = new URLSearchParams(window.location.search).has('link-demo')
createRoot(document.getElementById('root')!).render(<StrictMode>{accountingPresentation ? <AccountingPresentation prototypeUrl={project?.prototypeUrl} /> : project ? <ProjectPage project={project} cream={cream} /> : linkDemo ? <LinkHoverDemo cream={cream} /> : <App cream={cream} />}</StrictMode>)
