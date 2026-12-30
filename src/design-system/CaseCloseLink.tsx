import type { MouseEventHandler } from 'react'

export function CaseCloseIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
}

export function CaseCloseLink({ href, onClick, className = '' }: { href: string; onClick: MouseEventHandler<HTMLAnchorElement>; className?: string }) {
  return <a className={`case-back case-close ${className}`} data-case-fade href={href} onClick={onClick} aria-label="Close case study" title="Close case study">
    <CaseCloseIcon />
  </a>
}
