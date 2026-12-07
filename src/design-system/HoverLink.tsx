import type { AnchorHTMLAttributes, CSSProperties } from 'react'
import './link-hover.css'

export const linkEffects = [
  { key: 'underline', name: 'Quiet underline', detail: 'A fine line draws in from the left and leaves to the right.', feel: 'Quiet · 240 ms', recommendation: 'Best for company links in your introduction.' },
  { key: 'roll', name: 'Text roll', detail: 'The label slides up as a fresh copy arrives from below.', feel: 'Expressive · 340 ms', recommendation: 'A little personality for LinkedIn and Telegram.' },
  { key: 'arrow', name: 'Arrow reveal', detail: 'The label shifts gently left, making room for an outgoing arrow.', feel: 'Directional · 260 ms', recommendation: 'Makes external destinations feel more discoverable.' },
  { key: 'lift', name: 'Soft lift', detail: 'A soft highlight appears as the link rises, then settles on press.', feel: 'Tactile · 300 ms', recommendation: 'My pick for your floating contact bar.' },
  { key: 'spark', name: 'Stardust', detail: 'A little constellation bursts outward and fades around the link.', feel: 'Playful · 700 ms', recommendation: 'A tiny moment of delight, like a hidden detail.' },
  { key: 'wave', name: 'Letter wave', detail: 'The letters ripple one after another, then settle back in place.', feel: 'Expressive · 650 ms', recommendation: 'Adds character while keeping the words readable.' },
  { key: 'beam', name: 'Light trace', detail: 'A narrow beam sweeps across a glass capsule and fades.', feel: 'Luminous · 1100 ms', recommendation: 'Picks up the light and material of your floating bar.' },
  { key: 'orbit', name: 'Satellite', detail: 'A small point of light circles the link and fades away.', feel: 'Curious · 850 ms', recommendation: 'A nod to the dimensional feel of your project gallery.' },
  { key: 'spark-soft', name: 'Stardust / halo', detail: 'A soft cloud of tiny points spreads evenly from the center of the text.', feel: 'Soft · 950 ms', recommendation: 'Subtle, with a gentle violet glow.' },
  { key: 'spark-wide', name: 'Stardust / scatter', detail: 'A wider burst sends a mix of stars and small points in every direction.', feel: 'Bright · 1000 ms', recommendation: 'More visible, with a little more sparkle.' },
  { key: 'spark-trail', name: 'Stardust / drift', detail: 'Two waves of dust emerge from the text and drift gently upward.', feel: 'Airy · 1300 ms', recommendation: 'Slowest and most atmospheric of the three.' },
  { key: 'ripple', name: 'Ripple', detail: 'Two delicate rings expand from the center, like a drop in water.', feel: 'Fluid · 1000 ms', recommendation: 'A graphic gesture with no particles.' },
  { key: 'prism', name: 'Prism', detail: 'A cool spectrum of light moves through the letters and fades.', feel: 'Iridescent · 1100 ms', recommendation: 'A small color shift that lives inside the text.' },
  { key: 'echo', name: 'Echo', detail: 'A translucent afterimage expands from the word and disappears.', feel: 'Ethereal · 900 ms', recommendation: 'A typographic gesture with a little depth.' },
  { key: 'echo-silver', name: 'Silver / bloom', detail: 'A pale afterimage expands softly from the center and melts away.', feel: 'Pearl · 850 ms', recommendation: 'The original idea, in a quieter silver tone.' },
  { key: 'echo-lilac', name: 'Lilac / pulse', detail: 'Two violet echoes grow out from the word in succession.', feel: 'Lilac · 1100 ms', recommendation: 'A layered pulse with a gentle rhythm.' },
  { key: 'echo-blue', name: 'Blue / trail', detail: 'Cool blue copies slip upwards one after another, like a trace of movement.', feel: 'Ice blue · 1000 ms', recommendation: 'More directional, with a clear sense of movement.' },
  { key: 'echo-rose', name: 'Rose / split', detail: 'Two rose-colored copies separate above and below the text.', feel: 'Rose · 900 ms', recommendation: 'A symmetrical, expressive take on the echo.' },
  { key: 'echo-mint', name: 'Mint / outline', detail: 'A delicate mint outline expands away from the original letters.', feel: 'Mint · 1100 ms', recommendation: 'Airy and graphic, with less blur.' },
  { key: 'echo-amber', name: 'Amber / shimmer', detail: 'A warm afterimage spreads gently sideways, leaving a soft glow.', feel: 'Amber · 950 ms', recommendation: 'A warmer, more atmospheric treatment.' },
  { key: 'echo-porcelain', name: 'Porcelain', detail: 'A soft near-white echo opens gently around the text.', feel: 'Neutral · #E2E8F8', recommendation: 'Matches the portfolio’s light text and glass.' },
  { key: 'echo-mist', name: 'Blue mist', detail: 'The same soft expansion in a muted blue-grey.', feel: 'Muted · #B1BEE1', recommendation: 'Pulled from the portfolio’s text palette.' },
  { key: 'echo-periwinkle', name: 'Periwinkle', detail: 'A cool, understated echo with a hint of color.', feel: 'Cool · #789AF7', recommendation: 'Uses the existing periwinkle accent.' },
  { key: 'echo-slate', name: 'Slate blue', detail: 'A subdued blue echo that blends into the dark background.', feel: 'Deep · #8193BD', recommendation: 'A quieter blue with a softer contrast.' },
  { key: 'echo-dusk', name: 'Dusk violet', detail: 'A muted violet echo with the same gentle movement.', feel: 'Violet · #A6A1C9', recommendation: 'A restrained nod to the Tochka icon.' },
  { key: 'echo-drift-soft', name: 'Periwinkle / drift', detail: 'A blue afterimage floats a few pixels upward and fades.', feel: 'Cool · #789AF7', recommendation: 'A second motion to compare against the expansion.' },
] as const
export const newLinkEffects = linkEffects.slice(20)
export type LinkEffect = typeof linkEffects[number]['key']

