import { type ReactNode, type Ref, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, Download, Plus, Trash2 } from 'lucide-react'
import { Button } from '@shadcn/components/ui/button'
import { Card } from '@shadcn/components/ui/card'
import { Textarea } from '@shadcn/components/ui/textarea'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@shadcn/components/ui/alert-dialog'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@shadcn/components/ui/dialog'
import { LabeledInput, LabeledTextarea } from './ResearchFields'
import { type FolderMedia, type Hypothesis, type PrototypeFolder, type Session } from './types'
import HypothesisResultSelect, { type HypothesisResult } from './HypothesisResultSelect'
import ScreenshotAttachment from './ScreenshotAttachment'
import { FolderMediaThumbnail, ScreenshotUploadField } from './ResearchMediaGallery'
import PrototypeMediaUpload, { type HypothesisMediaFile } from './PrototypeMediaUpload'
import FolderViewsHeading from './FolderViewsHeading'
import { transitionResearchView } from './ResearchViewTransition'
import { nbsp } from '@/lib/format'
import prototypeHomePreview from './assets/prototype-home-preview.jpg'
import taxSavingsPreview from './assets/tax-savings-preview.png'
import accountingRisksPreview from './assets/accounting-risks-preview.jpg'
import pulsePreview from './assets/pulse-preview.jpg'
import dateInvitePreview from './assets/date-invite-preview.webp'
import dateInviteMiniappCover from './assets/date-invite-places-cover-inset.jpg'
import dateInviteMainScreen from './assets/date-invite-envelope-home.jpg'
import addHypothesisIcon from './assets/add-hypothesis.svg'
import shareLinkIcon from './assets/share-link.svg'
import projectEditIcon from './assets/project-edit.svg'
import prototypeExternalLinkIcon from './assets/prototype-external-link.svg'

type FolderDetails = { description: string; task: string; hypotheses: Hypothesis[] }
type NewFolder = FolderDetails & { name: string; prototypeUrl: string }
type FolderUpdate = Partial<NewFolder> & { replaceMediaId?: string }
type ChangeHypothesisResult = (sessionId: string, hypothesisId: string, result: HypothesisResult) => Promise<boolean>
type ProjectView = 'all' | 'recent' | 'empty'
const newHypothesis = (): Hypothesis => ({ id: crypto.randomUUID(), text: '' })
const validPrototypeUrl = (value: string) => {
  if (['/prototypes/tax-savings/index.html', '/prototypes/accounting-risks/index.html', '/prototypes/pulse/index.html', '/prototypes/date-invite/index.html?demo'].includes(value)) return true
  try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
}
const resultLabel = (session: Session, hypothesisId: string) => session.hypothesisResults?.[hypothesisId] === 'confirmed' ? 'Confirmed' : session.hypothesisResults?.[hypothesisId] === 'rejected' ? 'Not confirmed' : 'Not Rated'
const sessionLabel = (session: Session) => session.name || 'Unnamed'
const orderSessions = (sessions: Session[]) => [...sessions].sort((a, b) => (b.createdAt ?? b.startedAt ?? 0) - (a.createdAt ?? a.startedAt ?? 0))
const prototypePreviews = new Map([
  ['/home', prototypeHomePreview],
  ['/prototypes/pulse/index.html', pulsePreview],
  ['/prototypes/date-invite/index.html?demo', dateInvitePreview],
  ['/prototypes/tax-savings/index.html', taxSavingsPreview],
  ['/prototypes/accounting-risks/index.html', accountingRisksPreview],
])

function PrototypeThumbnail({ folder }: { folder: PrototypeFolder }) {
  const preview = prototypePreviews.get(folder.prototypeUrl)
  if (preview) return <img src={preview} alt="" />
  if (!folder.prototypeUrl) return <div className="research-folder-card-preview-fallback" aria-hidden="true"><span className="research-folder-card-preview-window" /><span>New folder</span></div>
  let hostname = folder.prototypeUrl
  try { hostname = new URL(folder.prototypeUrl).hostname } catch { /* show the supplied address */ }
  return <div className="research-folder-card-preview-fallback" aria-hidden="true"><span className="research-folder-card-preview-window" /><span>{hostname}</span></div>
}

function PrototypeCard({ folder, tested, onOpen }: { folder: PrototypeFolder; tested: Session[]; onOpen: () => void }) {
  const period = testingPeriod(tested)
  const isDateInvite = folder.prototypeUrl === '/prototypes/date-invite/index.html?demo'
  const openProps = {
    role: 'button' as const,
    tabIndex: 0,
    onClick: onOpen,
    onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onOpen() } },
  }
  return <Card className="research-folder-card research-folder-card--visual" {...openProps}>
    <div className={`research-folder-card-preview${isDateInvite ? ' research-folder-card-preview--date-invite' : ''}${folder.id === 'outsourcing' ? ' research-folder-card-preview--soft' : ''}`}>{isDateInvite ? <div className="research-date-invite-screen"><img src={dateInviteMiniappCover} alt="Date Invite mini app places list" /></div> : <PrototypeThumbnail folder={folder} />}</div>
    <div className="research-folder-card-content">
      <h2>{nbsp(folder.name)}</h2>
      <div className="research-folder-card-meta"><span>{tested.length} {tested.length === 1 ? 'session' : tested.length >= 2 && tested.length <= 4 ? 'sessions' : 'sessions'}</span><span>{period?.value ?? 'No testing yet'}</span></div>
    </div>
  </Card>
}

