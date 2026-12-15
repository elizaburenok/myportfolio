import { Check, X } from 'lucide-react'
import { Button } from '@shadcn/components/ui/button'

export default function ResearchToast({ title, description, onDismiss }: { title: string; description?: string; onDismiss: () => void }) {
  return <div className="research-toast research-toast--floating" role="status">
    <span className="research-toast-icon" aria-hidden="true"><Check size={18} /></span>
    <div className="research-toast-copy"><strong>{title}</strong>{description && <span>{description}</span>}</div>
    <Button type="button" variant="ghost" size="icon-xs" className="research-toast-close" aria-label="Dismiss notification" onClick={onDismiss}><X size={15} aria-hidden="true" /></Button>
  </div>
}
