import { useEffect, useState } from 'react'

export interface PortfolioCard {
  title: string
  image: string
  angle: number
}

function Cover({ card }: { card: PortfolioCard }) {
  return <span className="stack-cover is-card"
    style={{ transform: `rotate(${card.angle}deg)` }}>
    <img src={card.image} alt="" draggable={false} />
  </span>
}

export function CardStack({ cards }: { cards: readonly PortfolioCard[] }) {
  const [step, setStep] = useState(0)
  const count = cards.length

  useEffect(() => {
    if (count < 2) return
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number
    function schedule() {
      window.clearTimeout(timer)
      if (!motion.matches && !document.hidden) {
        timer = window.setTimeout(() => setStep(value => value + 1), 900)
      }
    }
    schedule()
    motion.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', schedule)
    return () => {
      window.clearTimeout(timer)
      motion.removeEventListener('change', schedule)
      document.removeEventListener('visibilitychange', schedule)
    }
  }, [step, count])

  if (!count) return null
  const indexAt = (position: number) => ((position % count) + count) % count
  const active = indexAt(step)
  if (count === 1) {
    return <div className="card-stack" role="img" aria-label={cards[0].title}><Cover card={cards[0]} /></div>
  }

  const depth = Math.min(count, 4)
  return (
    <div className="card-stack" onKeyDown={event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
      event.preventDefault()
      setStep(value => value + (event.key === 'ArrowLeft' ? -1 : 1))
    }}>
      <button className="stack-deck" type="button" aria-label={`${cards[active].title}. Show next card`}
        onClick={() => setStep(value => value + 1)}>
        {Array.from({ length: depth }, (_, i) => {
          const position = step - depth + 1 + i
          const card = cards[indexAt(position)]
          return <span key={position} className={position === step ? 'stack-layer is-front' : 'stack-layer'}>
            <Cover card={card} />
          </span>
        })}
      </button>
    </div>
  )
}
