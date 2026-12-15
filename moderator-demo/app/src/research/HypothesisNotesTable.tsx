import { Button } from '@shadcn/components/ui/button'
import { Card } from '@shadcn/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shadcn/components/ui/table'
import { labels, type Hypothesis, type Note, type PrototypeFolder, type ResearchEvent, type Screenshot, type Session } from './types'
import ScreenshotAttachment from './ScreenshotAttachment'

type Step = { event: ResearchEvent; label: string; hasHypothesis: boolean }
const noteKind: Record<Note['kind'], string> = { note: 'Observation', quote: 'Quote', help: 'Help' }
const time = (n: number) => new Date(n).toLocaleTimeString('en-US')

function stepsFor(session: Session, folder?: PrototypeFolder): Step[] {
  const hasHypotheses = Boolean(folder?.hypotheses.length)
  const firstAction = session.events.find(event => event.type === 'click' || event.type === 'manual')
  return session.events.filter(event => event.type === 'click' || event.type === 'screen' || event.type === 'manual').map(event => ({
    event,
    label: event.type === 'manual' ? event.label || 'Action' : event.type === 'screen' ? `Opened screen «${labels[event.screen] || event.screen}»` : labels[event.target || ''] || 'Other Action',
    hasHypothesis: event.id === firstAction?.id && hasHypotheses,
  }))
}

function Hypotheses({ hypotheses, screenshots, sessionId, moderatorKey, onAddScreenshot }: { hypotheses: Hypothesis[]; screenshots: Screenshot[]; sessionId: string; moderatorKey: string; onAddScreenshot?: (kind: 'action' | 'hypothesis', targetId: string, file: File) => Promise<void> }) {
  return <ol className="research-table-hypotheses">{hypotheses.map((item, index) => <li key={item.id}><span>H{index + 1} · {item.text}</span><ScreenshotAttachment screenshots={screenshots.filter(screenshot => screenshot.kind === 'hypothesis' && screenshot.hypothesisId === item.id)} sessionId={sessionId} moderatorKey={moderatorKey} label={`Add screenshot for hypothesis H${index + 1}`} onUpload={onAddScreenshot && (file => onAddScreenshot('hypothesis', item.id, file))} /></li>)}</ol>
}

function Notes({ notes }: { notes: Note[] }) {
  return notes.length ? <ul className="research-table-notes">{notes.map(note => <li key={note.id}><span className="research-muted">{noteKind[note.kind]} · {time(note.at)}</span><p>{note.text}</p></li>)}</ul> : <span className="research-muted">No notes yet</span>
}

export default function HypothesisNotesTable({ session, folder, moderatorKey, onSelectStep, onAddScreenshot }: { session: Session; folder?: PrototypeFolder; moderatorKey: string; onSelectStep?: (event: ResearchEvent) => void; onAddScreenshot?: (kind: 'action' | 'hypothesis', targetId: string, file: File) => Promise<void> }) {
  const steps = stepsFor(session, folder)
  const screenshots = session.screenshots || []
  const stepIds = new Set(steps.map(step => step.event.id))
  const unlinked = session.notes.filter(note => !note.eventId || !stepIds.has(note.eventId))
  return <Card className="research-panel research-hypothesis-notes">
    <div><h2>Hypotheses and Customer Journey Notes</h2><p className="research-muted">Notes appear next to the action where they were saved.</p></div>
    {!steps.length && !unlinked.length ? <p>No actions or notes were recorded during the task.</p> : <Table className="research-step-table"><TableHeader><TableRow><TableHead>Customer Action</TableHead><TableHead>Hypothesis</TableHead><TableHead>Notes</TableHead></TableRow></TableHeader><TableBody>
      {steps.map(step => <TableRow key={step.event.id}><TableCell><strong>{step.label}</strong><small>{time(step.event.at)}</small><ScreenshotAttachment screenshots={screenshots.filter(item => item.kind === 'action' && item.eventId === step.event.id)} sessionId={session.id} moderatorKey={moderatorKey} label={`Add screenshot for action: ${step.label}`} onUpload={onAddScreenshot && (file => onAddScreenshot('action', step.event.id, file))} /></TableCell><TableCell>{step.hasHypothesis ? <Hypotheses hypotheses={folder?.hypotheses || []} screenshots={screenshots} sessionId={session.id} moderatorKey={moderatorKey} onAddScreenshot={onAddScreenshot} /> : 'No hypothesis set for this step'}</TableCell><TableCell><Notes notes={session.notes.filter(note => note.eventId === step.event.id)} />{onSelectStep && <Button variant="link" size="sm" onClick={() => onSelectStep(step.event)}>Add Note</Button>}</TableCell></TableRow>)}
      {unlinked.length > 0 && <TableRow><TableCell>Not Linked to a Step</TableCell><TableCell>—</TableCell><TableCell><Notes notes={unlinked} /></TableCell></TableRow>}
    </TableBody></Table>}
  </Card>
}
