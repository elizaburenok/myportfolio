import type { ComponentProps } from 'react'
import { Input } from '@shadcn/components/ui/input'
import { Label } from '@shadcn/components/ui/label'
import { Textarea } from '@shadcn/components/ui/textarea'

type InputProps = ComponentProps<typeof Input> & { label: string; errorMessage?: string; insetLabel?: boolean }
type TextareaProps = ComponentProps<typeof Textarea> & { label: string; errorMessage?: string; insetLabel?: boolean }

export function LabeledInput({ label, errorMessage, insetLabel = false, id, className, ...props }: InputProps) {
  const fieldId = id || props.name || `research-${label.replace(/\s+/g, '-').toLowerCase()}`
  return <div className={`research-field${insetLabel ? ' research-field--inset' : ''}${className ? ` ${className}` : ''}`}>
    <Label htmlFor={fieldId}>{label}</Label>
    <Input id={fieldId} aria-invalid={!!errorMessage} aria-describedby={errorMessage ? `${fieldId}-error` : undefined} {...props} />
    {errorMessage && <p id={`${fieldId}-error`} className="research-error" role="alert">{errorMessage}</p>}
  </div>
}

export function LabeledTextarea({ label, errorMessage, insetLabel = false, id, className, ...props }: TextareaProps) {
  const fieldId = id || props.name || `research-${label.replace(/\s+/g, '-').toLowerCase()}`
  return <div className={`research-field${insetLabel ? ' research-field--inset' : ''}${className ? ` ${className}` : ''}`}>
    <Label htmlFor={fieldId}>{label}</Label>
    <Textarea id={fieldId} aria-invalid={!!errorMessage} aria-describedby={errorMessage ? `${fieldId}-error` : undefined} {...props} />
    {errorMessage && <p id={`${fieldId}-error`} className="research-error" role="alert">{errorMessage}</p>}
  </div>
}
