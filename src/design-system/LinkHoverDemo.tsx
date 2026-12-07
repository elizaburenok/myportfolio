import { useState } from 'react'
import { categories } from '../content/showcase'
import { HoverLink, newLinkEffects, type LinkEffect } from './HoverLink'

export function LinkHoverDemo({ cream }: { cream: boolean }) {
  const [preview, setPreview] = useState<LinkEffect | null>(null)
  const suffix = cream ? '&style=cream' : ''
  return <main className={`link-lab${cream ? ' portfolio-cream' : ''}`}>
    <header className="link-lab-header">
      <div className="link-lab-top"><a href={cream ? '?style=cream' : '/'}>← Portfolio</a><a href={`?link-demo${cream ? '' : '&style=cream'}`}>{cream ? 'Dark' : 'Cream'} palette ↗</a></div>
      <p className="link-lab-eyebrow">ELIZA BURENOK / MOTION STUDIES</p>
      <h1>A softer echo.</h1>
      <p>Five colors drawn from your portfolio, with a gentler expansion. The last option explores a small upward drift. Hover or focus a link to play; on touch screens, tap Preview.</p>
    </header>
    <section className="link-lab-grid" aria-label="Compare link hover effects">
      {newLinkEffects.map((effect, index) => <article className="link-study" key={effect.key} data-effect={effect.key} data-preview={preview === effect.key ? 'true' : undefined}>
        <div className="link-study-top"><span>0{index + 1}</span><span>{effect.feel}</span></div>
        <h2>{effect.name}</h2><p className="link-study-detail">{effect.detail}</p>
        <div className="link-study-stage">
          <p className="link-study-company">Product designer at <HoverLink className="intro-company" effect={effect.key} label={categories[0].company} icon={categories[0].icon} href={categories[0].href} target="_blank" rel="noopener noreferrer" /></p>
          <nav className="social-links" aria-label={`${effect.name} sample links`}>
            <HoverLink effect={effect.key} label="LinkedIn" href="https://www.linkedin.com/in/eliza-burenok/" target="_blank" rel="noopener noreferrer" />
            <HoverLink effect={effect.key} label="Telegram" href="https://t.me/elizaburenok" target="_blank" rel="noopener noreferrer" />
            <HoverLink effect={effect.key} label="Email me" className="email-button" href="mailto:burenok.eliza@gmail.com" />
          </nav>
        </div>
        <p className="link-study-recommendation">{effect.recommendation}</p>
        <div className="link-study-actions"><button type="button" aria-pressed={preview === effect.key} onClick={() => setPreview(preview === effect.key ? null : effect.key)}>{preview === effect.key ? 'Reset preview' : 'Preview effect'}</button><a href={`?link-effect=${effect.key}${suffix}`}>Try on portfolio ↗</a></div>
      </article>)}
    </section>
    <footer className="link-lab-notes"><p>Hover, focus, or use Preview to see each effect. Use “Try on portfolio” to compare it in context.</p><p>Reduced motion keeps a static highlight. Your main portfolio stays as it is until you choose an effect.</p></footer>
  </main>
}
