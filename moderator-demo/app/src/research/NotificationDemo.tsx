import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CircleUserRound, X } from 'lucide-react'
import { Button } from '@shadcn/components/ui/button'
import ResearchToast from './ResearchToast'
import '../../shadcn-prototypes/src/index.css'
import './Moderator.css'
import './NotificationDemo.css'

type Scenario = 'project' | 'link'

export default function NotificationDemo() {
  const [scenario, setScenario] = useState<Scenario>('project')
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const previous = document.title
    document.title = 'Notifications — Testes'
    return () => { document.title = previous }
  }, [])

  const selectScenario = (next: Scenario) => { setScenario(next); setVisible(true) }
  const title = scenario === 'project' ? 'Project created' : 'Link copied'
  const description = scenario === 'project' ? '“Checkout flow” is ready.' : 'Participant link is ready to share.'

  return <div className="research-layout research-notification-demo">
    <header className="research-topbar research-topbar--profile"><div className="research-topbar-account"><div className="research-topbar-user"><CircleUserRound size={22} aria-hidden="true" /><strong>Eliza</strong></div><Link className="research-notification-exit" to="/moderator"><X size={17} aria-hidden="true" />Close preview</Link></div></header>
    <div className="research-notification-options" role="group" aria-label="Notification examples">
      <button type="button" aria-pressed={scenario === 'project'} onClick={() => selectScenario('project')}><strong>Project created</strong><span>After creating a project</span></button>
      <button type="button" aria-pressed={scenario === 'link'} onClick={() => selectScenario('link')}><strong>Link copied</strong><span>After copying a participant link</span></button>
      {!visible && <Button type="button" variant="secondary" onClick={() => setVisible(true)}>Show again</Button>}
    </div>
    <div className="research-workspace">
      <aside className="research-sidebar"></aside>
      <main className="research research-notification-demo-main">
        {scenario === 'project' ? <div className="research-home research-home--folder research-notification-content">
          <div className="research-home-title"><h1>Checkout flow</h1></div>
          <p className="research-muted">Your new project is ready for its first session.</p>
        </div> : <div className="research-notification-content">
          <div className="research-session-toolbar"><h1>Observe Participant</h1></div>
          <div className="research-connection" role="group" aria-label="Participant connection"><span className="research-connection-dot" aria-hidden="true" /><div><h2>Participant Has Not Joined</h2><p>Share the prototype link with the participant. Their connection will appear here automatically.</p><div className="research-connection-actions"><Button type="button" variant="secondary" onClick={() => setVisible(true)}>Copy Link</Button></div></div></div>
        </div>}
        {visible && <ResearchToast key={scenario} title={title} description={description} onDismiss={() => setVisible(false)} />}
      </main>
    </div>
  </div>
}
