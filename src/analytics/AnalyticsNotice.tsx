import { useState } from 'react'

export function AnalyticsNotice({ message }: { message: string }) {
  const [visible, setVisible] = useState(true)
  if (!visible) return null
  return <aside className="analytics-notice" aria-label="Analytics preference">
    <p role="status">{message}</p>
    <button type="button" onClick={() => setVisible(false)} aria-label="Dismiss analytics preference">×</button>
  </aside>
}
