import { useEffect, useState } from 'react'
import type { Screenshot, Session } from './types'

export default function HypothesisPreview({ session, hypothesisId, moderatorKey }: { session: Session; hypothesisId: string; moderatorKey: string }) {
  const [imageUrl, setImageUrl] = useState('')
  const [imageError, setImageError] = useState(false)
  const assessed = !!session.hypothesisResults?.[hypothesisId]
  const latestScreenshot: Screenshot | undefined = session.screenshots?.filter(item => ['initial', 'screen', 'hypothesis'].includes(item.kind)).at(-1)
  const pendingRequest = [session.captureRequest, ...(session.captureQueue || [])].find(request => request?.kind === 'initial' || request?.kind === 'screen' || request?.hypothesisId === hypothesisId)
  const waiting = session.status === 'running' && !!pendingRequest && (pendingRequest !== session.captureRequest || Date.now() - pendingRequest.at < 10000)
  const screenshot = waiting && pendingRequest && (!latestScreenshot || pendingRequest.at > latestScreenshot.at) ? undefined : latestScreenshot

  useEffect(() => {
    if (!screenshot) { setImageUrl(''); setImageError(false); return }
    let cancelled = false
    let objectUrl = ''
    setImageUrl('')
    setImageError(false)
    fetch(`/api/research/${session.id}/screenshots/${screenshot.id}`, { headers: { Authorization: `Bearer ${moderatorKey}` } })
      .then(response => { if (!response.ok) throw new Error('Screenshot not found'); return response.blob() })
      .then(blob => { if (!cancelled) { objectUrl = URL.createObjectURL(blob); setImageUrl(objectUrl) } })
      .catch(() => { if (!cancelled) setImageError(true) })
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl) }
  }, [screenshot?.id, session.id, moderatorKey])

  return <div className="research-prototype-preview">
    <div className={`research-prototype-viewport${screenshot ? ' research-prototype-viewport--image' : ' research-prototype-viewport--empty'}`}>
      {screenshot ? imageUrl ? <img src={imageUrl} alt="Current Participant Screen" /> : <p className="research-muted">{imageError ? 'Could not load screenshot' : 'Loading screenshot…'}</p> : <p className="research-muted">{waiting ? 'Saving participant screen…' : assessed ? 'Participant screen screenshot is unavailable' : 'Waiting for participant screen…'}</p>}
    </div>
  </div>
}
