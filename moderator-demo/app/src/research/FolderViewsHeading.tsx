import { type ReactNode, useEffect, useRef, useState } from 'react'

export default function FolderViewsHeading({ addControl }: { addControl: ReactNode }) {
  const [showAdd, setShowAdd] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const show = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = null
    setShowAdd(true)
  }
  const hideSoon = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setShowAdd(false), 220)
  }
  useEffect(() => () => { if (hideTimer.current) clearTimeout(hideTimer.current) }, [])

  return <div className={`research-views-heading${showAdd ? ' is-add-visible' : ''}`} onPointerEnter={show} onPointerLeave={hideSoon}>
    <h2>Folders</h2>
    <span className="research-views-add-target">{addControl}</span>
  </div>
}
