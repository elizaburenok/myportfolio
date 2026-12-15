import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ResearchHome from './ResearchHome'
import type { PrototypeFolder, Session } from './types'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './PlacementDemo.css'

const layouts = [
  ['current', 'Current'],
  ['byline', 'Under the title'],
  ['side', 'Beside the task'],
  ['attachment', 'Task attachment'],
  ['compact-filled', 'Compact shaded'],
  ['title-stamp', 'Title thumbnail'],
  ['footnote', 'Task footnote'],
] as const

const initialFolder: PrototypeFolder = {
  id: 'outsourcing', name: 'Outsourced Accounting', prototypeUrl: '/home',
  mode: 'instrumented', description: '', createdAt: 0, hypothesis: '',
  task: 'You need your accountant to prepare an income statement for the bank. Show how you would make this request.',
  hypotheses: [
    { id: 'create', text: 'To request work from the accountant, the participant first clicks the top “Create task” button instead of opening chat.' },
    { id: 'describe', text: 'Participants describe the task in their own words.' },
    { id: 'single', text: 'Participants create one task at a time.' },
  ],
}
const sessions: Session[] = ['Eliza', 'Anna', 'Lisa'].map((name, i) => ({
  id: name, name, folderId: 'outsourcing', status: 'closed', participantToken: '',
  startedAt: 3 - i, endedAt: 4, lastSeen: null, events: [], notes: [], outcome: '', version: '',
  hypothesisResults: { describe: 'confirmed', single: 'confirmed', ...(i ? { create: 'confirmed' } : {}) },
}))
const unavailable = async () => false

export default function PlacementDemo() {
  const [params, setParams] = useSearchParams()
  const layout = layouts.find(([id]) => id === params.get('layout'))?.[0] ?? 'attachment'
  const [folder, setFolder] = useState(initialFolder)
  const [revision, reset] = useState(0)
  return <div className="placement-study" data-layout={layout}>
    <nav className="placement-picker" aria-label="Prototype placement">
      {layouts.map(([id, label]) => <button key={id} type="button" aria-pressed={id === layout} onClick={() => setParams({ layout: id }, { replace: true, preventScrollReset: true })}>{label}</button>)}
      <Link to="/moderator">Close demo</Link>
    </nav>
    <main className="research">
      <ResearchHome onChangeHypothesisResult={async () => false} key={revision} folders={[folder]} sessions={sessions} folder={folder} busy={false} connected={false} moderatorKey=""
        onOpenFolder={() => history.back()} onOpenSession={() => {}} onCreateFolder={unavailable}
        onUpdateFolder={async (_, details) => { setFolder(old => ({ ...old, ...details })); return true }}
        onDeleteFolder={unavailable} onDeleteSession={unavailable} onDeleteScreenshot={unavailable}
        onCreateSession={() => {}} onDownload={() => {}} />
    </main>
    <button className="placement-reset" onClick={() => { setFolder(initialFolder); reset(revision + 1) }}>Reset example</button>
  </div>
}
