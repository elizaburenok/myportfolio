import { useEffect, useRef, useState } from 'react'
import { Button } from '@shadcn/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@shadcn/components/ui/dialog'
import type { Screenshot } from './types'

function Thumbnail({ screenshot, sessionId, moderatorKey, label, onDelete }: { screenshot: Screenshot; sessionId: string; moderatorKey: string; label: string; onDelete?: (screenshot: Screenshot) => Promise<boolean> }) {
  const [url, setUrl] = useState('')
  const [open, setOpen] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  useEffect(() => {
    let cancelled = false
    let objectUrl = ''
    fetch(`/api/research/${sessionId}/screenshots/${screenshot.id}`, { headers: { Authorization: `Bearer ${moderatorKey}` } })
      .then(response => { if (!response.ok) throw new Error('No screenshot uploaded'); return response.blob() })
      .then(blob => { if (!cancelled) { objectUrl = URL.createObjectURL(blob); setUrl(objectUrl) } })
      .catch(() => { if (!cancelled) setUrl('') })
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [screenshot.id, sessionId, moderatorKey])
  return url ? <div className="research-screenshot-entry">
    <button type="button" className="research-screenshot-thumbnail" aria-label={`Open screenshot: ${label}`} title="Open screenshot" onClick={() => setOpen(true)}><img src={url} alt="" /></button>
    <Dialog open={open} onOpenChange={next => { if (deleting) return; setOpen(next); if (!next) setConfirming(false) }}>
      <DialogContent className="research-screenshot-dialog">
        <DialogHeader><DialogTitle>Screenshot</DialogTitle>{confirming && <DialogDescription>Delete this screenshot? This cannot be undone.</DialogDescription>}</DialogHeader>
        <img className="research-screenshot-preview" src={url} alt={label} />
        {onDelete && <DialogFooter className="research-screenshot-footer">{confirming ? <><Button variant="outline" className="research-dialog-outline" disabled={deleting} onClick={() => setConfirming(false)}>Cancel</Button><Button variant="destructive" disabled={deleting} onClick={() => { setDeleting(true); void onDelete(screenshot).then(ok => { if (ok) setOpen(false) }).finally(() => { setDeleting(false); setConfirming(false) }) }}>{deleting ? 'Deleting…' : 'Delete screenshot'}</Button></> : <Button variant="destructive" onClick={() => setConfirming(true)}>Delete screenshot</Button>}</DialogFooter>}
      </DialogContent>
    </Dialog>
  </div> : <span className="research-screenshot-thumbnail research-screenshot-thumbnail--loading" role="status">Loading screenshot…</span>
}

export default function ScreenshotAttachment({ screenshots, sessionId, moderatorKey, onUpload, onDelete, getLabel, label }: { screenshots: Screenshot[]; sessionId: string; moderatorKey: string; onUpload?: (file: File) => Promise<void>; onDelete?: (screenshot: Screenshot) => Promise<boolean>; getLabel?: (screenshot: Screenshot) => string; label: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  async function upload(file: File) {
    if (!onUpload) return
    setUploading(true)
    try { await onUpload(file) } finally { setUploading(false) }
  }
  return <div className="research-screenshot-attachment">
    {screenshots.length > 0 && <div className="research-screenshot-list">{screenshots.map(screenshot => <Thumbnail key={screenshot.id} screenshot={screenshot} sessionId={sessionId} moderatorKey={moderatorKey} label={getLabel?.(screenshot) || label} onDelete={onDelete} />)}</div>}
    {onUpload && <><input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" aria-label={label} className="research-file-input" onChange={event => { const file = event.target.files?.[0]; if (file) void upload(file); event.target.value = '' }} /><Button variant="link" size="sm" disabled={uploading} onClick={() => inputRef.current?.click()}>{uploading ? 'Adding screenshot…' : screenshots.length ? 'Add Another Screenshot' : 'Add Screenshot'}</Button></>}
  </div>
}
