import { lazy, startTransition, StrictMode, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { LinkHoverDemo } from './design-system/LinkHoverDemo'
import { ProjectPage } from './design-system/ProjectPage'
import { FocusGallery } from './FocusGallery'
import { showcaseProjects } from './content/showcase'
import { inject } from '@vercel/analytics'
import { initializeAnalytics } from './analytics/initializeAnalytics'
import { AnalyticsNotice } from './analytics/AnalyticsNotice'
import { PortfolioLogo } from './design-system/PortfolioLogo'
import './design-system/tokens.css'
import './page.css'
import './cream.css'

const loadApp = () => import('./App').then(module => ({ default: module.App }))
const App = lazy(loadApp)
const AccountingPresentation = lazy(() => import('./content/AccountingPresentation').then(module => ({ default: module.AccountingPresentation })))
const ConstructionDemo = lazy(() => import('./design-system/ConstructionDemo'))

const initialUrl = new URL(window.location.href)
const portfolioTitle = document.title
const cream = initialUrl.searchParams.get('style') === 'cream'
if (cream) document.documentElement.dataset.portfolioStyle = 'cream'
const analyticsMessage = initializeAnalytics({ production: import.meta.env.PROD, browser: window, inject })

function legacyLayout(params: URLSearchParams) {
  const layout = params.get('layout')
  if (layout === 'canvas' || layout === 'full-height' || layout === 'strip') return layout
}

function usesLegacyGallery(params: URLSearchParams) {
  return params.get('style') === 'cream' || Boolean(legacyLayout(params))
    || ['card-demo', 'card-materials', 'edge-demo', 'background-demo', 'particle-demo', 'link-effect', 'gallery-loading']
      .some(demo => params.has(demo))
}

function PortfolioRoute() {
  const [url, setUrl] = useState(initialUrl)
  const pendingClose = useRef<{ animations: Animation[] } | null>(null)
  const caseId = url.searchParams.get('case')
  const project = showcaseProjects.find(project => project.id === caseId)
  const accountingPresentation = caseId === 'accounting' && url.searchParams.get('view') === 'presentation'
  const homeParams = new URLSearchParams()
  const layout = legacyLayout(url.searchParams)
  if (cream) homeParams.set('style', 'cream')
  if (layout) homeParams.set('layout', layout)
  const homeHref = homeParams.size
    ? `?${homeParams}${layout ? '#projects' : ''}`
    : `./${project ? '#' + project.id : ''}`
  const cancelClose = useCallback(() => {
    pendingClose.current?.animations.forEach(animation => animation.cancel())
    pendingClose.current = null
  }, [])

  useEffect(() => {
    const handlePopState = () => {
      cancelClose()
      const currentUrl = new URL(window.location.href)
      startTransition(() => setUrl(currentUrl))
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [cancelClose])

  useLayoutEffect(() => {
    cancelClose()
    if (url === initialUrl || project) return
    window.scrollTo({ top: 0, behavior: 'instant' })
    document.title = portfolioTitle
  }, [url, project, cancelClose])

  const closeCase = async (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    const destination = new URL(event.currentTarget.href)
    if (pendingClose.current || destination.href === window.location.href) return
    const content = document.getElementById('case-content')
    if (content && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const closing: { animations: Animation[] } = { animations: [] }
      pendingClose.current = closing
      try {
        // Keep the case fully visible until the gallery is ready to replace it.
        if (usesLegacyGallery(destination.searchParams)) await loadApp()
        if (pendingClose.current !== closing) return
        const originY = window.innerHeight / 2 - content.getBoundingClientRect().top
        const transformOrigin = `center ${originY}px`
        for (const element of document.querySelectorAll('[data-case-fade]')) {
          const { opacity, scale } = getComputedStyle(element)
          const frames = element === content
            ? [{ opacity, scale, transformOrigin }, { opacity: 0, scale: '.985', transformOrigin }]
            : [{ opacity }, { opacity: 0 }]
          closing.animations.push(element.animate(frames, {
            duration: 260, easing: 'cubic-bezier(.4, 0, .6, 1)', fill: 'forwards',
          }))
        }
        await Promise.all(closing.animations.map(animation => animation.finished))
      } catch {
        if (pendingClose.current === closing) cancelClose()
        return
      }
      if (pendingClose.current !== closing) return
    }
    history.pushState(null, '', destination)
    // Keep the case visible until the lazy gallery can render.
    startTransition(() => setUrl(destination))
  }

  if (accountingPresentation) return <AccountingPresentation prototypeUrl={project?.prototypeUrl} homeHref={homeHref} onClose={closeCase} />
  if (project) return <ProjectPage key={project.id} project={project} homeHref={homeHref} onClose={closeCase} />
  if (url.searchParams.has('construction-demo')) return <ConstructionDemo />
  if (url.searchParams.has('link-demo')) return <LinkHoverDemo cream={cream} />
  const returningFromCase = initialUrl.searchParams.has('case')
  if (usesLegacyGallery(url.searchParams)) return <App cream={cream} returningFromCase={returningFromCase} />
  return <FocusGallery returningFromCase={returningFromCase} />
}

createRoot(document.getElementById('root')!).render(<StrictMode>
  {analyticsMessage && <AnalyticsNotice message={analyticsMessage} />}
  <Suspense fallback={<PortfolioLogo className="portfolio-logo-fixed" />}><PortfolioRoute /></Suspense>
</StrictMode>)
