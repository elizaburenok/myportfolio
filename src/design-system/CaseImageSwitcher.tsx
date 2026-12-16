import { useId, useState } from 'react'

export interface CaseImage {
  image: string
  alt: string
  label: string
}

export function CaseImageSwitcher({ title, images }: { title: string; images: CaseImage[] }) {
  const [selected, setSelected] = useState(0)
  const imageId = useId()
  const current = images[selected]

  return <div className="case-image-switcher">
    <figure className="case-image-stage" id={imageId}>
      <img src={current.image} alt={current.alt} loading="lazy" decoding="async" />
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
