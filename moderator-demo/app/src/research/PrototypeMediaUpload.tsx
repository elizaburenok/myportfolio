import { type ReactNode, useEffect, useRef, useState } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@shadcn/components/ui/tooltip'

export const maxPrototypeImages = 5
export const maxProjectImages = 10
export const maxPrototypeImageBytes = 2_000_000
export type HypothesisMediaFile = { hypothesisId: string; file: File }
const supportedTypes = ['image/png', 'image/jpeg', 'image/webp']

function Preview({ file, onRemove, disabled = false }: { file: File; disabled?: boolean; onRemove: () => void }) {
  const [url, setUrl] = useState('')
  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])
  return <div className="research-hypothesis-media-preview">
    {url && <img src={url} alt={file.name} />}
    <button type="button" disabled={disabled} aria-label={`Remove ${file.name}`} title={`Remove ${file.name}`} onClick={onRemove}><Trash2 size={11} aria-hidden="true" /></button>
  </div>
}

export default function PrototypeMediaUpload({ hypothesisLabel, visible, files, totalCount, onChange, children, disabled = false, existingCount = 0 }: { hypothesisLabel: string; visible: boolean; files: File[]; totalCount: number; existingCount?: number; disabled?: boolean; onChange: (files: File[]) => void; children: ReactNode }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  function addFiles(incoming: FileList | File[]) {
    if (disabled) return
    const selected = Array.from(incoming)
    if (!selected.length) return
    if (!visible) { setError('Write the hypothesis before adding photos.'); return }
    if (selected.some(file => !supportedTypes.includes(file.type))) { setError('Choose PNG, JPG or WebP images.'); return }
    if (selected.some(file => !file.size || file.size > maxPrototypeImageBytes)) { setError('Each image must be smaller than 2 MB.'); return }
    if (existingCount + files.length + selected.length > maxPrototypeImages) { setError(`Add up to ${maxPrototypeImages} images to a hypothesis.`); return }
    if (totalCount + selected.length > maxProjectImages) { setError(`Add up to ${maxProjectImages} images to a project.`); return }
    setError('')
    onChange([...files, ...selected])
  }
  return <div className={`research-hypothesis-media-control${visible ? ' has-media-tools' : ''}${dragging ? ' is-dragging' : ''}`} onDragEnter={event => { event.preventDefault(); setDragging(true) }} onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; setDragging(true) }} onDragLeave={event => { event.preventDefault(); if (!event.currentTarget.contains(event.relatedTarget as Node)) setDragging(false) }} onDrop={event => { event.preventDefault(); setDragging(false); addFiles(event.dataTransfer.files) }}>
    {children}
    <input ref={inputRef} type="file" disabled={disabled} accept="image/png,image/jpeg,image/webp" multiple className="research-file-input" aria-label={`Choose screenshots for ${hypothesisLabel}`} onChange={event => { if (event.target.files) addFiles(event.target.files); event.target.value = '' }} />
    {visible && <div className="research-hypothesis-media-tools" aria-label={`Screenshots for ${hypothesisLabel}`}>
      <TooltipProvider><Tooltip>
        <TooltipTrigger type="button" disabled={disabled} className="research-hypothesis-media-add" aria-label={`Add photo to ${hypothesisLabel}`} onClick={() => inputRef.current?.click()}><ImagePlus size={18} aria-hidden="true" /></TooltipTrigger>
        <TooltipContent>Add prototype screenshot</TooltipContent>
      </Tooltip></TooltipProvider>
      {files.map((file, index) => <Preview disabled={disabled} key={`${file.name}-${file.lastModified}-${index}`} file={file} onRemove={() => onChange(files.filter((_, itemIndex) => itemIndex !== index))} />)}
    </div>}
    {error && <p className="research-hypothesis-media-error" role="alert">{error}</p>}
  </div>
}
