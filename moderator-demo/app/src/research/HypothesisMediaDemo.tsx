import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleUserRound, ImagePlus, Trash2, X } from 'lucide-react'
import { LabeledTextarea } from './ResearchFields'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './HypothesisMediaDemo.css'

type Variant = 1 | 2 | 3 | 4
type ImageItem = { id: string; name: string; url?: string }
const exampleImage: ImageItem = { id: 'example', name: 'checkout-screen.png' }

function ImageTile({ image, remove }: { image: ImageItem; remove: () => void }) {
  return <div className="hypothesis-demo-image">
    {image.url ? <img src={image.url} alt={image.name} /> : <div className="hypothesis-demo-image-mock" aria-label="Example checkout screenshot"><div className="hypothesis-demo-mock-bar" /><div className="hypothesis-demo-mock-body"><span /><span /><b>Continue</b></div></div>}
    <button type="button" className="hypothesis-demo-image-delete" aria-label={`Remove ${image.name}`} title="Remove image" onClick={remove}><Trash2 size={15} aria-hidden="true" /></button>
    <span title={image.name}>{image.name}</span>
  </div>
}

function VariantCard({ variant, title, description }: { variant: Variant; title: string; description: string }) {
  const [images, setImages] = useState<ImageItem[]>(variant === 4 ? [] : [exampleImage])
  const [expanded, setExpanded] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [text, setText] = useState(variant === 4 ? '' : 'Participants will find the checkout button without assistance.')
  const inputRef = useRef<HTMLInputElement>(null)
  function add(files: FileList | File[]) {
    const selected = Array.from(files)
    if (!selected.length) return
    if (variant === 4 && !text.trim()) { setError('Write the hypothesis before adding photos.'); return }
    if (selected.some(file => !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) { setError('Choose PNG, JPG or WebP images.'); return }
    if (selected.some(file => !file.size || file.size > 2_000_000)) { setError('Each image must be under 2 MB.'); return }
    if (images.length + selected.length > 5) { setError('Up to 5 images per hypothesis.'); return }
    setError('')
    Promise.all(selected.map(file => new Promise<ImageItem>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve({ id: crypto.randomUUID(), name: file.name, url: String(reader.result) })
      reader.onerror = reject
      reader.readAsDataURL(file)
    }))).then(items => setImages(current => [...current, ...items])).catch(() => setError('Could not read an image.'))
  }
  const browse = () => inputRef.current?.click()
  const dropProps = {
    onDragEnter: (event: React.DragEvent<HTMLElement>) => { event.preventDefault(); setDragging(true) },
    onDragOver: (event: React.DragEvent<HTMLElement>) => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDragging(true) },
    onDragLeave: (event: React.DragEvent<HTMLElement>) => { event.preventDefault(); if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) },
    onDrop: (event: React.DragEvent<HTMLElement>) => { event.preventDefault(); setDragging(false); add(event.dataTransfer.files); if (variant === 2) setExpanded(true) },
  }
  const tiles = <div className="hypothesis-demo-tiles">{images.map(image => <ImageTile key={image.id} image={image} remove={() => setImages(current => current.filter(item => item.id !== image.id))} />)}</div>
  const upload = <div className={`hypothesis-demo-dropzone${dragging ? ' is-dragging' : ''}`} {...dropProps}><ImagePlus size={22} aria-hidden="true" /><span>Drop screenshots here or <button type="button" onClick={browse}>browse files</button></span><small>PNG, JPG or WebP · 2 MB each · up to 5</small></div>
  return <section className="hypothesis-demo-variant" id={variant === 4 ? 'contextual-photo' : undefined} aria-labelledby={`hypothesis-demo-variant-${variant}`}>
    <div className="hypothesis-demo-variant-heading"><span className="hypothesis-demo-number">0{variant}</span><div><h2 id={`hypothesis-demo-variant-${variant}`}>{title}</h2><p>{description}</p></div></div>
    <div className="hypothesis-demo-form-fragment">
      <h3>Hypotheses</h3>
      <input ref={inputRef} className="research-file-input" type="file" multiple accept="image/png,image/jpeg,image/webp" aria-label={`Choose images for variant ${variant}`} onChange={event => { if (event.target.files) add(event.target.files); event.target.value = '' }} />
      <div className={`hypothesis-demo-field hypothesis-demo-field--${variant}${dragging && variant !== 1 ? ' is-dragging' : ''}`} {...(variant !== 1 && (variant !== 4 || text.trim()) ? dropProps : {})}>
        <LabeledTextarea id={`hypothesis-demo-field-${variant}`} label="Hypothesis H1" insetLabel placeholder="Participants will find the checkout button without assistance" value={text} onChange={event => setText(event.target.value)} />
        {variant === 2 && <button type="button" className="hypothesis-demo-field-action" aria-label="Show screenshot attachments" aria-expanded={expanded} onClick={() => setExpanded(value => !value)}><ImagePlus size={18} aria-hidden="true" /><span>{images.length}</span></button>}
        {variant === 4 && (text.trim() || images.length > 0) && <div className="hypothesis-demo-contextual-tools"><button type="button" className="hypothesis-demo-contextual-add" aria-label="Add photo to hypothesis" title="Add photo" onClick={browse}><ImagePlus size={18} aria-hidden="true" /></button>{images.map(image => <div key={image.id} className="hypothesis-demo-contextual-image"><ImageTile image={image} remove={() => setImages(current => current.filter(item => item.id !== image.id))} /></div>)}</div>}
      </div>
      {variant === 1 && <div className="hypothesis-demo-under-field">{upload}{images.length > 0 && tiles}</div>}
      {variant === 2 && expanded && <div className="hypothesis-demo-expanded">{images.length > 0 && tiles}{upload}</div>}
      {variant === 3 && <div className="hypothesis-demo-strip" {...dropProps}>{tiles}<button type="button" className="hypothesis-demo-add-tile" onClick={browse}><ImagePlus size={20} aria-hidden="true" /><span>Add photo</span></button></div>}
      {error && <p className="hypothesis-demo-error" role="alert">{error}</p>}
      <button type="button" className="hypothesis-demo-add-hypothesis">Add Hypothesis</button>
    </div>
  </section>
}

export default function HypothesisMediaDemo() {
  useEffect(() => { const previous = document.title; document.title = 'Hypothesis media — Testes'; return () => { document.title = previous } }, [])
  return <div className="research-layout hypothesis-media-demo">
    <header className="research-topbar research-topbar--profile"><div className="research-topbar-account"><div className="research-topbar-user"><CircleUserRound size={22} aria-hidden="true" /><strong>Eliza</strong></div><Link className="hypothesis-demo-close" to="/moderator"><X size={17} aria-hidden="true" />Close demo</Link></div></header>
    <div className="research-workspace"><aside className="research-sidebar"></aside><main className="research hypothesis-demo-main"><div className="hypothesis-demo-content"><div className="hypothesis-demo-page-heading"><div><p>NEW PROJECT · FORM EXPLORATION</p><h1>Photos attached to hypotheses</h1><span>Compare the attachment patterns. In option 4, start typing to reveal a small photo button inside the field.</span></div><Link to="/moderator" className="hypothesis-demo-back">Back to project</Link></div><div className="hypothesis-demo-grid"><VariantCard variant={1} title="Dropzone below the field" description="The upload area is always visible." /><VariantCard variant={2} title="Button inside the field" description="The attachment area opens on demand." /><VariantCard variant={3} title="Thumbnail strip" description="Images and the add button stay in one row." /><VariantCard variant={4} title="Icon after typing" description="A small photo icon appears inside the field as soon as you enter text." /></div></div></main></div>
  </div>
}
