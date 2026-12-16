import { useEffect, useId, useRef, useState } from 'react'

export interface CaseImage {
  image: string
  alt: string
  label: string
  caption?: string
}

export function CaseImageSwitcher({ title, images, aspectRatio }: { title: string; images: CaseImage[]; aspectRatio?: number }) {
  const [selected, setSelected] = useState(0)
  const imageId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef(0)

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const observer = new ResizeObserver(() => {
      track.scrollTo({ left: selectedRef.current * track.clientWidth, behavior: 'instant' })
    })
    observer.observe(track)
    return () => observer.disconnect()
  }, [])

  const goTo = (index: number) => {
    const track = trackRef.current
    if (track) track.scrollTo({ left: Math.max(0, Math.min(images.length - 1, index)) * track.clientWidth })
  }

  return <div className="case-image-switcher">
    <div className="case-image-track" ref={trackRef} id={imageId} role="group"
      aria-label={title} aria-roledescription="carousel" tabIndex={0}
      onScroll={event => {
        const track = event.currentTarget
        if (!track.clientWidth) return
        const index = Math.max(0, Math.min(images.length - 1, Math.round(track.scrollLeft / track.clientWidth)))
        selectedRef.current = index
        setSelected(index)
      }}
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'Home' || event.key === 'End') {
          event.preventDefault()
          goTo(event.key === 'Home' ? 0 : event.key === 'End' ? images.length - 1 : selected + (event.key === 'ArrowRight' ? 1 : -1))
        }
      }}>
      {images.map((image, index) => <figure className="case-image-figure" key={image.label} aria-hidden={selected !== index}>
        <div className="case-image-stage" style={aspectRatio ? { aspectRatio } : undefined}>
          <img src={image.image} alt={image.alt} loading="lazy" decoding="async" draggable={false} />
        </div>
        {image.caption && <figcaption className="case-image-caption">{image.caption}</figcaption>}
      </figure>)}
    </div>
    <nav className="story-gallery-controls" aria-label={`${title} images`}>
      {images.map((image, index) => <button key={image.label} type="button"
        className={`story-gallery-page${selected === index ? ' is-current' : ''}`}
        aria-label={`Image ${index + 1} of ${images.length}: ${image.label}`}
        aria-current={selected === index ? 'page' : undefined} aria-controls={imageId}
        onClick={() => goTo(index)}>{index + 1}</button>)}
    </nav>
  </div>
}
