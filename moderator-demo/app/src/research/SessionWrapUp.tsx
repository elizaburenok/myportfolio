import { LabeledTextarea } from './ResearchFields'
import { Button } from '@shadcn/components/ui/button'
import { ChevronDown } from 'lucide-react'
import type { Hypothesis } from './types'
import HypothesisReviewList, { type HypothesisResult } from './HypothesisReviewList'

export default function SessionWrapUp({ note, saved, busy, hypotheses, results, reviewOpen, onNoteChange, onFinish, onReviewChange, onChangeResult }: {
  note: string
  saved: string
  busy: boolean
  hypotheses: Hypothesis[]
  results: Record<string, 'confirmed' | 'rejected'>
  reviewOpen: boolean
  onNoteChange: (value: string) => void
  onFinish: () => void
  onReviewChange: (open: boolean) => void
  onChangeResult: (id: string, result: HypothesisResult) => void
}) {
  return <aside className={`research-floating-hypothesis research-floating-wrapup research-completed-panel${reviewOpen ? ' is-review-open' : ''}`} aria-label="Test Summary">
    <div className="research-completed-summary-reveal" aria-hidden={reviewOpen} inert={reviewOpen}>
      <div className="research-completed-summary-content">
        <div className="research-floating-wrapup-heading">
          <h2>All Hypotheses Rated</h2>
          <p>You can add final notes and finish the test.</p>
        </div>
        <LabeledTextarea id="research-wrapup-note" label="Final Notes" insetLabel value={note} maxLength={4000} onChange={event => onNoteChange(event.target.value)} placeholder="What else did you notice during testing?" />
        {note && <span className="research-muted" role="status">{saved || 'Saved Automatically'}</span>}
        <div className="research-floating-wrapup-actions">
          <Button type="button" disabled={busy} onClick={onFinish}>Finish Test</Button>
          <Button type="button" variant="secondary" onClick={() => onReviewChange(true)}>Review Hypotheses</Button>
        </div>
      </div>
    </div>
    <div id="research-completed-hypothesis-list" className="research-completed-list-reveal" aria-hidden={!reviewOpen} inert={!reviewOpen}>
      <div className="research-completed-list-content">
        <button type="button" className="research-floating-hypothesis-count" aria-expanded={reviewOpen} aria-controls="research-completed-hypothesis-list" onClick={() => onReviewChange(false)}>Hypothesis <ChevronDown aria-hidden="true" size={16} /></button>
        <HypothesisReviewList hypotheses={hypotheses} results={results} busy={busy} onChangeResult={onChangeResult} />
      </div>
    </div>
  </aside>
}
