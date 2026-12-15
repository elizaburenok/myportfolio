import { ChevronDown } from 'lucide-react'
import type { Hypothesis } from './types'
import HypothesisReviewList, { type HypothesisResult } from './HypothesisReviewList'

export default function SessionHypotheses({ hypotheses, activeId, results, busy, expanded, animationKey, onSelect, onAssess, onChangeResult, onToggleList }: { hypotheses: Hypothesis[]; activeId: string; results: Record<string, 'confirmed' | 'rejected'>; busy: boolean; expanded: boolean; animationKey: string; onSelect: (id: string) => void; onAssess: (id: string, result: 'confirmed' | 'rejected') => void; onChangeResult: (id: string, result: HypothesisResult) => void; onToggleList: () => void }) {
  const index = Math.max(0, hypotheses.findIndex(item => item.id === activeId))
  const active = hypotheses[index]
  if (!active) return null

  return <aside className={`research-floating-hypothesis${expanded ? ' is-expanded' : ''}`} aria-label="Active Hypothesis">
    <button type="button" className="research-floating-hypothesis-count" onClick={onToggleList} aria-expanded={expanded} aria-controls="research-floating-hypothesis-list">Hypothesis <ChevronDown aria-hidden="true" size={16} /></button>
    <div id="research-floating-hypothesis-list" className="research-floating-hypothesis-list-reveal" aria-hidden={!expanded} inert={!expanded}><HypothesisReviewList hypotheses={hypotheses} results={results} busy={busy} onSelect={onSelect} onChangeResult={onChangeResult} /></div>
    <div className="research-floating-hypothesis-summary-reveal" aria-hidden={expanded} inert={expanded}>
      <div className="research-floating-hypothesis-summary-clip">
        <div className="research-floating-hypothesis-summary-content">
          <div className="research-floating-hypothesis-body">
            <p key={`${active.id}-${animationKey}`} className="research-floating-hypothesis-text">{active.text}</p>
          </div>
          <div className="research-floating-hypothesis-decisions" aria-label="Rate Hypothesis"><button type="button" className={results[active.id] === 'confirmed' ? 'is-confirmed' : ''} disabled={busy} aria-pressed={results[active.id] === 'confirmed'} onClick={() => onAssess(active.id, 'confirmed')}>Confirmed</button><button type="button" className={results[active.id] === 'rejected' ? 'is-rejected' : ''} disabled={busy} aria-pressed={results[active.id] === 'rejected'} onClick={() => onAssess(active.id, 'rejected')}>Not confirmed</button></div>
        </div>
      </div>
    </div>
  </aside>
}
