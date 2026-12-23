import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useReducedMotion } from './useReducedMotion'
import './construction-demo.css'

const variants = [
  {
    material: 'clay',
    title: 'Кирпич за кирпичом',
    description: 'Матовые глиняные кирпичи ложатся по одному, со смещением швов между рядами.',
    rows: [[4, 4, 4, 4], [2, 4, 4, 4], [4, 4, 4]],
  },
  {
    material: 'stone',
    title: 'Ряд за рядом',
    description: 'Светлые каменные блоки сходятся целыми рядами, начиная с основания.',
    rows: [[5, 6, 5], [3, 5, 6], [6, 5]],
  },
  {
    material: 'graphite',
    title: 'Один кирпич',
    description: 'Стена уже стоит. Один тёмный кирпич встаёт на место, оставляя верхний ряд незавершённым.',
    rows: [[4, 4, 4, 4], [2, 4, 4, 4, 2], [4, 4]],
  },
]

function ConstructionSample({ material, title, description, rows }: typeof variants[number]) {
  const stage = useRef<HTMLDivElement>(null)
  const [play, setPlay] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced || play || !stage.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      setPlay(current => Math.max(current, 1))
      observer.disconnect()
    }, { threshold: .55 })
    observer.observe(stage.current)
    return () => observer.disconnect()
  }, [play, reduced])

  return <article className="construction-sample" data-material={material}>
    <div ref={stage} className="construction-stage">
      <div className="construction-scene" key={play} data-playing={play > 0} aria-hidden="true">
        <div className="construction-wall">
          {rows.map((row, courseIndex) => <div className="construction-course" key={courseIndex}
            style={{ '--course-index': courseIndex } as CSSProperties}>
            {row.map((span, brickIndex) => <span className="construction-brick" key={brickIndex}
              style={{ '--brick-span': span, '--brick-index': brickIndex } as CSSProperties} />)}
          </div>)}
        </div>
      </div>
      <p className="construction-status" lang="en">Under construction</p>
    </div>
    <div className="construction-details">
      <h2>{title}</h2>
      <p>{description}</p>
      {!reduced && <button type="button" className="construction-replay" aria-label={`Повторить анимацию «${title}»`}
        onClick={() => setPlay(current => current + 1)}><span aria-hidden="true">↻</span> Повторить</button>}
    </div>
  </article>
}

export default function ConstructionDemo() {
  useEffect(() => {
    const previousTitle = document.title
    document.title = 'Кирпичная кладка · Копилка'
    return () => { document.title = previousTitle }
  }, [])

  return <main className="construction-demo" lang="ru">
    <div className="construction-demo-content">
      <a className="construction-back" href="?case=interface-1">← Кейс «Копилка»</a>
      <h1>Варианты кирпичной кладки</h1>
      <div className="construction-grid">
        {variants.map(variant => <ConstructionSample key={variant.title} {...variant} />)}
      </div>
    </div>
  </main>
}