export function getLinkEffect(): LinkEffect | undefined {
  const key = new URLSearchParams(window.location.search).get('link-effect')
  return linkEffects.find(effect => effect.key === key)?.key
}

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { label: string; effect?: LinkEffect; icon?: string }
export function HoverLink({ label, effect, icon, className = '', ...props }: Props) {
  if (!effect) return <a className={className} {...props}>{icon && <img src={icon} alt="" width="26" height="26" />}<span>{label}</span></a>
  return <a className={`${className} motion-link`} data-link-effect={effect} {...props}>
    {icon && <img src={icon} alt="" width="26" height="26" />}
    <span className="motion-label">
      {effect === 'wave' ? <span className="motion-original" aria-label={label}>{Array.from(label).map((letter, index) => <span className="motion-letter" aria-hidden="true" key={index} style={{ '--letter-index': index } as CSSProperties}>{letter === ' ' ? '\u00a0' : letter}</span>)}</span> : <span className="motion-original">{label}</span>}
      {effect === 'roll' && <span className="motion-copy" aria-hidden="true">{label}</span>}
      {(effect === 'echo' || effect.startsWith('echo-')) && <span className="motion-echo" aria-hidden="true">{label}</span>}
      {(effect === 'echo-lilac' || effect === 'echo-blue' || effect === 'echo-rose') && <span className="motion-echo motion-echo-second" aria-hidden="true">{label}</span>}
      {(effect === 'spark-soft' || effect === 'spark-wide' || effect === 'spark-trail') && <span className="center-sparks" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => <i key={index} />)}</span>}
      {effect === 'ripple' && <span className="motion-ripples" aria-hidden="true"><i /><i /></span>}
    </span>
    {effect === 'arrow' && <span className="motion-arrow" aria-hidden="true">↗</span>}
    {effect === 'spark' && <span className="motion-sparks" aria-hidden="true"><i>✦</i><i>✧</i><i>·</i><i>✦</i><i>·</i></span>}
    {effect === 'orbit' && <span className="motion-orbit" aria-hidden="true"><i /></span>}
  </a>
}

export function LinkEffectPreview({ cream }: { cream: boolean }) {
  const effect = getLinkEffect()
  return <aside className="link-preview-controls" aria-label="Link effect preview">
    <a href={`?link-demo${cream ? '&style=cream' : ''}`}>← All ideas</a>
    <span>Try on any company or contact link</span>
    <select aria-label="Link hover effect" value={effect} onChange={event => {
      const url = new URL(window.location.href)
      url.searchParams.set('link-effect', event.target.value)
      window.location.assign(url)
    }}>{linkEffects.slice(4).map(item => <option key={item.key} value={item.key}>{item.name}</option>)}</select>
  </aside>
}