function HypothesisScreenshotCell({ hypothesis, sessions, folderId, folderMedia, moderatorKey, busy, onAddScreenshot, onReplaceScreenshot, onDeleteScreenshot }: { hypothesis: Hypothesis; sessions: Session[]; folderId: string; folderMedia: FolderMedia[]; moderatorKey: string; busy: boolean; onAddScreenshot: (hypothesisId: string, file: File) => Promise<boolean>; onReplaceScreenshot: (media: FolderMedia, file: File) => Promise<boolean>; onDeleteScreenshot: (sessionId: string, screenshotId: string) => Promise<boolean> }) {
  const media = folderMedia.filter(item => item.hypothesisId === hypothesis.id).sort((a, b) => b.at - a.at)[0]
  const capture = sessions.flatMap(session => (session.screenshots || []).filter(screenshot => screenshot.hypothesisId === hypothesis.id).map(screenshot => ({ session, screenshot }))).sort((a, b) => b.screenshot.at - a.screenshot.at)[0]
  return <td className="research-screenshot-column"><div className="research-hypothesis-screenshots">
    {capture && (!media || capture.screenshot.at >= media.at) ? <div className="research-hypothesis-screenshot-group"><ScreenshotAttachment screenshots={[capture.screenshot]} sessionId={capture.session.id} moderatorKey={moderatorKey} label={`${sessionLabel(capture.session)} · ${hypothesis.text}`} onDelete={screenshot => onDeleteScreenshot(capture.session.id, screenshot.id)} /></div>
      : media ? <div className="research-folder-hypothesis-media"><FolderMediaThumbnail key={media.id} media={media} folderId={folderId} moderatorKey={moderatorKey} busy={busy} onReplace={file => onReplaceScreenshot(media, file)} /></div>
        : <ScreenshotUploadField busy={busy} label={hypothesis.text} onUpload={file => onAddScreenshot(hypothesis.id, file)} />}
  </div></td>
}

function HypothesisResultCell({ session, hypothesis, busy, onChangeResult }: { session: Session; hypothesis: Hypothesis; busy: boolean; onChangeResult: ChangeHypothesisResult }) {
  const [error, setError] = useState('')
  const saving = useRef(false)
  async function changeResult(value: HypothesisResult) {
    if (saving.current) return
    if (busy) { setError('Another update is saving. Please try again in a moment.'); return }
    if (session.status === 'waiting') { setError('Start this session before rating the hypothesis.'); return }
    saving.current = true
    setError('')
    try {
      if (!await onChangeResult(session.id, hypothesis.id, value)) setError('Could not save the rating. Please try again.')
    } catch { setError('Could not save the rating. Please try again.') }
    finally { saving.current = false }
  }
  const notes = session.notes.filter(note => note.hypothesisId === hypothesis.id && note.text.trim())
  const participant = sessionLabel(session)
  const result = resultLabel(session, hypothesis.id)
  const resultClassName = `research-result research-result--${session.hypothesisResults?.[hypothesis.id] || 'unassessed'}`
  return <td><Dialog>
    <div className="research-result-cell">
      <DialogTrigger render={<button type="button" className={resultClassName} />} aria-label={`View ${result} result for ${participant}: ${hypothesis.text}`}>
        <span className="research-result-label">{result}</span>
      </DialogTrigger>
    </div>
    <DialogContent className="research-note-dialog research-result-detail-dialog">
      <DialogHeader><DialogTitle>Hypothesis Result</DialogTitle><DialogDescription>{participant}</DialogDescription></DialogHeader>
      <section className="research-result-detail-section" aria-label="Hypothesis">
        <div className="research-result-text-block"><h3>Hypothesis</h3><p>{hypothesis.text}</p></div>
        <div><HypothesisResultSelect result={session.hypothesisResults?.[hypothesis.id] || 'unassessed'} label={`Hypothesis result for ${participant}`} onChange={value => void changeResult(value)} /></div>
        {error && <p className="research-error" role="alert">{error}</p>}
      </section>
      <section className="research-result-detail-section research-result-text-block" aria-label="Notes">
        <h3>Notes</h3>
        {notes.length > 0
          ? <div className="research-result-notes-dialog-body">{notes.map(note => <p key={note.id}>{note.text}</p>)}</div>
          : <p className="research-muted">No notes for this hypothesis.</p>}
      </section>
    </DialogContent>
  </Dialog></td>
}

