import { flushSync } from 'react-dom'

type TransitionOptions = {
  busy: { current: boolean }
  source: () => HTMLElement[]
  destination: () => HTMLElement | null
  update: () => void
  enterSelectors: string[]
  focusSelector?: string
}

export async function transitionResearchView({ busy, source, destination, update, enterSelectors, focusSelector }: TransitionOptions) {
  if (busy.current) return
  const outgoing = source()
  if (!outgoing.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    update()
    return
  }

  busy.current = true
  outgoing.forEach(element => {
    element.style.pointerEvents = 'none'
    element.setAttribute('aria-busy', 'true')
  })
  const exits = outgoing.map(element => element.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: 115, easing: 'ease-in', fill: 'forwards' },
  ))
  let updated = false
  try {
    await Promise.all(exits.map(animation => animation.finished))
    flushSync(update)
    updated = true
    exits.forEach(animation => animation.cancel())
    const next = destination()
    if (!next) return
    const enters = enterSelectors.flatMap(selector => {
      const element = next.querySelector<HTMLElement>(selector)
      return element ? [element.animate(
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 259, easing: 'cubic-bezier(.2,.7,.2,1)' },
      )] : []
    })
    await Promise.all(enters.map(animation => animation.finished))
    if (focusSelector) next.querySelector<HTMLElement>(focusSelector)?.focus({ preventScroll: true })
  } catch {
    if (!updated) update()
  } finally {
    exits.forEach(animation => animation.cancel())
    outgoing.forEach(element => {
      element.style.pointerEvents = ''
      element.removeAttribute('aria-busy')
    })
    busy.current = false
  }
}
