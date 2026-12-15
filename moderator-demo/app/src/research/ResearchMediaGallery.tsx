import { useEffect, useRef, useState } from 'react'
import { Button } from '@shadcn/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@shadcn/components/ui/dialog'
import { ImagePlus } from 'lucide-react'
import { maxPrototypeImageBytes } from './PrototypeMediaUpload'
import projectEditIcon from './assets/project-edit.svg'
import ScreenshotAttachment from './ScreenshotAttachment'
import { labels, type FolderMedia, type PrototypeFolder, type Screenshot, type Session } from './types'

function screenshotError(file: File) {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) return 'Choose a PNG, JPG or WebP image.'
  if (!file.size || file.size > maxPrototypeImageBytes) return 'The image must be smaller than 2 MB.'
  return ''
}

export function ScreenshotUploadField({ label, busy, onUpload }: { label: string; busy: boolean; onUpload: (file: File) => Promise<boolean> }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  return <div>
    <button type="button" className="research-screenshot-upload-field" aria-label={`Add screenshot: ${label}`} onClick={() => inputRef.current?.click()}>
      <ImagePlus size={20} aria-hidden="true" />
      <span>{uploading ? 'Adding…' : 'Add screenshot'}</span>
    </button>
    <input ref={inputRef} className="research-file-input" type="file" accept="image/png,image/jpeg,image/webp" aria-label={`Choose screenshot: ${label}`} disabled={busy || uploading} onChange={async event => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (!file || busy || uploading) return
      const validationError = screenshotError(file)
      setError(validationError)
      if (validationError) return
      setUploading(true)
      try {
        if (!await onUpload(file)) setError('Could not add the screenshot. Please try again.')
      } finally { setUploading(false) }
    }} />
    {error && <p className="research-error" role="alert">{error}</p>}
  </div>
}

export function FolderMediaThumbnail({ media, folderId, moderatorKey, busy = false, onReplace }: { media: FolderMedia; folderId: string; moderatorKey: string; busy?: boolean; onReplace?: (file: File) => Promise<boolean> }) {
  const [url, setUrl] = useState('')
  const [editing, setEditing] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const saveAttempt = useRef(0)
  const saving = useRef(false)
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const objectUrl = URL.createObjectURL(file)
    setPreview(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  function closeEditor() { saveAttempt.current++; setEditing(false); setFile(null); setError('') }

  useEffect(() => {
    let cancelled = false
    let objectUrl = ''
    setUrl('')
    fetch(`/api/research/folders/${folderId}/media/${media.id}`, { headers: { Authorization: `Bearer ${moderatorKey}` } })
      .then(response => { if (!response.ok) throw new Error('Image unavailable'); return response.blob() })
      .then(blob => { if (!cancelled) { objectUrl = URL.createObjectURL(blob); setUrl(objectUrl) } })
      .catch(() => { if (!cancelled) setUrl('') })
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [folderId, media.id, moderatorKey])
  return <>
    <span className="research-editable-screenshot">
      {url ? <a href={url} target="_blank" rel="noopener noreferrer" title={`Open ${media.name}`}><img src={url} alt={media.name} /></a> : <span className="research-folder-hypothesis-media-placeholder" role="status">Loading image…</span>}
      {onReplace && <button type="button" className="research-screenshot-edit" aria-label={`Edit screenshot: ${media.name}`} title="Edit screenshot" onClick={() => { saveAttempt.current++; setFile(null); setError(''); setEditing(true) }}><img src={projectEditIcon} alt="" /></button>}
    </span>
    {onReplace && <Dialog open={editing} onOpenChange={open => { if (!open) closeEditor() }}>
      <DialogContent className="research-note-dialog research-screenshot-edit-dialog">
        <DialogHeader><DialogTitle>Edit screenshot</DialogTitle></DialogHeader>
        <div className="research-screenshot-editor-block">
          <div className="research-screenshot-editor-image">
            <img className="research-screenshot-edit-preview" src={preview || url || undefined} alt={file?.name || media.name} />
          </div>
          <div className="research-screenshot-editor-toolbar">
            <Button type="button" variant="ghost" className="research-screenshot-choose-image" onClick={() => inputRef.current?.click()}>Choose image</Button>
          </div>
        </div>
        <input ref={inputRef} type="file" className="research-file-input" aria-label="Choose replacement screenshot" accept="image/png,image/jpeg,image/webp" onChange={event => {
          const selected = event.target.files?.[0]
          event.target.value = ''
          if (!selected) return
          const validationError = screenshotError(selected)
          if (validationError) { setError(validationError); return }
          saveAttempt.current++
          setFile(selected)
          setError('')
        }} />
        {error && <p className="research-error" role="alert">{error}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" className="research-dialog-outline" onClick={closeEditor}>Cancel</Button>
          <Button type="button" onClick={async () => {
            if (saving.current) return
            if (busy) { setError('Another update is saving. Please try Save again in a moment.'); return }
            if (!file) { setError('Choose a replacement image before saving.'); return }
            const attempt = ++saveAttempt.current
            saving.current = true
            setError('')
            try {
              const saved = await onReplace(file)
              if (attempt !== saveAttempt.current) return
              if (saved) closeEditor()
              else setError('Could not replace the screenshot. Your selected image is kept. Please try again.')
            } catch {
              if (attempt === saveAttempt.current) setError('Could not replace the screenshot. Please try again.')
            } finally { saving.current = false }
          }}>{busy ? 'Saving…' : 'Save'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>}
  </>
}

export default function ResearchMediaGallery({ session, folder, moderatorKey, onDeleteScreenshot }: { session?: Session; folder: PrototypeFolder; moderatorKey: string; onDeleteScreenshot: (sessionId: string, screenshotId: string) => Promise<boolean> }) {
  const getLabel = (screenshot: Screenshot) => {
    const event = session?.events.find(item => item.id === screenshot.eventId)
    const hypothesis = folder.hypotheses.find(item => item.id === screenshot.hypothesisId)
    return event ? event.label || labels[event.target || event.screen] || 'Customer action' : hypothesis ? hypothesis.text : screenshot.kind === 'initial' ? 'Initial screen' : 'Screen during testing'
  }

  return <section className="research-media-section" aria-label="Prototype Media">
    <h2>Prototype Media</h2>
    {folder.media?.length ? <div className="research-folder-media-list">{folder.media.map(media => <figure key={media.id} className="research-folder-media-item"><FolderMediaThumbnail media={media} folderId={folder.id} moderatorKey={moderatorKey} /><figcaption>{media.name}</figcaption></figure>)}</div> : null}
    {session?.screenshots?.length ? <div className="research-media-strip"><ScreenshotAttachment screenshots={session.screenshots} sessionId={session.id} moderatorKey={moderatorKey} label="Prototype Media" getLabel={getLabel} onDelete={screenshot => onDeleteScreenshot(session.id, screenshot.id)} /></div> : !folder.media?.length ? <p className="research-muted">No prototype media yet.</p> : null}
  </section>
}
