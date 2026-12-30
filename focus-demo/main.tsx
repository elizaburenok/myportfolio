import { createRoot } from 'react-dom/client'
import { showcaseProjects } from '../src/content/showcase'
import { ProjectPage } from '../src/design-system/ProjectPage'
import { FocusGallery } from '../src/FocusGallery'
import '../src/design-system/tokens.css'
import '../src/page.css'

const caseId = new URLSearchParams(location.search).get('case')
const currentCase = showcaseProjects.find(project => project.id === caseId)

createRoot(document.getElementById('root')!).render(currentCase
  ? <ProjectPage project={currentCase} homeHref={`./#${currentCase.id}`} onClose={event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      location.replace(event.currentTarget.href)
    }} />
  : <FocusGallery />)
