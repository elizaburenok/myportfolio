import { useId, useState } from 'react'

export interface CaseImage {
  image: string
  alt: string
  label: string
  caption?: string
}

export function CaseImageSwitcher({ title, images, aspectRatio }: { title: string; images: CaseImage[]; aspectRatio?: number }) {
  const [selected, setSelected] = useState(0)
  const imageId = useId()
  const current = images[selected]

  return <div className="case-image-switcher">
    <figure className="case-image-figure">
      <div className="case-image-stage" id={imageId} style={aspectRatio ? { aspectRatio } : undefined}>
        <img src={current.image} alt={current.alt} loading="lazy" decoding="async" />
      </div>
      {current.caption && <figcaption className="case-image-caption">{current.caption}</figcaption>}
    </figure>
    <nav className="story-gallery-controls" aria-label={`${title} images`}>
      {images.map((image, index) => <button key={image.label} type="button"
        className={`story-gallery-page${selected === index ? ' is-current' : ''}`}
        aria-label={`Image ${index + 1} of ${images.length}: ${image.label}`}
        aria-current={selected === index ? 'page' : undefined} aria-controls={imageId}
        onClick={() => setSelected(index)}>{index + 1}</button>)}
    </nav>
  </div>
}
