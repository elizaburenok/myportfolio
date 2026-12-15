import HypothesisResultSelect, { type HypothesisResult } from './HypothesisResultSelect'
import type { Hypothesis } from './types'

export type { HypothesisResult } from './HypothesisResultSelect'

export default function HypothesisReviewList({ hypotheses, results, busy, onSelect, onChangeResult }: {
  hypotheses: Hypothesis[]
  results: Record<string, 'confirmed' | 'rejected'>
  busy: boolean
  onSelect?: (id: string) => void
  onChangeResult: (id: string, result: HypothesisResult) => void
}) {
  return <div className="research-floating-hypothesis-list">{hypotheses.map(item => {
    const result = results[item.id] || 'unassessed'
    return <div className="research-floating-hypothesis-list-row" key={item.id}>
      {onSelect
        ? <button type="button" className="research-floating-hypothesis-list-text" onClick={() => onSelect(item.id)}>{item.text}</button>
        : <span className="research-floating-hypothesis-list-text">{item.text}</span>}
      <HypothesisResultSelect result={result} label={`Result for hypothesis: ${item.text}`} onChange={value => { if (!busy) onChangeResult(item.id, value) }} />
    </div>
  })}</div>
}
