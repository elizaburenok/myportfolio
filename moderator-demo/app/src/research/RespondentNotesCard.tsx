import { LabeledTextarea } from './ResearchFields'
import type { Session } from './types'

export default function RespondentNotesCard({ session, value, onChange, readOnly = false }: { session: Session; value: string; onChange: (value: string) => void; readOnly?: boolean }) {
  return <section className="research-respondent-notes">
    <LabeledTextarea id={`respondent-notes-${session.id}`} label="Participant Notes" insetLabel value={session.status === 'closed' || readOnly ? session.respondentNotes ?? '' : value} maxLength={4000} readOnly={session.status === 'closed' || readOnly} placeholder="For example, participant role and business…" onChange={event => onChange(event.target.value)} />
  </section>
}