function HypothesisResults({ hypotheses, sessions, folderId, folderMedia, busy, moderatorKey, onOpenSession, onDeleteSession, onDeleteScreenshot, onAddHypothesis, onUpdateHypothesis, onDeleteHypothesis, onReplaceScreenshot, onAddScreenshot, onChangeHypothesisResult }: { hypotheses: Hypothesis[]; sessions: Session[]; folderId: string; folderMedia: FolderMedia[]; busy: boolean; moderatorKey: string; onOpenSession: (id: string) => void; onDeleteSession: (id: string) => Promise<boolean>; onDeleteScreenshot: (sessionId: string, screenshotId: string) => Promise<boolean>; onAddHypothesis: (hypothesis: Hypothesis, files: File[]) => Promise<boolean>; onUpdateHypothesis: (id: string, text: string, files: File[], originalText: string) => Promise<boolean>; onDeleteHypothesis: (id: string) => Promise<boolean>; onReplaceScreenshot: (media: FolderMedia, file: File) => Promise<boolean>; onAddScreenshot: (hypothesisId: string, file: File) => Promise<boolean>; onChangeHypothesisResult: ChangeHypothesisResult }) {
  const matrixRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const matrix = matrixRef.current
    if (!matrix || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const height = matrix.getBoundingClientRect().height
    const animation = matrix.animate(
      [{ height: '0px', opacity: 0 }, { height: `${height}px`, opacity: 1 }],
      { duration: 480, easing: 'cubic-bezier(.22,.7,.2,1)' },
    )
    return () => animation.cancel()
  }, [])
  const [adding, setAdding] = useState(false)
  const [draftHypothesis, setDraftHypothesis] = useState(newHypothesis)
  const [addError, setAddError] = useState('')
  const [addTextError, setAddTextError] = useState(false)
  const addAttempt = useRef(0)
  function resetDraft() { addAttempt.current++; setDraftHypothesis(newHypothesis()); setAddError(''); setAddTextError(false) }
  const [editingId, setEditingId] = useState<string | null>(null)
  const originalText = useRef('')
  const [editingText, setEditingText] = useState('')
  const [editError, setEditError] = useState('')
  const editAttempt = useRef(0)
  function resetEdit() { editAttempt.current++; setEditingId(null); setEditingText(''); setEditError('') }
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(null)
  const ordered = [...sessions].sort((a, b) => (a.createdAt ?? a.startedAt ?? 0) - (b.createdAt ?? b.startedAt ?? 0))
  const unassignedMedia = folderMedia.filter(media => !hypotheses.some(hypothesis => hypothesis.id === media.hypothesisId))
  const deletingSession = sessions.find(session => session.id === deletingSessionId)
  return <div ref={matrixRef} className="research-results-matrix-card" role="region" aria-label="Results Matrix"><div className="research-results-matrix-scroll" tabIndex={0} role="group" aria-label="Scrollable research results"><table className="research-results-matrix"><thead><tr><th scope="col">Hypothesis</th><th scope="col" className="research-screenshot-column">Screenshot</th>{ordered.map(session => <th scope="col" key={session.id}><div className="research-session-column-heading"><button type="button" className="research-session-column-link" title={sessionLabel(session)} onClick={() => onOpenSession(session.id)}><span>{sessionLabel(session)}</span></button><button type="button" className="research-session-column-delete" aria-label={`Delete Session ${sessionLabel(session)}`} title={`Delete Session ${sessionLabel(session)}`} onClick={() => setDeletingSessionId(session.id)}><Trash2 size={16} aria-hidden="true" /></button></div></th>)}</tr></thead><tbody>{hypotheses.map(hypothesis => <tr key={hypothesis.id}><th scope="row"><button type="button" className="research-hypothesis-edit-trigger" title="Edit Hypothesis" aria-label={`Edit Hypothesis: ${hypothesis.text}`} onClick={() => { resetEdit(); originalText.current = hypothesis.text; setEditingId(hypothesis.id); setEditingText(hypothesis.text) }}><span>{hypothesis.text}</span><img className="research-hypothesis-edit-icon" src={projectEditIcon} alt="" width={16} height={16} /></button></th><HypothesisScreenshotCell onAddScreenshot={onAddScreenshot} busy={busy} onReplaceScreenshot={onReplaceScreenshot} hypothesis={hypothesis} sessions={ordered} folderId={folderId} folderMedia={folderMedia} moderatorKey={moderatorKey} onDeleteScreenshot={onDeleteScreenshot} />{ordered.map(session => <HypothesisResultCell busy={busy} onChangeResult={onChangeHypothesisResult} key={session.id} session={session} hypothesis={hypothesis} />)}</tr>)}<tr className="research-add-hypothesis-row"><th scope="row"><Button variant="ghost" className="research-add-hypothesis-button" disabled={busy || hypotheses.length >= 20} onClick={() => setAdding(true)}><span className="research-add-hypothesis-icon" aria-hidden="true"><img src={addHypothesisIcon} alt="" width={20} height={20} /></span>Add</Button></th><td colSpan={ordered.length + 1} aria-hidden="true" /></tr></tbody></table></div>{unassignedMedia.length > 0 && <div className="research-unassigned-media"><h3>Other project images</h3><div className="research-unassigned-media-list">{unassignedMedia.map(media => <div key={media.id} className="research-folder-hypothesis-media"><FolderMediaThumbnail media={media} folderId={folderId} moderatorKey={moderatorKey} /></div>)}</div></div>}
    <Dialog open={editingId !== null} onOpenChange={open => { if (!open && !busy) resetEdit() }}>
      <DialogContent className="research-note-dialog research-hypothesis-edit-dialog">
        <DialogHeader><DialogTitle>Edit Hypothesis</DialogTitle></DialogHeader>
        <form onSubmit={event => { event.preventDefault(); if (!editingId || !editingText.trim() || busy) return; setEditError(''); const attempt = ++editAttempt.current; void onUpdateHypothesis(editingId, editingText.trim(), [], originalText.current).then(ok => { if (attempt !== editAttempt.current) return; if (ok) resetEdit(); else setEditError('Could not save the hypothesis. Your text is kept; please try again.') }) }}>
          <Textarea disabled={busy} aria-label="Hypothesis Text" className="research-hypothesis-dialog-textarea" value={editingText} maxLength={1000} required autoFocus onChange={event => setEditingText(event.target.value)} onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && event.keyCode !== 229) {
              event.preventDefault()
              if (!event.repeat) event.currentTarget.form?.requestSubmit()
            }
          }} />
          {editError && <p className="research-error" role="alert">{editError}</p>}
          <div className="research-hypothesis-dialog-actions">
            <Button type="button" variant="secondary" size="icon-lg" className="research-folder-corner-action research-folder-launch-delete research-hypothesis-dialog-delete" aria-label="Delete Hypothesis" title="Delete Hypothesis" disabled={busy} onClick={() => { setDeletingId(editingId); resetEdit() }}><Trash2 aria-hidden="true" /></Button>
            <div><Button type="button" variant="outline" className="research-dialog-outline" disabled={busy} onClick={resetEdit}>Cancel</Button><Button type="submit" disabled={busy || !editingText.trim()}>Save</Button></div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={adding} onOpenChange={open => { if (!busy) { setAdding(open); if (!open) resetDraft() } }}>
      <DialogContent className="research-note-dialog research-hypothesis-edit-dialog">
        <DialogHeader><DialogTitle>New Hypothesis</DialogTitle></DialogHeader>
        <form onSubmit={event => { event.preventDefault(); if (busy) return; if (!draftHypothesis.text.trim()) { setAddTextError(true); event.currentTarget.querySelector('textarea')?.focus(); return } setAddError(''); const attempt = ++addAttempt.current; void onAddHypothesis({ ...draftHypothesis, text: draftHypothesis.text.trim() }, []).then(ok => { if (attempt !== addAttempt.current) return; if (ok) { resetDraft(); setAdding(false) } else setAddError('Could not add the hypothesis. Your text is kept; please try again.') }) }}>
          <LabeledTextarea label="New Hypothesis" insetLabel placeholder="Participants will find the checkout button without assistance" value={draftHypothesis.text} maxLength={1000} autoFocus disabled={busy} errorMessage={addTextError ? 'Describe the hypothesis before adding it.' : undefined} onChange={event => { setDraftHypothesis({ ...draftHypothesis, text: event.target.value }); setAddTextError(false) }} />
          {addError && <p className="research-error" role="alert">{addError}</p>}
          <DialogFooter><Button type="button" variant="outline" className="research-dialog-outline" onClick={() => { resetDraft(); setAdding(false) }}>Cancel</Button><Button type="submit">{busy ? 'Adding…' : 'Add'}</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <AlertDialog open={deletingSession !== undefined} onOpenChange={open => { if (!open) setDeletingSessionId(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Session?</AlertDialogTitle><AlertDialogDescription>{deletingSession?.status === 'running' && 'This session is running. It will be finished before deletion. '}Session “{deletingSession ? sessionLabel(deletingSession) : ''}” and all its results, notes, and screenshots will be permanently deleted.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="research-dialog-outline">Cancel</AlertDialogCancel><Button variant="destructive" onClick={() => { if (deletingSession && !busy) void onDeleteSession(deletingSession.id).then(ok => { if (ok) setDeletingSessionId(null) }) }}>Delete Session</Button></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <AlertDialog open={deletingId !== null} onOpenChange={open => { if (!open) setDeletingId(null) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Hypothesis?</AlertDialogTitle><AlertDialogDescription>The hypothesis and its ratings in all sessions will be removed from the table.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="research-dialog-outline" disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={() => { if (deletingId) void onDeleteHypothesis(deletingId).then(ok => { if (ok) { setEditingId(null); setDeletingId(null) } }) }}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
  </div>
}

function testingPeriod(sessions: Session[]) {
  const dates = sessions.flatMap(session => session.startedAt ? [new Date(session.startedAt)] : []).sort((a, b) => a.getTime() - b.getTime())
  if (!dates.length) return null
  const first = dates[0]
  const last = dates[dates.length - 1]
  const format = (date: Date, withYear = false) => date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' as const } : {}) })
  const multipleDates = first.toDateString() !== last.toDateString()
  const sameYear = first.getFullYear() === last.getFullYear()
  const showYear = last.getFullYear() !== new Date().getFullYear()
  let value = format(last, showYear)
  if (multipleDates) {
    if (!sameYear) {
      value = `${format(first, true)}–${format(last, true)}`
    } else if (first.getMonth() === last.getMonth()) {
      value = `${format(first)}–${last.getDate()}${showYear ? `, ${last.getFullYear()}` : ''}`
    } else {
      value = `${format(first)}–${format(last, showYear)}`
    }
  }
  return { label: multipleDates ? 'Testing Period' : 'Test Date', value }
}

function HypothesisField({ label, hypothesis, files, totalCount, errorMessage, autoFocus = false, disabled = false, onTextChange, onFilesChange }: { label: string; hypothesis: Hypothesis; files: File[]; totalCount: number; errorMessage?: string; autoFocus?: boolean; disabled?: boolean; onTextChange: (text: string) => void; onFilesChange: (files: File[]) => void }) {
  return <PrototypeMediaUpload hypothesisLabel={label} visible files={files} totalCount={totalCount} disabled={disabled} onChange={onFilesChange}>
    <LabeledTextarea label={label} insetLabel placeholder="Participants will find the checkout button without assistance" value={hypothesis.text} maxLength={1000} errorMessage={errorMessage} autoFocus={autoFocus} disabled={disabled} onChange={event => onTextChange(event.target.value)} />
  </PrototypeMediaUpload>
}

function HypothesisFields({ hypotheses, mediaFiles, showErrors, onChange, onMediaChange }: { hypotheses: Hypothesis[]; mediaFiles: HypothesisMediaFile[]; showErrors: boolean; onChange: (hypotheses: Hypothesis[]) => void; onMediaChange: (mediaFiles: HypothesisMediaFile[]) => void }) {
  return <div className="research-hypothesis-fields"><h2>Hypotheses</h2>{hypotheses.map((item, index) => <div className="research-hypothesis-field" key={item.id}>
    <HypothesisField label={`Hypothesis H${index + 1}`} hypothesis={item} files={mediaFiles.filter(media => media.hypothesisId === item.id).map(media => media.file)} totalCount={mediaFiles.length} errorMessage={showErrors && !item.text.trim() && mediaFiles.some(media => media.hypothesisId === item.id) ? 'Describe this hypothesis to attach photos.' : undefined} onTextChange={text => onChange(hypotheses.map(hypothesis => hypothesis.id === item.id ? { ...hypothesis, text } : hypothesis))} onFilesChange={files => onMediaChange([...mediaFiles.filter(media => media.hypothesisId !== item.id), ...files.map(file => ({ hypothesisId: item.id, file }))])} />
    {index > 0 && <Button type="button" variant="secondary" size="icon-xs" className="research-hypothesis-field-delete" aria-label={`Delete hypothesis H${index + 1}`} title={`Delete hypothesis H${index + 1}`} onClick={() => { onMediaChange(mediaFiles.filter(media => media.hypothesisId !== item.id)); onChange(hypotheses.filter(hypothesis => hypothesis.id !== item.id)) }}><Trash2 aria-hidden="true" /></Button>}
  </div>)}<Button type="button" variant="secondary" disabled={hypotheses.length >= 20} onClick={() => onChange([...hypotheses, newHypothesis()])}>Add Hypothesis</Button></div>
}

function InlineProjectField({ label, value, maxLength, multiline = false, modal = false, busy, onSave }: { label: string; value: string; maxLength: number; multiline?: boolean; modal?: boolean; busy: boolean; onSave: (value: string) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(value)
  const [error, setError] = useState('')
  const saving = useRef(false)
  async function save() {
    if (saving.current) return
    const next = draft.trim()
    if (!multiline && !next) { setError('Enter a project name.'); return }
    if (next === value) { setEditing(false); return }
    saving.current = true
    setError('')
    try {
      if (await onSave(next)) setEditing(false)
      else setError('Could not save. Try again.')
    } catch { setError('Could not save. Try again.') }
    finally { saving.current = false }
  }
  return <span className="research-inline-field">
    {editing && !modal ? <Textarea aria-label={label} aria-invalid={!!error} className="research-inline-field-input" value={draft} maxLength={maxLength} autoFocus disabled={busy} onChange={event => { setDraft(event.target.value); setError('') }} onBlur={() => void save()} onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); setEditing(false); setError('') }
      if (event.key === 'Enter' && !event.nativeEvent.isComposing && (!multiline || event.ctrlKey || event.metaKey)) { event.preventDefault(); void save() }
    }} /> : <button type="button" className="research-inline-field-trigger" aria-label={`Edit ${label.toLowerCase()}`} title={`Edit ${label.toLowerCase()}`} disabled={busy} onClick={() => { setDraft(value); setError(''); setEditing(true) }}><span>{value || 'Describe what the participant should do.'}</span><img className="research-inline-field-pen" src={projectEditIcon} alt="" /></button>}
    {!modal && error && <span className="research-error research-inline-field-error" role="alert">{error}</span>}
    {modal && <Dialog open={editing} onOpenChange={open => { if (!busy) setEditing(open) }}>
      <DialogContent className="research-note-dialog">
        <DialogHeader><DialogTitle>Edit participant task</DialogTitle></DialogHeader>
        <form className="research-project-edit-form" onSubmit={event => { event.preventDefault(); void save() }}>
          <LabeledTextarea label={label} insetLabel value={draft} maxLength={maxLength} autoFocus disabled={busy} onChange={event => { setDraft(event.target.value); setError('') }} />
          {error && <p className="research-error" role="alert">{error}</p>}
          <DialogFooter><Button type="button" variant="outline" className="research-dialog-outline" disabled={busy} onClick={() => setEditing(false)}>Cancel</Button><Button type="submit" disabled={busy}>Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>}
  </span>
}

function FolderDescription({ folder, heading, busy, onUpdate, onDelete }: { folder: PrototypeFolder; heading: ReactNode; busy: boolean; onUpdate: (details: FolderUpdate) => Promise<boolean>; onDelete: () => void }) {
  const headerRef = useRef<HTMLElement>(null)
  const [compactHeader, setCompactHeader] = useState(false)
  const [animateHeader, setAnimateHeader] = useState(false)
  useLayoutEffect(() => {
    const header = headerRef.current
    const scroller = header?.closest('main')
    if (!header || !scroller) return
    scroller.scrollTop = 0
    const expandedHeight = header.getBoundingClientRect().height
    let compact = false
    const updateHeader = (animate: boolean) => {
      const nextCompact = scroller.scrollTop > (compact ? 4 : 24)
      if (nextCompact === compact) return
      compact = nextCompact
      setAnimateHeader(animate)
      setCompactHeader(compact)
      // Preserve the scroll range while the header shrinks.
      scroller.style.setProperty('--project-header-scroll-space', compact ? `${Math.max(0, expandedHeight - 76)}px` : '0px')
    }
    updateHeader(false)
    const onScroll = () => updateHeader(true)
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      scroller.style.removeProperty('--project-header-scroll-space')
    }
  }, [])
  const [taskDraft, setTaskDraft] = useState(folder.task)
  const [taskError, setTaskError] = useState('')
  const taskSaving = useRef(false)
  useLayoutEffect(() => { setTaskDraft(folder.task) }, [folder.task])
  async function saveTask() {
    const task = taskDraft.trim()
    if (taskSaving.current || busy || task === folder.task) return
    taskSaving.current = true
    setTaskError('')
    try {
      if (!await onUpdate({ task })) setTaskError('Could not save the participant task. Your text is kept; try leaving the field again.')
    } catch { setTaskError('Could not save the participant task. Your text is kept; try leaving the field again.') }
    finally { taskSaving.current = false }
  }
  const [prototypeUrl, setPrototypeUrl] = useState(folder.prototypeUrl)
  const [editingLink, setEditingLink] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [urlError, setUrlError] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const shareUrl = new URL('/moderator', window.location.origin)
  shareUrl.searchParams.set('project', folder.id)
  return <>
    <header ref={headerRef} className={`research-project-header research-home-title${compactHeader ? ' is-compact' : ''}${animateHeader ? ' has-scroll-motion' : ''}`}>
      {heading}
    <div className="research-project-actions" aria-label="Project actions">
      <Button variant="ghost" className="research-project-share" onClick={() => { setCopied(false); setCopyError(false); setSharing(true) }}><img src={shareLinkIcon} alt="" />Share</Button>

      <Button variant="ghost" size="icon" className="research-folder-launch-delete" aria-label="Delete Prototype" title="Delete Prototype" disabled={busy} onClick={onDelete}><Trash2 aria-hidden="true" /></Button>
    </div>
    </header>
    <section className="research-folder-description" aria-label="Project details">
      <div className="research-project-task-input">
        <LabeledTextarea label="Participant task" insetLabel placeholder="Describe what the participant should do" value={taskDraft} maxLength={1000} readOnly={busy} aria-invalid={!!taskError} aria-describedby={taskError ? 'research-task-save-error' : undefined} onChange={event => { setTaskDraft(event.target.value); setTaskError('') }} onBlur={() => void saveTask()} onKeyDown={event => {
          if (event.key === 'Escape') { event.preventDefault(); setTaskDraft(folder.task); setTaskError('') }
          if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.blur() }
        }} />
      <div className="research-prototype-link-block">
        <div className="research-detail-link-row">
          {folder.prototypeUrl ? <Button variant="ghost" className="research-prototype-link" render={<a href={folder.prototypeUrl} target="_blank" rel="noopener noreferrer" />} nativeButton={false}><span className="research-prototype-link-preview" aria-hidden="true"><img className={folder.prototypeUrl === '/prototypes/date-invite/index.html?demo' ? 'research-prototype-link-main-screen' : undefined} src={folder.prototypeUrl === '/prototypes/date-invite/index.html?demo' ? dateInviteMainScreen : prototypePreviews.get(folder.prototypeUrl) || prototypeExternalLinkIcon} alt="" /></span><span>Prototype link</span></Button> : <span className="research-muted">No link added</span>}
          <Button variant="ghost" size="icon" className="research-prototype-edit" aria-label={folder.prototypeUrl ? 'Edit link' : 'Add link'} title={folder.prototypeUrl ? 'Edit link' : 'Add link'} onClick={() => { setPrototypeUrl(folder.prototypeUrl); setUrlError(false); setSaveError(false); setEditingLink(true) }}><img src={projectEditIcon} alt="" /></Button>
        </div>
      </div>
      </div>
      {taskError && <p id="research-task-save-error" className="research-error" role="alert">{taskError}</p>}
    </section>
    <Dialog open={editingLink} onOpenChange={open => { if (!busy) setEditingLink(open) }}>
      <DialogContent className="research-note-dialog"><DialogHeader><DialogTitle>Edit prototype link</DialogTitle></DialogHeader>
        <form className="research-project-edit-form" onSubmit={async event => {
          event.preventDefault()
          const link = prototypeUrl.trim()
          if (!(folder.id === 'outsourcing' && link === '/home') && !validPrototypeUrl(link)) { setUrlError(true); return }
          setSaveError(false)
          if (await onUpdate({ prototypeUrl: link })) setEditingLink(false)
          else setSaveError(true)
        }}>
          <LabeledInput label="Prototype URL" insetLabel autoFocus inputMode="url" placeholder="https://example.com/prototype" value={prototypeUrl} maxLength={1000} errorMessage={urlError ? 'Enter a valid prototype URL.' : undefined} onChange={event => { setPrototypeUrl(event.target.value); setUrlError(false) }} />
          {saveError && <p className="research-error" role="alert">Could not save the link. Try again.</p>}
          <DialogFooter><Button type="button" variant="outline" className="research-dialog-outline" disabled={busy} onClick={() => setEditingLink(false)}>Cancel</Button><Button type="submit" disabled={busy || !prototypeUrl.trim()}>Save</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={sharing} onOpenChange={setSharing}>
      <DialogContent className="research-note-dialog"><DialogHeader><DialogTitle>Share project</DialogTitle><DialogDescription>Copy a link to this project page.</DialogDescription></DialogHeader>
        <LabeledInput label="Page link" insetLabel readOnly value={shareUrl.href} onFocus={event => event.currentTarget.select()} />
        <DialogFooter><Button onClick={async () => { try { await navigator.clipboard.writeText(shareUrl.href); setCopied(true); setCopyError(false) } catch { setCopyError(true) } }}>{copied ? 'Copied' : 'Copy link'}</Button></DialogFooter>
        {copyError && <p className="research-error" role="alert">Select and copy the link above.</p>}
      </DialogContent>
    </Dialog>
  </>
}

