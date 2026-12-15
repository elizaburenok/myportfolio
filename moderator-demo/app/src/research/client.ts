type ResearchEvent = { id: string; seq: number; at: number; type: 'click' | 'screen' | 'ready'; screen: string; target?: string }
type Connection = { id: string; token: string }
let connection: Connection | null = null
let running = false
let currentScreen = 'home'
let chatOpen = false
let lastCaptureRequestId = ''
function detectScreen() {
  const screen = chatOpen ? 'chat' : document.querySelector('[data-research-success]') ? 'task-created' : document.querySelector('[aria-label="Создание задачи"]') ? 'task-form' : document.querySelector('[aria-label="Выбор типа задачи"]') ? 'task-choice' : location.pathname.endsWith('/home') ? 'home' : location.pathname.includes('/tasks') ? 'tasks' : 'other'
  if (screen !== currentScreen) { currentScreen = screen; push('screen') }
}
let queue: ResearchEvent[] = []
let seq = 0
let sending = false
const storage = 'ux-pilot-participant'
function persist() { try { if (connection) sessionStorage.setItem(storage, JSON.stringify({ connection, queue, seq })) } catch { /* storage unavailable: keep the in-memory queue */ } }
function push(type: ResearchEvent['type'], target?: string, screen = currentScreen) {
  if (!running || !connection) return
  queue.push({ id: crypto.randomUUID(), seq: ++seq, at: Date.now(), type, screen, ...(target ? { target } : {}) }); persist(); void flush()
}
async function flush() {
  if (!connection || sending || !queue.length) return
  sending = true
  const batch = queue.slice(0, 50)
  try {
    const response = await fetch(`/api/research/${connection.id}/events`, { method: 'POST', headers: { Authorization: `Bearer ${connection.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ events: batch }), keepalive: true, signal: AbortSignal.timeout(5000) })
    if (response.ok) { queue = queue.filter(e => !batch.some(b => b.id === e.id)); persist() }
  } catch { /* queued events survive a reload and retry on the next poll */ }
  finally { sending = false }
}
export function isResearchParticipant() { return connection !== null }
export function observeResearchDocument(doc: Document, chat = false) {
  if (!connection) return () => {}
  function click(event: MouseEvent) {
    const node = event.target as Element | null
    if (!node?.closest) return
    const control = node.closest('button, a, [role="button"]')
    if (!control) return
    let target = control.closest('[data-research-target]')?.getAttribute('data-research-target') || 'other'
    if (!chat && control.closest('[aria-label="Создание задачи"]') && control.textContent?.trim() === 'Создать задачу') target = 'task-submit'
    if (chat) {
      const label = control.getAttribute('aria-label') || control.textContent || ''
      if (label.includes('Открыть чат')) target = 'chat-open'
      else if (/бухгалтер/i.test(label)) target = 'accountant-chat'
    }
    push('click', target, chat ? (target === 'chat-open' ? currentScreen : 'chat') : currentScreen)
  }
  doc.addEventListener('click', click, true)
  const observer = chat ? new MutationObserver(() => { chatOpen = !!doc.querySelector('.pr > .panel'); detectScreen() }) : null
  observer?.observe(doc.body, { childList: true, subtree: true })
  return () => { doc.removeEventListener('click', click, true); observer?.disconnect() }
}
export function initResearch() {
  if (location.pathname.endsWith('/moderator')) return
  try {
    const hash = new URLSearchParams(location.hash.slice(1))
    const id = hash.get('research'), token = hash.get('participant')
    const stored = JSON.parse(sessionStorage.getItem(storage) || 'null')
    if (id && token) {
      if (stored?.connection?.id === id) { connection = stored.connection; queue = stored.queue || []; seq = stored.seq || 0 }
      else connection = { id, token }
      history.replaceState(history.state, '', location.pathname + location.search)
    } else if (stored?.connection) { connection = stored.connection; queue = stored.queue || []; seq = stored.seq || 0 }
    if (!connection) return
    persist()
  } catch { return }
  observeResearchDocument(document)
  new MutationObserver(detectScreen).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] })
  async function capture(requestId: string) {
    if (!connection || requestId === lastCaptureRequestId) return
    lastCaptureRequestId = requestId
    try {
      const { toJpeg } = await import('html-to-image')
      const width = window.innerWidth, height = window.innerHeight
      const options = {
        width, height, canvasWidth: Math.min(width, 1280), canvasHeight: Math.round(height * Math.min(1, 1280 / width)),
        quality: .72, pixelRatio: 1, backgroundColor: '#fff', skipFonts: true,
        filter: (node: HTMLElement) => node.tagName !== 'IFRAME',
        style: { transform: `translateY(-${window.scrollY}px)`, transformOrigin: 'top left' },
      }
      let dataUrl: string
      try { dataUrl = await toJpeg(document.body, options) }
      catch {
        const overlay = document.querySelector<HTMLElement>('.drawer-overlay')
        if (!overlay) throw new Error('Could not capture screen')
        dataUrl = await toJpeg(overlay, { ...options, style: { transform: 'none', transformOrigin: 'top left' } })
      }
      const response = await fetch(`/api/research/${connection.id}/capture`, { method: 'POST', headers: { Authorization: `Bearer ${connection.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ requestId, dataUrl }), signal: AbortSignal.timeout(10000) })
      if (!response.ok) throw new Error('Could not save screenshot')
    } catch {
      lastCaptureRequestId = ''
    }
  }
  async function poll() {
    if (!connection) return
    try {
      const response = await fetch(`/api/research/${connection.id}/status`, { headers: { Authorization: `Bearer ${connection.token}` }, signal: AbortSignal.timeout(5000) })
      if (response.ok) {
        const data = await response.json()
        const wasRunning = running; running = data.status === 'running'
        if (running && !wasRunning) { detectScreen(); push('ready') }
        if (running && data.captureRequest?.id) void capture(data.captureRequest.id)
        await flush()
      }
    } catch { /* keep capturing while temporarily offline; queued data is retried */ }
    setTimeout(poll, 800)
  }
  void poll()
  window.addEventListener('pagehide', () => { persist(); void flush() })
}
