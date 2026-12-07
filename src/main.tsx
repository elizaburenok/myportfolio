import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { LinkHoverDemo } from './design-system/LinkHoverDemo'
import './design-system/tokens.css'
import './page.css'
import './cream.css'

const cream = new URLSearchParams(window.location.search).get('style') === 'cream'
if (cream) document.documentElement.dataset.portfolioStyle = 'cream'
const linkDemo = new URLSearchParams(window.location.search).has('link-demo')
createRoot(document.getElementById('root')!).render(<StrictMode>{linkDemo ? <LinkHoverDemo cream={cream} /> : <App cream={cream} />}</StrictMode>)
