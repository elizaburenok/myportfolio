import { useState } from 'react'
import { ArrowUpRight, Pencil } from 'lucide-react'
import { LabeledInput, LabeledTextarea } from './ResearchFields'
import preview from './assets/prototype-home-preview.jpg'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './PrototypeBlockDemo.css'

const variants = ['Compact row', 'Inline link', 'Screenshot preview'] as const
const home = import.meta.env.BASE_URL + 'home'

function Example({ variant }: { variant: typeof variants[number] }) {
  const [url, setUrl] = useState(home)
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState(false)
  const hasPreview = variant === 'Screenshot preview' && url === home
  const link = <a href={url} target="_blank" rel="noreferrer">{url} <ArrowUpRight size={15} /></a>
  return <article>
    <h2>{variant}</h2>
    <div className="block-study-page">
      <h3>Outsourced Accounting</h3>
      <section className={'block-study-link' + (variant === 'Inline link' ? ' inline' : '')}>
        {hasPreview && <a className="block-study-preview" href={url} target="_blank" rel="noreferrer"><img src={preview} alt="Open the Outsourced Accounting prototype" /></a>}
        {editing ? <form onSubmit={event => {
          event.preventDefault()
          const value = draft.trim()
          if (value !== home && !/^https?:\/\//i.test(value)) return
          try { new URL(value, location.origin) } catch { return }
          setUrl(value)
          setEditing(false)
        }}>
          <LabeledInput label="Prototype URL" insetLabel autoFocus required pattern={'(/home|https?://.+)'} value={draft} onChange={event => setDraft(event.target.value)} />
          <button type="submit">Save</button> <button type="button" onClick={() => setEditing(false)}>Cancel</button>
        </form> : <div className="block-study-actions"><div><small>Prototype</small>{link}</div><button aria-label="Edit prototype link" onClick={() => { setDraft(url); setEditing(true) }}><Pencil size={15} />{variant !== 'Inline link' && 'Edit link'}</button></div>}
      </section>
      <LabeledTextarea label="Participant task" insetLabel readOnly value="Ask your accountant to prepare an income statement for the bank." />
      <h4>Research Results</h4>
      <div className="block-study-result"><b>Hypothesis</b><p>Participants find the Create Task button.</p></div>
    </div>
  </article>
}

export default function PrototypeBlockDemo() {
  return <main className="block-study"><h1>Prototype block comparison</h1><div className="block-study-grid">{variants.map(variant => <Example key={variant} variant={variant} />)}</div></main>
}
