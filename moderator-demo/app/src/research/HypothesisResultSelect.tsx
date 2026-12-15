import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shadcn/components/ui/select'

export type HypothesisResult = 'confirmed' | 'rejected' | 'unassessed'

export default function HypothesisResultSelect({ result, label, onChange }: { result: HypothesisResult; label: string; onChange: (result: HypothesisResult) => void }) {
  const text = result === 'confirmed' ? 'Confirmed' : result === 'rejected' ? 'Not confirmed' : 'Not Rated'
  return <Select value={result} onValueChange={value => { if (value) onChange(value as HypothesisResult) }}>
    <SelectTrigger size="sm" showChevron={false} aria-label={label} className={`research-hypothesis-status research-result research-result--${result}`}>
      <SelectValue>{text}</SelectValue>
    </SelectTrigger>
    <SelectContent side="top" align="start" alignItemWithTrigger={false} sideOffset={6} className="research-hypothesis-status-menu">
      <SelectItem value="unassessed">Not Rated</SelectItem>
      <SelectItem value="confirmed">Confirmed</SelectItem>
      <SelectItem value="rejected">Not confirmed</SelectItem>
    </SelectContent>
  </Select>
}
