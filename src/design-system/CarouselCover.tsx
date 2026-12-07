import { useState } from 'react'
import type { Project } from '../content/showcase'
import { coverFit } from './coverFit'

// The CSS carousel and the WebGL fallback both use 264:240 faces.
export function CarouselCover({ project }: { project: Project }) {
  const [aspect, setAspect] = useState(1)
  const crop = coverFit(aspect, 264 / 240, project.coverRegion)
  const x = crop.width < 1 ? crop.left / (1 - crop.width) : 0.5
  const y = crop.height < 1 ? crop.top / (1 - crop.height) : 0.5
  return <img src={project.texture ?? project.image} alt="" draggable={false} decoding="async"
    onLoad={({ currentTarget }) => setAspect(currentTarget.naturalWidth / currentTarget.naturalHeight)}
    style={{
      objectFit: 'cover',
      objectPosition: `${100 * x}% ${100 * y}%`,
    }} />
}
