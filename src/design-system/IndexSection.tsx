import type { ReactNode } from 'react'

export interface IndexEntry {
  label: string
  detail: string
  href?: string
  logos?: readonly string[]
}

export interface SectionData {
  title: string
  entries: readonly IndexEntry[]
}

export function IndexSection({ title, entries, decoration }: SectionData & { decoration?: ReactNode }) {
  if (!entries.length) return null
  return (
    <section className="index-section">
      <h2>{title}<span className="colon" aria-hidden="true">:</span></h2>
      <dl>
        {entries.map(({ label, detail, href, logos }) => (
          <div className="index-row" key={label}>
            <dt>{label}<span className="colon" aria-hidden="true">:</span></dt>
            <dd className={logos ? 'index-logos' : undefined}>
              {logos?.map(src => <img src={src} alt="" key={src} />)}
              {href ? <a href={href}>{detail}</a> : detail}
            </dd>
          </div>
        ))}
      </dl>
      {decoration}
    </section>
  )
}