function FolderSessions({ sessions, onOpenSession }: { sessions: Session[]; onOpenSession: (id: string) => void }) {
  return sessions.length ? <div className="research-folder-sessions">{orderSessions(sessions).map(session => <Button key={session.id} variant="ghost" className="research-folder-session" onClick={() => onOpenSession(session.id)}>
      <span className="research-folder-session-name">{session.name || 'Unnamed'}{session.createdAt && <small className="research-muted">{new Date(session.createdAt).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>}</span>
    </Button>)}</div> : <p className="research-muted">No sessions yet. Start the first one to begin the study.</p>
}

export default function ResearchHome({ folders, sessions, folder, busy, connected, moderatorKey, rootRef, onOpenFolder, onOpenSession, onCreateFolder, onUpdateFolder, onDeleteFolder, onDeleteSession, onDeleteScreenshot, onCreateSession, onDownload, onChangeHypothesisResult }: { folders: PrototypeFolder[]; sessions: Session[]; folder?: PrototypeFolder; busy: boolean; connected: boolean; moderatorKey: string; rootRef?: Ref<HTMLDivElement>; onOpenFolder: (id: string) => void; onOpenSession: (id: string) => void; onCreateFolder: (input: NewFolder, mediaFiles: HypothesisMediaFile[]) => Promise<boolean>; onUpdateFolder: (id: string, details: FolderUpdate, files?: HypothesisMediaFile[]) => Promise<boolean>; onDeleteFolder: (id: string) => Promise<boolean>; onDeleteSession: (id: string) => Promise<boolean>; onDeleteScreenshot: (sessionId: string, screenshotId: string) => Promise<boolean>; onCreateSession: () => void; onDownload: (folderId: string) => void; onChangeHypothesisResult: ChangeHypothesisResult }) {
  const homeElementRef = useRef<HTMLDivElement | null>(null)
  const homeNavigationBusy = useRef(false)
  const [creatingFolder, setCreatingFolder] = useState(() => new URLSearchParams(window.location.search).has('new-project'))
  const [showCreateErrors, setShowCreateErrors] = useState(false)
  const [folderDialogOpen, setFolderDialogOpen] = useState(false)
  const [folderName, setFolderName] = useState('')
  const [folderNameError, setFolderNameError] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [showAllSessions, setShowAllSessions] = useState(false)
  const [projectView, setProjectView] = useState<ProjectView>('all')
  const [hoveredView, setHoveredView] = useState<{ id: ProjectView; top: number; height: number; visible: boolean; moving: boolean } | null>(null)
  const [newFolder, setNewFolder] = useState<NewFolder>({ name: '', prototypeUrl: '', description: '', task: '', hypotheses: [newHypothesis()] })
  const [mediaFiles, setMediaFiles] = useState<HypothesisMediaFile[]>([])
  const folderSessions = sessions.filter(session => session.folderId === folder?.id)
  // Pulse is temporarily hidden from the project list.
  const projectEntries = folders.filter(item => item.id !== 'accounting-risks').map(item => {
    const tested = sessions.filter(session => session.folderId === item.id && session.startedAt)
    const lastActivity = Math.max(item.createdAt, ...tested.map(session => session.createdAt ?? session.startedAt ?? 0))
    return { folder: item, tested, lastActivity }
  })
  const dateInviteIndex = projectEntries.findIndex(item => item.folder.id === 'tax-savings')
  const accountingIndex = projectEntries.findIndex(item => item.folder.id === 'outsourcing')
  if (dateInviteIndex > accountingIndex && accountingIndex >= 0) {
    [projectEntries[accountingIndex], projectEntries[dateInviteIndex]] = [projectEntries[dateInviteIndex], projectEntries[accountingIndex]]
  }
  const recentCutoff = Date.now() - 14 * 24 * 60 * 60 * 1000
  const projectViews: { id: ProjectView; label: string }[] = [
    { id: 'all', label: 'All projects' },
    { id: 'recent', label: 'Online accounting' },
    { id: 'empty', label: 'Wallet' },
  ]
  const visibleProjects = projectEntries.filter(item => projectView === 'all' || (projectView === 'recent' && item.lastActivity >= recentCutoff) || (projectView === 'empty' && item.tested.length === 0))
  useLayoutEffect(() => {
    const url = new URL(window.location.href)
    if (!url.searchParams.has('new-project')) return
    url.searchParams.delete('new-project')
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }, [])
  const setHomeElement = (node: HTMLDivElement | null) => {
    homeElementRef.current = node
    if (typeof rootRef === 'function') rootRef(node)
    else if (rootRef) rootRef.current = node
  }
  function transitionHome(update: () => void, enterSelectors: string[], focusSelector: string) {
    return transitionResearchView({
      busy: homeNavigationBusy,
      source: () => homeElementRef.current ? [homeElementRef.current] : [],
      destination: () => homeElementRef.current,
      update,
      enterSelectors,
      focusSelector,
    })
  }
  function navigateCreateView(open: boolean) {
    if (creatingFolder === open) return
    return transitionHome(
      () => { setShowCreateErrors(false); setCreatingFolder(open) },
      ['.research-home-title h1', '.research-folder-launch-primary'],
      open ? '.research-back' : '.research-folder-card, .research-folder-launch-primary',
    )
  }
  function navigateSessionsView(open: boolean) {
    if (showAllSessions === open) return
    return transitionHome(
      () => setShowAllSessions(open),
      open
        ? ['.research-home-title h1', '.research-folder-corner-action']
        : ['.research-home-title h1', '.research-folder-launch-delete', '.research-folder-launch-primary'],
      open ? '.research-back' : '.research-results-toolbar-actions button',
    )
  }
  return <div ref={setHomeElement} className={`research-home${folder ? ' research-home--folder' : ' research-home--index'}`}>
    {folder ? showAllSessions ? <>
      <Button variant="ghost" size="icon" className="research-back" aria-label="Back to Prototype" title="Back to Prototype" onClick={() => void navigateSessionsView(false)}><ArrowLeft aria-hidden="true" /></Button>
      <div className="research-home-title research-home-title--all-sessions"><div><h1>All Sessions</h1><p className="research-eyebrow">{nbsp(folder.name)}</p></div><Button variant="secondary" size="icon-lg" className="research-folder-corner-action" aria-label="Download Results JSON" title="Download Results JSON" disabled={!folderSessions.length || busy} onClick={() => onDownload(folder.id)}><Download aria-hidden="true" /></Button></div>
      <FolderSessions sessions={folderSessions} onOpenSession={onOpenSession} />
    </> : <>
      <FolderDescription key={folder.id} folder={folder} busy={busy} onUpdate={details => onUpdateFolder(folder.id, details)} onDelete={() => setDeleteOpen(true)} heading={
        <div className="research-folder-heading">
          <Button variant="ghost" size="icon" className="research-back" aria-label="All Prototypes" title="All Prototypes" onClick={() => { setShowAllSessions(false); onOpenFolder('') }}><ArrowLeft aria-hidden="true" /></Button>
          <h1 aria-label={folder.name}><InlineProjectField key={folder.id} label="Project name" value={folder.name} maxLength={100} busy={busy} onSave={name => onUpdateFolder(folder.id, { name })} /></h1>
        </div>
      } />
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete Prototype?</AlertDialogTitle><AlertDialogDescription>«{folder.name}» and all sessions ({folderSessions.length}), notes and screenshots will be permanently deleted.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel className="research-dialog-outline" disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={() => void onDeleteFolder(folder.id).then(ok => { if (ok) setDeleteOpen(false) })}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <div className="research-results-section">
        <div className="research-results-toolbar"><h2>Results</h2>{folderSessions.length > 0 && <div className="research-results-toolbar-actions"><Button variant="secondary" onClick={() => void navigateSessionsView(true)}>All Sessions</Button><Button variant="secondary" size="icon" aria-label="Download Results JSON" title="Download Results JSON" disabled={busy} onClick={() => onDownload(folder.id)}><Download aria-hidden="true" /></Button></div>}</div>
        <HypothesisResults onChangeHypothesisResult={onChangeHypothesisResult} onAddScreenshot={(hypothesisId, file) => onUpdateFolder(folder.id, {}, [{ hypothesisId, file }])} onReplaceScreenshot={(media, file) => {
          if (!media.hypothesisId) return Promise.resolve(false)
          return onUpdateFolder(folder.id, { replaceMediaId: media.id }, [{ hypothesisId: media.hypothesisId, file }])
        }} key={folder.id} hypotheses={folder.hypotheses} sessions={folderSessions} folderId={folder.id} folderMedia={folder.media || []} busy={busy} moderatorKey={moderatorKey} onDeleteScreenshot={onDeleteScreenshot} onOpenSession={onOpenSession} onDeleteSession={onDeleteSession} onAddHypothesis={(hypothesis, files) => onUpdateFolder(folder.id, { hypotheses: [...folder.hypotheses, hypothesis] }, files.map(file => ({ hypothesisId: hypothesis.id, file })))} onUpdateHypothesis={(id, text, files, original) => {
          const media = files.map(file => ({ hypothesisId: id, file }))
          if (text === original) return onUpdateFolder(folder.id, {}, media)
          if (folder.hypotheses.find(item => item.id === id)?.text !== original) return Promise.resolve(false)
          const hypotheses = folder.hypotheses.map(item => item.id === id ? { ...item, text } : item)
          return onUpdateFolder(folder.id, { hypotheses }, media)
        }} onDeleteHypothesis={id => onUpdateFolder(folder.id, { hypotheses: folder.hypotheses.filter(item => item.id !== id) })} />
      </div>
      <div className="research-folder-launch-preview">
        <div className="research-folder-launch-row"><div className="research-folder-launch"><Button className="research-folder-launch-primary" disabled={busy || !connected || (folder.mode === 'manual' && !folder.prototypeUrl)} onClick={() => void onCreateSession()}>Start Session</Button></div></div>
      </div>
    </> : <>
      {creatingFolder && <Button variant="ghost" size="icon" className="research-back" aria-label="Back to Projects" title="Back to Projects" onClick={() => void navigateCreateView(false)}><ArrowLeft aria-hidden="true" /></Button>}
      {creatingFolder && <div className="research-home-title"><h1>New Project</h1></div>}
      {creatingFolder && <form id="research-create-project-form" className="research-folder-create" noValidate onSubmit={event => { event.preventDefault(); setShowCreateErrors(true); if (!newFolder.name.trim()) { document.getElementById('research-prototype-name')?.focus(); return } if (!validPrototypeUrl(newFolder.prototypeUrl.trim())) { document.getElementById('research-prototype-url')?.focus(); return } const emptyAttached = newFolder.hypotheses.find(item => !item.text.trim() && mediaFiles.some(media => media.hypothesisId === item.id)); if (emptyAttached) { document.getElementById(`research-hypothesis-h${newFolder.hypotheses.indexOf(emptyAttached) + 1}`)?.focus(); return } void onCreateFolder(newFolder, mediaFiles).then(ok => { if (ok) { setNewFolder({ name: '', prototypeUrl: '', description: '', task: '', hypotheses: [newHypothesis()] }); setMediaFiles([]); setShowCreateErrors(false); setCreatingFolder(false) } }) }}>
        <div className="research-project-fields">
          <LabeledInput label="Prototype Name" insetLabel placeholder="Checkout flow" value={newFolder.name} maxLength={100} required errorMessage={showCreateErrors && !newFolder.name.trim() ? 'Enter a prototype name.' : undefined} onChange={event => setNewFolder({ ...newFolder, name: event.target.value })} />
          <LabeledInput label="Prototype URL" insetLabel type="url" placeholder="https://example.com/prototype" value={newFolder.prototypeUrl} required errorMessage={showCreateErrors && !validPrototypeUrl(newFolder.prototypeUrl.trim()) ? newFolder.prototypeUrl.trim() ? 'Enter a valid URL.' : 'Enter a prototype URL.' : undefined} onChange={event => setNewFolder({ ...newFolder, prototypeUrl: event.target.value })} />
          <LabeledTextarea label="Participant task" insetLabel placeholder="Find a product and complete checkout" value={newFolder.task} maxLength={1000} onChange={event => setNewFolder({ ...newFolder, task: event.target.value })} />
        </div>
        <HypothesisFields hypotheses={newFolder.hypotheses} mediaFiles={mediaFiles} showErrors={showCreateErrors} onMediaChange={setMediaFiles} onChange={hypotheses => setNewFolder({ ...newFolder, hypotheses })} />
      </form>}
      {!creatingFolder && <div className="research-index-layout">
        <div className="research-index-filters">
          <FolderViewsHeading addControl={<button type="button" className="research-views-add" aria-label="Create new folder" title="Create new folder" onClick={() => setFolderDialogOpen(true)}><Plus size={16} aria-hidden="true" /></button>} />
          <nav className={`research-index-filter-options${hoveredView?.visible && hoveredView.id !== projectView ? ' has-other-hover' : ''}`} aria-label="Project views" onPointerLeave={() => setHoveredView(previous => previous && { ...previous, visible: false, moving: false })}>
            <span className={`research-index-filter-hover${hoveredView?.visible ? ' is-visible' : ''}${hoveredView?.moving ? ' is-moving' : ''}`} style={{ transform: `translateY(${hoveredView?.top ?? 0}px)`, height: hoveredView?.height ?? 0 }} aria-hidden="true" />
            {projectViews.map(view => <button key={view.id} type="button" aria-pressed={projectView === view.id} className={`research-index-filter-view${projectView === view.id ? ' is-selected' : ''}`} onPointerEnter={event => { if (event.pointerType !== 'touch') { const { offsetTop: top, offsetHeight: height } = event.currentTarget; setHoveredView(previous => ({ id: view.id, top, height, visible: true, moving: Boolean(previous?.visible) })) } }} onClick={() => setProjectView(view.id)}>{view.label}</button>)}
          </nav>
        </div>
        <div className="research-home-title"><h1>Your prototypes</h1></div>
        {visibleProjects.length ? <div className="research-folder-grid research-folder-grid--visual">{visibleProjects.map(({ folder: item, tested }) => <PrototypeCard key={item.id} folder={item} tested={tested} onOpen={() => { setShowAllSessions(false); onOpenFolder(item.id) }} />)}</div> : <div className="research-index-empty"><p>{projectEntries.length ? 'No projects in this view.' : 'No projects yet.'}</p>{projectEntries.length > 0 && <button type="button" onClick={() => setProjectView('all')}>Show all projects</button>}</div>}
      </div>}
      <Dialog open={folderDialogOpen} onOpenChange={open => { if (busy) return; setFolderDialogOpen(open); if (!open) { setFolderName(''); setFolderNameError(false) } }}>
        <DialogContent className="research-create-folder-dialog">
          <DialogHeader><DialogTitle>New Folder</DialogTitle></DialogHeader>
          <form noValidate onSubmit={event => { event.preventDefault(); const name = folderName.trim(); if (!name) { setFolderNameError(true); document.getElementById('research-folder-name')?.focus(); return } void onCreateFolder({ name, prototypeUrl: '', description: '', task: '', hypotheses: [] }, []).then(ok => { if (ok) { setFolderDialogOpen(false); setFolderName(''); setFolderNameError(false) } }) }}>
            <LabeledInput label="Folder Name" insetLabel placeholder="Enter folder name" value={folderName} maxLength={100} autoFocus required errorMessage={folderNameError ? 'Enter a folder name.' : undefined} onChange={event => { setFolderName(event.target.value); setFolderNameError(false) }} />
            <DialogFooter><Button type="button" variant="outline" className="research-dialog-outline" onClick={() => setFolderDialogOpen(false)} disabled={busy}>Cancel</Button><Button type="submit" disabled={busy}>Create Folder</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <div className="research-folder-launch-preview research-create-folder-action">
        <div className="research-folder-launch-row"><div className="research-folder-launch">{creatingFolder ? <Button key="submit-project" className="research-folder-launch-primary" type="submit" form="research-create-project-form" disabled={busy}>Create</Button> : <Button key="open-project" type="button" className="research-folder-launch-primary" onClick={() => void navigateCreateView(true)}>Create Project</Button>}</div></div>
      </div>
    </>}
  </div>
}
