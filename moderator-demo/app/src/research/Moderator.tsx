import { type ReactNode, useEffect, useRef, useState } from 'react'
import { ArrowLeft, CircleUserRound, House, LogOut, Settings, Trash2 } from 'lucide-react'
import { Button } from '@shadcn/components/ui/button'
import { Card } from '@shadcn/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@shadcn/components/ui/dialog'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@shadcn/components/ui/alert-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@shadcn/components/ui/dropdown-menu'
import { LabeledInput, LabeledTextarea } from './ResearchFields'
import ResearchToast from './ResearchToast'
import { maxPrototypeImageBytes, maxPrototypeImages, maxProjectImages, type HypothesisMediaFile } from './PrototypeMediaUpload'
import '../../shadcn-prototypes/src/index.css'
import { labels, type Note, type PrototypeFolder, type Session } from './types'
import RespondentNotesCard from './RespondentNotesCard'
import ResearchHome from './ResearchHome'
import { transitionResearchView } from './ResearchViewTransition'
import SessionHypotheses from './SessionHypotheses'
import SessionWrapUp from './SessionWrapUp'
import type { HypothesisResult } from './HypothesisReviewList'
import HypothesisPreview from './HypothesisPreview'
import './Moderator.css'
import logo from './assets/logo.svg'
const time = (n: number) => new Date(n).toLocaleTimeString('en-US')
function loadKey() {
  const hash = new URLSearchParams(location.hash.slice(1)); const key = hash.get('key')
  if (key) { localStorage.setItem('ux-moderator-key', key); history.replaceState(history.state, '', location.pathname + location.search) }
  return key || localStorage.getItem('ux-moderator-key') || ''
}

function HypothesisNotesCell({ notes, hypothesisId, canAdd, busy, onSave }: { notes: Note[]; hypothesisId: string; canAdd: boolean; busy: boolean; onSave: (hypothesisId: string, text: string, noteId?: string) => Promise<boolean> }) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null)
  const [showError, setShowError] = useState(false)
  return <div className="research-assessment-notes-cell">
    {notes.map(note => canAdd
      ? <button key={note.id} type="button" className="research-assessment-note research-assessment-note-edit" aria-label={`Edit note: ${note.text}`} onClick={() => { setEditingNoteId(note.id); setDraft(note.text); setOpen(true) }}>{note.text}</button>
      : <p key={note.id} className="research-assessment-note">{note.text}</p>)}
    {canAdd && <>
      {notes.length === 0 && <button type="button" className="research-result research-result--unassessed research-assessment-note-trigger" onClick={() => { setEditingNoteId(null); setDraft(''); setOpen(true) }}>Add Note</button>}
      <Dialog open={open} onOpenChange={next => { if (busy) return; setOpen(next); if (!next) { setDraft(''); setEditingNoteId(null); setShowError(false) } }}>
        <DialogContent className="research-note-dialog">
          <DialogHeader><DialogTitle>{editingNoteId ? 'Edit Note' : 'Add Note'}</DialogTitle></DialogHeader>
          <form className="research-assessment-note-dialog-form" onSubmit={event => { event.preventDefault(); if (!draft.trim()) { setShowError(true); return } void onSave(hypothesisId, draft.trim(), editingNoteId ?? undefined).then(ok => { if (ok) { setDraft(''); setEditingNoteId(null); setShowError(false); setOpen(false) } }) }}>
            <LabeledTextarea id={`research-hypothesis-note-${hypothesisId}`} label="Note" insetLabel value={draft} maxLength={4000} autoFocus errorMessage={showError ? 'Enter a note.' : undefined} onChange={event => { setDraft(event.target.value); if (event.target.value.trim()) setShowError(false) }} placeholder="What did you observe?" />
            <DialogFooter><Button type="submit" disabled={busy}>Save Note</Button></DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>}
  </div>
}

