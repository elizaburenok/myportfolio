import { useEffect, useState } from 'react'
import { categories } from '../content/showcase'

const HOLD = 3000
const TRANSITION = 300

export function CategoryCycle({ paused, reduced }: { paused: boolean; reduced: boolean }) {
  const [index, setIndex] = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const [interacting, setInteracting] = useState(false)
  const shouldPause = paused || reduced || interacting
  const category = categories[index]
  const next = categories[(index + 1) % categories.length]

  useEffect(() => {
    if (shouldPause) return
    const timeout = window.setTimeout(() => setTransitioning(true), HOLD)
    return () => window.clearTimeout(timeout)
  }, [index, shouldPause])

  useEffect(() => {
    if (!transitioning) return
    if (shouldPause) {
      setTransitioning(false)
      return
    }
    const timeout = window.setTimeout(() => {
      setIndex(current => (current + 1) % categories.length)
      setTransitioning(false)
    }, TRANSITION)
    return () => window.clearTimeout(timeout)
  }, [transitioning, shouldPause])

  return <p className="intro-experience">
    <span>I’ve built</span>
    <span className={`category-cycle${transitioning ? ' is-transitioning' : ''}`}
      onMouseEnter={() => setInteracting(true)} onMouseLeave={() => setInteracting(false)}
      onFocus={() => setInteracting(true)} onBlur={() => setInteracting(false)}>
      <span className="category-content is-current">
        <img src={category.icon} alt="" width="21" height="21" />
        <a className="category-link" href={category.href} target="_blank" rel="noopener noreferrer">{category.company}</a>
      </span>
      <span className="category-content is-next" aria-hidden="true">
        <img src={next.icon} alt="" width="21" height="21" />
        <span>{next.company}</span>
      </span>
    </span>
  </p>
}
