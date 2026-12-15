import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ImagePlus, MoreHorizontal, Trash2 } from 'lucide-react'
import { LabeledTextarea } from './ResearchFields'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './HypothesisControlsDemo.css'

type Variant = 'pair' | 'menu' | 'separate'
const example = 'Participants will find the checkout button without assistance.'
const variants: { id: Variant; number: string; title: string; description: string }[] = [
  { id: 'pair', number: '01', title: 'Two equal icons', description: 'Photo and delete sit together in one place inside the field.' },
  { id: 'menu', number: '02', title: 'Photo and more', description: 'The second icon opens a small menu with Delete hypothesis.' },
  { id: 'separate', number: '03', title: 'Delete below the field', description: 'Only the photo action lives inside the input; deletion is a quiet text action below.' },
]

function MinimalExample({ id, number, title, description }: typeof variants[number]) {
  const [text, setText] = useState(example)
  const [fileName, setFileName] = useState('')
  const [deleted, setDeleted] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const hasText = !!text.trim()
  function removeHypothesis() { setDeleted(true); setMenuOpen(false); setFileName('') }
  return <section className="hypothesis-minimal-option" aria-labelledby={`hypothesis-minimal-title-${id}`}>
    <div className="hypothesis-minimal-heading"><span>{number}</span><div><h2 id={`hypothesis-minimal-title-${id}`}>{title}</h2><p>{description}</p></div></div>
    {deleted ? <div className="hypothesis-minimal-removed"><span>Hypothesis H2 removed in this demo.</span><button type="button" onClick={() => { setDeleted(false); setText(example) }}>Restore</button></div> : <>
      <div className="hypothesis-minimal-field">
        <LabeledTextarea id={`hypothesis-minimal-${id}`} label="Hypothesis H2" insetLabel placeholder={example} value={text} onChange={event => setText(event.target.value)} />
        <div className="hypothesis-minimal-actions">
          {hasText && <button type="button" className="hypothesis-minimal-icon hypothesis-minimal-photo" aria-label="Add prototype screenshot" title="Add prototype screenshot" onClick={() => inputRef.current?.click()}><ImagePlus size={17} aria-hidden="true" /></button>}
          {id === 'pair' && <button type="button" className="hypothesis-minimal-icon hypothesis-minimal-delete" aria-label="Delete hypothesis H2" title="Delete hypothesis H2" onClick={removeHypothesis}><Trash2 size={16} aria-hidden="true" /></button>}
          {id === 'menu' && <div className="hypothesis-minimal-menu-wrap"><button type="button" className="hypothesis-minimal-icon" aria-label="More hypothesis actions" aria-expanded={menuOpen} title="More hypothesis actions" onClick={() => setMenuOpen(value => !value)}><MoreHorizontal size={18} aria-hidden="true" /></button>{menuOpen && <div className="hypothesis-minimal-menu"><button type="button" onClick={removeHypothesis}><Trash2 size={15} aria-hidden="true" />Delete hypothesis</button></div>}</div>}
        </div>
      </div>
      {id === 'separate' && <button type="button" className="hypothesis-minimal-delete-link" onClick={removeHypothesis}>Delete hypothesis</button>}
      <input ref={inputRef} className="research-file-input" type="file" accept="image/png,image/jpeg,image/webp" aria-label={`Choose screenshot for ${title}`} onChange={event => { setFileName(event.target.files?.[0]?.name || ''); event.target.value = '' }} />
      {fileName && <p className="hypothesis-minimal-file">Screenshot: {fileName} <button type="button" onClick={() => setFileName('')}>Remove</button></p>}
      <p className="hypothesis-minimal-note">Clear the text and type again to see the photo icon appear.</p>
    </>}
  </section>
}

export default function HypothesisControlsDemo() {
  useEffect(() => { const previous = document.title; document.title = 'Hypothesis controls — Testes'; return () => { document.title = previous } }, [])
  return <div className="research-layout hypothesis-controls-demo"><header className="research-topbar research-topbar--profile" /><div className="research-workspace"><aside className="research-sidebar"></aside><main className="research hypothesis-controls-demo-main"><div className="hypothesis-controls-demo-content"><Link to="/moderator" className="hypothesis-controls-demo-back"><ArrowLeft size={18} aria-hidden="true" />Back to project</Link><div className="hypothesis-controls-demo-intro"><span>NEW PROJECT · MINIMAL FORM EXPLORATION</span><h1>Hypothesis actions</h1><p>The same field as in the project form, without another card or border. Only the action model changes.</p></div><div className="hypothesis-minimal-list">{variants.map(variant => <MinimalExample key={variant.id} {...variant} />)}</div></div></main></div></div>
}