export default function Moderator() {
  const [key, setKey] = useState(loadKey)
  const [loginOpen, setLoginOpen] = useState(false)
  const [homeNavigationKey, setHomeNavigationKey] = useState(0)
  const [loginKey, setLoginKey] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)
  const [sessions, setSessions] = useState<Session[]>([])
  const [folders, setFolders] = useState<PrototypeFolder[]>([])
  const [folderId, setFolderId] = useState(() => new URLSearchParams(location.search).get('project') || '')
  const homeRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const homeNavigationBusy = useRef(false)
  const openingNewProject = useRef(new URLSearchParams(window.location.search).has('new-project'))
  const [selected, setSelected] = useState(() => openingNewProject.current || new URLSearchParams(location.search).has('project') ? '' : localStorage.getItem('ux-current-session') || '')
  const [viewingResults, setViewingResults] = useState(false)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [respondentNotes, setRespondentNotes] = useState('')
  const [error, setError] = useState('')
  const [toastMessage, setToastMessage] = useState<{ id: string; title: string; description?: string } | null>(null)
  const [connected, setConnected] = useState(false)
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState('')
  const [noteEventId, setNoteEventId] = useState<string | null>(null)
  const [draftId, setDraftId] = useState(() => crypto.randomUUID())
  const noteSaveQueue = useRef<Promise<unknown>>(Promise.resolve())
  const [noteDialogOpen, setNoteDialogOpen] = useState(false)
  const [startDialogOpen, setStartDialogOpen] = useState(false)
  const [deleteSessionOpen, setDeleteSessionOpen] = useState(false)
  const [pendingSessionId, setPendingSessionId] = useState<string | null>(null)
  const [hypothesesOpen, setHypothesesOpen] = useState(false)
  const [reviewHypotheses, setReviewHypotheses] = useState(false)
  const [activeHypothesisId, setActiveHypothesisId] = useState('')
  const [assessmentAnimationKey, setAssessmentAnimationKey] = useState('')
  const [manualAction, setManualAction] = useState('')
  const session = sessions.find(s => s.id === selected)
  const folder = folders.find(item => item.id === (session?.folderId || folderId))
  const noteHypothesisId = folder?.hypotheses.some(item => item.id === activeHypothesisId) ? activeHypothesisId : folder?.hypotheses[0]?.id || ''
  const showToast = (title: string, description?: string) => setToastMessage({ id: crypto.randomUUID(), title, description })
  useEffect(() => {
    if (!toastMessage) return
    const timeout = window.setTimeout(() => setToastMessage(null), 5000)
    return () => window.clearTimeout(timeout)
  }, [toastMessage])
  useEffect(() => {
    const previousTitle = document.title
    const previousLanguage = document.documentElement.lang
    document.title = 'Testes — UX Research'
    document.documentElement.lang = 'en'
    return () => { document.title = previousTitle; document.documentElement.lang = previousLanguage }
  }, [])
  useEffect(() => {
    if (selected) localStorage.setItem('ux-current-session', selected)
    else localStorage.removeItem('ux-current-session')
  }, [selected])
  useEffect(() => {
    const url = new URL(window.location.href)
    if (folderId) url.searchParams.set('project', folderId)
    else url.searchParams.delete('project')
    history.replaceState(history.state, '', url.pathname + url.search + url.hash)
  }, [folderId])
  async function api(path = '', body?: object, method?: 'DELETE') {
    const r = await fetch('/api/research' + path, { method: method || (body ? 'POST' : 'GET'), signal: AbortSignal.timeout(path === '/folders' && body ? 30000 : 5000), headers: { Authorization: `Bearer ${key}`, ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) })
    if (!r.headers.get('content-type')?.includes('application/json')) throw new Error('Run npm run pilot and open the link shown in the terminal.')
    const data = await r.json(); if (!r.ok) throw new Error(data.error || 'Save error'); return data
  }
  async function refresh() { const [all, allFolders] = await Promise.all([api(), api('/folders')]); setSessions(all); setFolders(allFolders); setConnected(true); return all }
  useEffect(() => {
    if (!key) return
    let cancelled = false; let timer: ReturnType<typeof setTimeout>
    let firstPoll = true
    async function poll() {
      try { const all = await api(); const allFolders = firstPoll ? await api('/folders') : null; if (!cancelled) { setSessions(all); if (allFolders) setFolders(allFolders); setConnected(true); if (firstPoll && !openingNewProject.current && !new URLSearchParams(location.search).has('project') && !localStorage.getItem('ux-current-session')) setSelected(all.find((s: Session) => s.status === 'running')?.id || '') } }
      catch { if (!cancelled) setConnected(false) }
      firstPoll = false
      if (!cancelled) timer = setTimeout(poll, 800)
    }
    void poll(); return () => { cancelled = true; clearTimeout(timer) }
  }, [key])
  useEffect(() => {
    if (!selected) return
    const draft = JSON.parse(localStorage.getItem('ux-draft-' + selected) || 'null')
    setText(draft?.text || ''); setNoteEventId(draft?.eventId || null); setDraftId(draft?.id || crypto.randomUUID()); setSaved('')
    setActiveHypothesisId(localStorage.getItem('ux-active-hypothesis-' + selected) || '')
    setAssessmentAnimationKey('')
    setReviewHypotheses(false)
    setNoteDialogOpen(false)
  }, [selected])
  function selectActiveHypothesis(id: string) {
    setActiveHypothesisId(id)
    localStorage.setItem('ux-active-hypothesis-' + selected, id)
  }
  async function assessHypothesis(id: string, result: 'confirmed' | 'rejected') {
    if (!session || !folder) return
    const saved = await action(async () => { await api(`/${session.id}/hypotheses`, { hypothesisId: id, result }); await refresh() })
    if (saved) {
      const index = folder.hypotheses.findIndex(item => item.id === id)
      const following = [...folder.hypotheses.slice(index + 1), ...folder.hypotheses.slice(0, index)]
      const next = following.find(item => !session.hypothesisResults?.[item.id])
      if (next) selectActiveHypothesis(next.id)
      setReviewHypotheses(false)
      setAssessmentAnimationKey(crypto.randomUUID())
    }
  }
  async function changeHypothesisResult(id: string, result: HypothesisResult) {
    if (!session) return
    const saved = await action(async () => { await api(`/${session.id}/hypotheses`, { hypothesisId: id, result }); await refresh() })
    if (saved && result === 'unassessed') {
      selectActiveHypothesis(id)
      setHypothesesOpen(true)
      setReviewHypotheses(false)
    }
  }
  async function finishTask() {
    if (!session) return
    await action(async () => {
      await api(`/${session.id}/notes`, { id: draftId, text, kind: 'note', ...(noteEventId ? { eventId: noteEventId } : {}), ...(noteHypothesisId ? { hypothesisId: noteHypothesisId } : {}) })
      localStorage.removeItem('ux-draft-' + session.id)
      await api(`/${session.id}/finish`, {})
      await refresh()
    })
  }
  useEffect(() => { if (session) setName(session.name || '') }, [session?.id, session?.name])
  useEffect(() => {
    if (session?.status !== 'waiting' || viewingResults) return
    setFolderId(session.folderId)
    setPendingSessionId(session.id)
    setName(session.name || '')
    setSelected('')
    setStartDialogOpen(true)
  }, [session?.id, session?.status, viewingResults])
  useEffect(() => {
    if (!session || (session.status !== 'finished' && session.status !== 'closed')) return
    setRespondentNotes(session.status === 'closed' ? session.respondentNotes ?? '' : localStorage.getItem(`ux-respondent-notes-draft-${session.id}`) ?? session.respondentNotes ?? '')
  }, [session?.id, session?.status])
  function editDraft(value: string) {
    setText(value); setSaved('')
    localStorage.setItem('ux-draft-' + selected, JSON.stringify({ text: value, eventId: noteEventId, id: draftId }))
  }
  useEffect(() => {
    if (!session || (session.status !== 'waiting' && session.status !== 'running')) return
    const storedDraft = localStorage.getItem('ux-draft-' + session.id)
    if (!storedDraft) return
    const draft = JSON.parse(storedDraft)
    if (draft.id !== draftId || draft.text !== text) return
    const sessionId = session.id
    const noteId = draftId
    const noteText = text
    const eventId = noteEventId
    const timer = setTimeout(() => {
      setSaved('Saving…')
      noteSaveQueue.current = noteSaveQueue.current.catch(() => {}).then(async () => {
        await api(`/${sessionId}/notes`, { id: noteId, text: noteText, kind: 'note', ...(eventId ? { eventId } : {}), ...(noteHypothesisId ? { hypothesisId: noteHypothesisId } : {}) })
        const current = JSON.parse(localStorage.getItem('ux-draft-' + sessionId) || 'null')
        if (current?.id === noteId && current?.text === noteText && localStorage.getItem('ux-current-session') === sessionId) setSaved(noteText.trim() ? 'Note saved' : 'Note deleted')
      }).catch(() => {
        if (localStorage.getItem('ux-current-session') === sessionId) setSaved('Could not save note')
      })
    }, 700)
    return () => clearTimeout(timer)
  }, [session?.id, session?.status, text, draftId, noteEventId, noteHypothesisId])
  async function saveNote() {
    if (!session) return
    await api(`/${session.id}/notes`, { id: draftId, text, kind: 'note', ...(noteEventId ? { eventId: noteEventId } : {}), ...(noteHypothesisId ? { hypothesisId: noteHypothesisId } : {}) })
    localStorage.removeItem('ux-draft-' + selected)
    setText(''); setNoteEventId(null); setDraftId(crypto.randomUUID()); setSaved('Note saved')
    setNoteDialogOpen(false)
    await refresh()
  }
  async function saveHypothesisNote(hypothesisId: string, noteText: string, noteId?: string) {
    if (!session) return false
    return action(async () => {
      await api(`/${session.id}/notes`, { id: noteId ?? crypto.randomUUID(), text: noteText, kind: 'note', hypothesisId })
      await refresh()
    })
  }
  function selectNoteStep(eventId: string) {
    setNoteEventId(eventId)
    localStorage.setItem('ux-draft-' + selected, JSON.stringify({ text, eventId, id: draftId }))
    setNoteDialogOpen(true)
  }
  async function action(run: () => Promise<void>): Promise<boolean> { setBusy(true); setError(''); try { await run(); return true } catch (e) { setError((e as Error).message); return false } finally { setBusy(false) } }
  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const candidate = loginKey.trim()
    if (!candidate) return
    setLoginBusy(true); setLoginError('')
    try {
      const response = await fetch('/api/research/folders', { headers: { Authorization: `Bearer ${candidate}` }, signal: AbortSignal.timeout(5000) })
      if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Run npm run pilot.')
      if (!response.ok) throw new Error(response.status === 403 ? 'Invalid access key' : 'Could not sign in')
      const availableFolders = await response.json() as PrototypeFolder[]
      localStorage.setItem('ux-moderator-key', candidate)
      setKey(candidate); setFolders(availableFolders); setConnected(true)
      setLoginKey(''); setLoginOpen(false)
    } catch (e) { setLoginError((e as Error).message) }
    finally { setLoginBusy(false) }
  }
  function signOut() {
    localStorage.removeItem('ux-moderator-key')
    localStorage.removeItem('ux-current-session')
    setKey(''); setConnected(false); setSessions([]); setFolders([]); setFolderId(''); setSelected(''); setError('')
  }
  async function readHypothesisImages(files: HypothesisMediaFile[]) {
    return await Promise.all(files.map(({ hypothesisId, file }) => new Promise<{ hypothesisId: string; name: string; dataUrl: string }>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve({ hypothesisId, name: file.name, dataUrl: String(reader.result) })
        reader.onerror = () => reject(new Error(`Could not read ${file.name}`))
        reader.readAsDataURL(file)
      })))
  }
  async function createFolder(input: { name: string; prototypeUrl: string; description: string; task: string; hypotheses: PrototypeFolder['hypotheses'] }, files: HypothesisMediaFile[]) {
    return action(async () => {
      if (files.length > maxProjectImages || input.hypotheses.some(item => files.filter(media => media.hypothesisId === item.id).length > maxPrototypeImages) || files.some(({ hypothesisId, file }) => !input.hypotheses.some(item => item.id === hypothesisId && item.text.trim()) || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || !file.size || file.size > maxPrototypeImageBytes)) throw new Error('Check the selected screenshots and hypotheses.')
      const media = await readHypothesisImages(files)
      const created = await api('/folders', { ...input, media }) as PrototypeFolder
      await refresh(); await openFolder(created.id); showToast('Project created', `“${created.name}” is ready.`)
    })
  }
  async function changeProjectHypothesisResult(sessionId: string, hypothesisId: string, result: HypothesisResult) {
    return action(async () => {
      const updated = await api(`/${sessionId}/hypotheses`, { hypothesisId, result }) as Session
      setSessions(current => current.map(item => item.id === sessionId ? updated : item))
    })
  }
  async function updateFolder(id: string, details: Partial<Pick<PrototypeFolder, 'name' | 'prototypeUrl' | 'description' | 'task' | 'hypotheses'>> & { replaceMediaId?: string }, files: HypothesisMediaFile[] = []) {
    return action(async () => {
      const media = await readHypothesisImages(files)
      const expected = folders.find(item => item.id === id)?.hypotheses
      const updated = await api(`/folders/${id}`, {
        ...details,
        ...(details.hypotheses ? { expectedHypotheses: expected } : {}),
        ...(media.length ? { media } : {}),
      }) as PrototypeFolder
      if (details.replaceMediaId) {
        const replacement = updated.media?.find(image => image.hypothesisId === files[0]?.hypothesisId && image.name === files[0]?.file.name && image.id !== details.replaceMediaId)
        if (!replacement || updated.media?.some(image => image.id === details.replaceMediaId)) {
          throw new Error('The server did not save the replacement image. Please try again.')
        }
        setFolders(current => current.map(project => project.id === id ? updated : project))
      } else {
        await refresh()
      }
    })
  }
  async function deleteFolder(id: string) {
    return action(async () => {
      await api(`/folders/${id}`, undefined, 'DELETE')
      for (const item of sessions.filter(session => session.folderId === id)) {
        localStorage.removeItem(`ux-draft-${item.id}`)
        localStorage.removeItem(`ux-respondent-notes-draft-${item.id}`)
      }
      setFolderId('')
      await refresh()
    })
  }
  async function deleteSession(id: string) {
    if (busy) return false
    return action(async () => {
      const current = await api(`/${id}`) as Session
      if (current.status === 'running') await api(`/${id}/finish`, {})
      await api(`/${id}`, undefined, 'DELETE')
      localStorage.removeItem(`ux-draft-${id}`)
      localStorage.removeItem(`ux-respondent-notes-draft-${id}`)
      localStorage.removeItem(`ux-active-hypothesis-${id}`)
      if (selected === id) setSelected('')
      await refresh()
    })
  }
  async function deleteScreenshot(sessionId: string, screenshotId: string) {
    return action(async () => {
      await api(`/${sessionId}/screenshots/${screenshotId}`, undefined, 'DELETE')
      await refresh()
    })
  }
  function createSession() { setPendingSessionId(null); setName(''); setStartDialogOpen(true) }
  async function startSession() {
    if (!folder || !name.trim()) return
    await action(async () => {
      let id = pendingSessionId
      if (id) {
        await api(`/${id}/name`, { name: name.trim() })
        await api(`/${id}/start`, {})
      } else {
        const created = await api('', { folderId: folder.id, name: name.trim(), start: true }) as Session
        id = created.id
      }
      await refresh()
      setStartDialogOpen(false)
      setPendingSessionId(null)
      await openSession(id, false, folder.id)
    })
  }
  function participantUrl(s: Session) {
    const source = folders.find(item => item.id === s.folderId)
    if (source?.mode === 'manual') return new URL(source.prototypeUrl, location.origin).href
    return `${location.origin}${import.meta.env.BASE_URL}home#research=${s.id}&participant=${s.participantToken}`
  }
  async function download(folderId: string) {
    const exportFolder = folders.find(item => item.id === folderId)
    if (!exportFolder) throw new Error('Prototype not found')
    const exportData = await Promise.all(sessions.filter(session => session.folderId === folderId).map(async ({ participantToken: _secret, ...s }) => ({ ...s, screenshots: await Promise.all((s.screenshots || []).map(async screenshot => {
      const response = await fetch(`/api/research/${s.id}/screenshots/${screenshot.id}`, { headers: { Authorization: `Bearer ${key}` } })
      if (!response.ok) throw new Error('Could not include screenshot in export')
      const blob = await response.blob()
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error('Could not read screenshot'))
        reader.readAsDataURL(blob)
      })
      return { ...screenshot, dataUrl }
    })) })))
    const url = URL.createObjectURL(new Blob([JSON.stringify({ folders: [exportFolder], sessions: exportData }, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a'); a.href = url; a.download = `ux-research-${folderId}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const activeStatus = session?.status === 'waiting' || session?.status === 'running'
  const active = activeStatus && !viewingResults
  const showResults = viewingResults || session?.status === 'finished' || session?.status === 'closed'
  const currentHypothesisId = folder?.hypotheses.some(item => item.id === activeHypothesisId) ? activeHypothesisId : folder?.hypotheses[0]?.id || ''
  const allHypothesesAssessed = !!folder?.hypotheses.length && folder.hypotheses.every(item => !!session?.hypothesisResults?.[item.id])
  const showTask = active && session?.status === 'running' && !!session.pendingTask
  const awaitingRespondent = active && !showTask && (session?.status === 'waiting' || (session?.status === 'running' && folder?.mode === 'instrumented' && !session.lastSeen))
  const showObservation = active && !showTask && !awaitingRespondent
  const showWrapUp = showObservation && session?.status === 'running' && allHypothesesAssessed
  const displayName = 'Eliza'
  async function openFolder(id: string) {
    if (id === folderId) return
    await transitionResearchView({
      busy: homeNavigationBusy,
      source: () => homeRef.current ? [homeRef.current] : [],
      destination: () => homeRef.current,
      update: () => setFolderId(id),
      enterSelectors: id
        ? ['.research-home-title h1', '.research-folder-launch-delete', '.research-folder-launch-primary', '.research-results-toolbar']
        : ['.research-home-title h1', '.research-folder-launch-primary'],
      focusSelector: id ? '.research-back' : '.research-folder-card',
    })
  }
  function mainSections() {
    return Array.from(mainRef.current?.children || []).filter((element): element is HTMLElement => element instanceof HTMLElement && !element.classList.contains('research-toast'))
  }
  async function openSession(id: string, results = true, targetFolderId = sessions.find(item => item.id === id)?.folderId) {
    if (!targetFolderId) return
    await transitionResearchView({
      busy: homeNavigationBusy,
      source: mainSections,
      destination: () => mainRef.current,
      update: () => { setViewingResults(results); setSelected(id); setFolderId(targetFolderId) },
      enterSelectors: ['.research-session-toolbar h1', '.research-test-status', '.research-open-start'],
      focusSelector: '.research-session-toolbar .research-back',
    })
  }
  async function returnFromSession(targetFolderId: string, resetHome = false) {
    await transitionResearchView({
      busy: homeNavigationBusy,
      source: mainSections,
      destination: () => mainRef.current,
      update: () => { setFolderId(targetFolderId); setSelected(''); setViewingResults(false); if (resetHome) { setHomeNavigationKey(previous => previous + 1); setStartDialogOpen(false) } },
      enterSelectors: targetFolderId
        ? ['.research-home-title h1', '.research-folder-launch-delete', '.research-folder-launch-primary']
        : ['.research-home-title h1', '.research-folder-launch-primary'],
      focusSelector: targetFolderId ? '.research-back' : '.research-folder-card',
    })
  }
  const frame = (content: ReactNode, className = '') => <div className="research-layout">
    <div className="research-workspace">
      <aside className="research-sidebar">
        <div className="research-sidebar-logo"><img src={logo} alt="Product logo" /></div>
        <nav aria-label="Main navigation">
          <button type="button" className="research-profile-trigger research-home-trigger" aria-label="Home" title="Home" onClick={() => void returnFromSession('', true)}>
            <span className="research-sidebar-icon" aria-hidden="true"><House size={26} /></span>
          </button>
        </nav>
        <div className="research-sidebar-account">
          <button type="button" className="research-profile-trigger research-settings-trigger" aria-label="Settings" disabled title="Settings (coming soon)">
            <span className="research-sidebar-icon" aria-hidden="true"><Settings size={26} /></span>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger className="research-profile-trigger" aria-label={`Profile${key && connected ? `: ${displayName}` : ''}`} title={key && connected ? `Profile: ${displayName}` : 'Profile'}>
              <span className="research-sidebar-icon" aria-hidden="true"><CircleUserRound size={26} /></span>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="research-profile-menu" align="start" side="top">
              <DropdownMenuItem onClick={() => { if (key && connected) signOut(); else { setLoginError(''); setLoginOpen(true) } }}>
                {key && connected && <LogOut size={18} aria-hidden="true" />}{key && connected ? 'Sign Out' : 'Sign In'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>
      <main ref={mainRef} className={`research${className ? ` ${className}` : ''}`}>{content}{toastMessage && <ResearchToast key={toastMessage.id} title={toastMessage.title} description={toastMessage.description} onDismiss={() => setToastMessage(null)} />}</main>
    </div>
    <Dialog open={startDialogOpen && Boolean(folder)} onOpenChange={open => { if (!busy) { setStartDialogOpen(open); if (!open) setPendingSessionId(null) } }}>
      <DialogContent className="research-start-dialog">
        <DialogHeader><DialogTitle>New Session</DialogTitle></DialogHeader>
        <form onSubmit={event => { event.preventDefault(); void startSession() }}>
          <LabeledInput label="Participant Name" insetLabel placeholder="For example, Anna or P01" value={name} maxLength={80} required onChange={event => setName(event.target.value)} />
          <DialogFooter><Button type="button" variant="outline" className="research-dialog-outline" disabled={busy} onClick={() => { setStartDialogOpen(false); setPendingSessionId(null) }}>Cancel</Button><Button type="submit" disabled={busy}>Start</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
      <DialogContent className="research-login-dialog">
        <DialogHeader><DialogTitle>Moderator Sign In</DialogTitle><DialogDescription>Enter the access key from the Moderator Dashboard link shown when the pilot starts.</DialogDescription></DialogHeader>
        <form onSubmit={event => void signIn(event)}><LabeledInput label="Access Key" type="password" autoComplete="off" value={loginKey} onChange={event => setLoginKey(event.target.value)} required />{loginError && <p className="research-error" role="alert">{loginError}</p>}<Button type="submit" disabled={loginBusy || !loginKey.trim()}>{loginBusy ? 'Checking…' : 'Sign In'}</Button></form>
      </DialogContent>
    </Dialog>
  </div>
  if (!key) return frame(<div className="research-login-prompt"><h1>Moderator Dashboard</h1><p className="research-muted">Sign in with the access key to view prototypes and sessions.</p></div>)
  if (!session) return frame(<>
    {error && <p className="research-error" role="alert">{error}</p>}
    <ResearchHome onChangeHypothesisResult={changeProjectHypothesisResult} key={homeNavigationKey} folders={folders} sessions={sessions} folder={folder} busy={busy} connected={connected} moderatorKey={key} rootRef={homeRef} onOpenFolder={id => void openFolder(id)} onOpenSession={id => void openSession(id)} onCreateFolder={createFolder} onUpdateFolder={updateFolder} onDeleteFolder={deleteFolder} onDeleteSession={deleteSession} onDeleteScreenshot={deleteScreenshot} onCreateSession={createSession} onDownload={folderId => void action(() => download(folderId))} />
  </>)
  return frame(<>
    {error && <p className="research-error" role="alert">{error}</p>}
    <div className="research-session-toolbar"><Button variant="ghost" size="icon" className="research-back" aria-label="Back to Prototype Folder" title="Back to Prototype Folder" onClick={() => void returnFromSession(session.folderId)}><ArrowLeft aria-hidden="true" /></Button>{active && session.status === 'running' && !!session.lastSeen && <span className="research-test-status" role="status"><span className="research-test-status-dot" aria-hidden="true" />Test in Progress</span>}{showResults && <div className="research-session-heading"><h1>Test Results</h1><p className="research-eyebrow">{session.name || 'Unnamed'}</p></div>}</div>
    {session.status !== 'running' && <Button variant="secondary" size="icon-lg" className="research-folder-corner-action research-folder-launch-delete" aria-label={`Delete session ${session.name || 'Unnamed'}`} title="Delete Session" disabled={busy} onClick={() => setDeleteSessionOpen(true)}><Trash2 aria-hidden="true" /></Button>}
    <AlertDialog open={session.status !== 'running' && deleteSessionOpen} onOpenChange={open => { if (!busy) setDeleteSessionOpen(open) }}><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete Session?</AlertDialogTitle><AlertDialogDescription>Session “{session.name || 'Unnamed'}” and all its results, notes, and screenshots will be permanently deleted.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel className="research-dialog-outline" disabled={busy}>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive" disabled={busy} onClick={() => void deleteSession(session.id).then(ok => { if (ok) setDeleteSessionOpen(false) })}>Delete Session</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>
    <div className={`research-grid${active ? ' research-grid--active' : ' research-grid--focused'}`}>
      <section className="research-main">
        {!session ? null : <>
          {active && session.status === 'waiting' && <Button className="research-open-start" onClick={() => setStartDialogOpen(true)}>Start Session</Button>}
          {showResults && <>
            <RespondentNotesCard session={session} value={respondentNotes} readOnly={activeStatus} onChange={value => {
              setRespondentNotes(value)
              if (value.trim() === (session.respondentNotes ?? '')) localStorage.removeItem(`ux-respondent-notes-draft-${session.id}`)
              else localStorage.setItem(`ux-respondent-notes-draft-${session.id}`, value)
            }} />
            {folder && folder.hypotheses.length > 0 && <section className="research-hypothesis-assessment"><div className="research-assessment-heading"><h2>Results</h2><p className="research-muted">Results recorded during testing</p></div><div className="research-results-matrix-card" role="region" aria-label="Hypothesis Results"><div className="research-results-matrix-scroll"><table className="research-results-matrix research-assessment-table"><thead><tr><th scope="col">Hypothesis</th><th scope="col">Result</th><th scope="col">Notes</th></tr></thead><tbody>{folder.hypotheses.map(item => { const result = session.hypothesisResults?.[item.id] || 'unassessed'; return <tr key={item.id}><th scope="row">{item.text}</th><td><span className={`research-result research-result--${result}`}>{result === 'confirmed' ? 'Confirmed' : result === 'rejected' ? 'Not confirmed' : 'Not Rated'}</span></td><td><HypothesisNotesCell notes={session.notes.filter(note => note.hypothesisId === item.id)} hypothesisId={item.id} canAdd={session.status !== 'waiting'} busy={busy} onSave={saveHypothesisNote} /></td></tr> })}{session.notes.some(note => !note.hypothesisId) && <tr><th scope="row" colSpan={2}>Session notes</th><td>{session.notes.filter(note => !note.hypothesisId).map(note => <p key={note.id} className="research-assessment-note">{note.text}</p>)}</td></tr>}</tbody></table></div></div></section>}
            
            {session.status === 'finished' && <div className="research-close-session"><Button className="research-folder-launch-primary" disabled={busy} onClick={() => { if (text.trim() && saved !== 'Note saved') { setNoteDialogOpen(true); return } void action(async () => { await api(`/${session.id}/close`, { respondentNotes }); localStorage.removeItem(`ux-respondent-notes-draft-${session.id}`); localStorage.removeItem(`ux-draft-${session.id}`); await refresh(); await returnFromSession('') }) }}>Finish Session</Button></div>}
            {session.status === 'closed' && <div className="research-close-session"><Button className="research-folder-launch-primary" onClick={() => void returnFromSession(session.folderId)}>New session</Button></div>}
          </>}
          {showTask && <Card className="research-panel research-task-intro">
            <h1>Participant task</h1>
            <p>{session.pendingTask}</p>
            <Button disabled={busy} onClick={() => void action(async () => { await api(`/${session.id}/acknowledge-task`, {}); await refresh() })}>Continue</Button>
          </Card>}
          {awaitingRespondent && <div className="research-connection" role="status"><span className="research-connection-dot" aria-hidden="true" /><div>
              <h2>{session.status === 'waiting' ? 'Session Has Not Started' : 'Participant Has Not Joined'}</h2>
              <p>{session.status === 'waiting' ? 'Enter a name and start the session in the open window.' : 'Share the prototype link with the participant. Their connection will appear here automatically.'}</p>
              <div className="research-connection-actions"><Button type="button" variant="secondary" disabled={busy} onClick={() => void action(async () => { await navigator.clipboard.writeText(participantUrl(session)); showToast('Link copied', 'Participant link is ready to share.') })}>Copy Link</Button></div>
            </div></div>}
          {showObservation && <section className="research-observation" aria-live="polite">
            {folder?.mode === 'instrumented' && <HypothesisPreview key={currentHypothesisId} session={session} hypothesisId={currentHypothesisId} moderatorKey={key} />}
            {!showWrapUp && <div className="research-session-note"><LabeledTextarea id="moderator-note" label="Moderator Note" insetLabel value={text} maxLength={4000} onChange={e => editDraft(e.target.value)} placeholder="What happened and what did the participant say?" />{text && <span className="research-muted" role="status">{saved || 'Saved Automatically'}</span>}</div>}
          </section>}
          {showObservation && folder?.mode === 'manual' && <Card className="research-panel"><h2>Add Customer Action</h2><form className="research-manual-action" onSubmit={event => { event.preventDefault(); if (!manualAction.trim()) return; void action(async () => { await api(`/${session.id}/manual-events`, { label: manualAction.trim() }); setManualAction(''); await refresh() }) }}><LabeledInput label="What did the participant do?" value={manualAction} maxLength={200} onChange={event => setManualAction(event.target.value)} placeholder="For example, opened chat" /><Button type="submit" disabled={busy || !manualAction.trim()}>Add Action</Button></form></Card>}
        </>}
      </section>
    </div>
    {showObservation && folder && (showWrapUp
      ? <SessionWrapUp note={text} saved={saved} busy={busy} hypotheses={folder.hypotheses} results={session.hypothesisResults || {}} reviewOpen={reviewHypotheses} onNoteChange={editDraft} onFinish={() => void finishTask()} onReviewChange={setReviewHypotheses} onChangeResult={(id, result) => void changeHypothesisResult(id, result)} />
      : <SessionHypotheses hypotheses={folder.hypotheses} activeId={currentHypothesisId} results={session.hypothesisResults || {}} busy={busy} expanded={hypothesesOpen} animationKey={assessmentAnimationKey} onSelect={id => { selectActiveHypothesis(id); setAssessmentAnimationKey(''); setHypothesesOpen(false) }} onAssess={(id, result) => void assessHypothesis(id, result)} onChangeResult={(id, result) => void changeHypothesisResult(id, result)} onToggleList={() => setHypothesesOpen(open => !open)} />)}
    <Dialog open={session?.status === 'finished' && noteDialogOpen} onOpenChange={setNoteDialogOpen}>
      <DialogContent className="research-note-dialog">
        <DialogHeader><DialogTitle>Add Note</DialogTitle></DialogHeader>
        {noteEventId && session && <p className="research-muted">For step: {session.events.find(e => e.id === noteEventId)?.target ? labels[session.events.find(e => e.id === noteEventId)!.target!] : labels[session.events.find(e => e.id === noteEventId)?.screen || ''] || 'Transition'}</p>}
        <LabeledTextarea id="moderator-note-dialog" label="Moderator Note" insetLabel value={text} maxLength={4000} onChange={e => editDraft(e.target.value)} placeholder="What happened and what did the participant say?" />
        <DialogFooter><Button variant="outline" className="research-dialog-outline" onClick={() => setNoteDialogOpen(false)}>Cancel</Button><Button disabled={busy || !text.trim()} onClick={() => void action(saveNote)}>Save Note</Button></DialogFooter>
        {text && <p className="research-muted" role="status">Draft saved in browser</p>}
      </DialogContent>
    </Dialog>
  </>, `research--focused${showObservation && folder?.hypotheses.length ? ' research--with-floating-hypothesis' : ''}${active && session.status === 'waiting' ? ' research--waiting' : ''}`)
}
