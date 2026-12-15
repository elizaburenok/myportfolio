import { openStore } from './store.mjs'
import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, unlinkSync, existsSync } from 'node:fs'
import { join } from 'node:path'
export const targets = ['create-task-top', 'tasks-card', 'chat-open', 'accountant-chat', 'other', 'task-kind', 'task-submit']
const bundledPrototypeUrls = new Set(['/prototypes/tax-savings/index.html', '/prototypes/accounting-risks/index.html', '/prototypes/pulse/index.html', '/prototypes/date-invite/index.html?demo'])
const bundledProjects = [
  { id: 'tax-savings', name: 'Date Invite', prototypeUrl: '/prototypes/date-invite/index.html?demo', description: 'A guest invitation page where you choose a place for a date.', task: '', hypotheses: [] },
  { id: 'accounting-risks', name: 'Pulse', prototypeUrl: '/prototypes/pulse/index.html', description: 'An accounting health overview with an animated green sphere.', task: '', hypotheses: [] },
]
const validPrototypeUrl = value => {
  if (bundledPrototypeUrls.has(value)) return true
  try { return ['http:', 'https:'].includes(new URL(value).protocol) } catch { return false }
}
const equal = (a, b) => typeof a === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a), Buffer.from(b))
function parseHypotheses(body) {
  const values = body.hypotheses ?? (typeof body.hypothesis === 'string' ? [{ id: 'task-entry', text: body.hypothesis }] : [])
  if (!Array.isArray(values) || values.length > 20 || values.some(item => !item || typeof item.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(item.id) || typeof item.text !== 'string' || item.text.length > 1000)) return null
  const hypotheses = values.map(item => ({ id: item.id, text: item.text.trim() })).filter(item => item.text)
  return new Set(hypotheses.map(item => item.id)).size === hypotheses.length ? hypotheses : null
}
function parseFolderMedia(value) {
  if (value === undefined) return []
  if (!Array.isArray(value) || value.length > 10) return null
  const media = []
  for (const item of value) {
    if (!item || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 200 || typeof item.hypothesisId !== 'string') return null
    const match = typeof item.dataUrl === 'string' && /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(item.dataUrl)
    if (!match) return null
    const bytes = Buffer.from(match[2], 'base64')
    const valid = match[1] === 'png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : match[1] === 'jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
    if (!valid || !bytes.length || bytes.length > 2_000_000) return null
    const id = randomUUID()
    media.push({ bytes, details: { id, name: item.name.trim(), hypothesisId: item.hypothesisId, mimeType: `image/${match[1]}`, filename: `${id}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`, at: Date.now() } })
  }
  return media
}
export function createResearchApi(directory, { store = openStore(directory), workspaceId = 'local', includeBundledProjects = false } = {}) {
  mkdirSync(directory, { recursive: true })
  const screenshotDirectory = join(directory, 'screenshots')
  mkdirSync(screenshotDirectory, { recursive: true })
  const folderMediaDirectory = join(directory, 'folder-media')
  mkdirSync(folderMediaDirectory, { recursive: true })
  let db = store.load(workspaceId) || (workspaceId === 'local' && store.legacyData()) || { key: randomBytes(32).toString('hex'), sessions: [] }
  db.folders ||= [{ id: 'outsourcing', name: 'Outsourced Accounting', prototypeUrl: '/home', mode: 'instrumented', description: '', task: 'You need your accountant to prepare an income statement for the bank. Show how you would make this request.', hypothesis: 'To request work from the accountant, the participant first clicks the top “Create task” button instead of opening chat.', createdAt: Date.now() }]
  let bundledProjectsMarker
  if (includeBundledProjects && workspaceId === 'local') {
    // Update the original sample projects in place so their session references survive.
    const previousSamples = [
      { id: 'tax-savings', name: 'Копилка', prototypeUrl: '/prototypes/tax-savings/index.html' },
      { id: 'accounting-risks', name: 'Риски', prototypeUrl: '/prototypes/accounting-risks/index.html' },
    ]
    for (const previous of previousSamples) {
      const folder = db.folders.find(item => item.id === previous.id && item.name === previous.name && item.prototypeUrl === previous.prototypeUrl)
      const replacement = bundledProjects.find(item => item.id === previous.id)
      if (folder && replacement) Object.assign(folder, { name: replacement.name, prototypeUrl: replacement.prototypeUrl, description: replacement.description })
    }
    const marker = join(directory, 'bundled-projects-seeded')
    if (!existsSync(marker)) {
      for (const project of bundledProjects) if (!db.folders.some(folder => folder.id === project.id)) db.folders.push({ ...project, mode: 'manual', hypothesis: '', media: [], createdAt: Date.now() })
      bundledProjectsMarker = marker
    }
  }
  // Translate only the original built-in study copy. Leave moderator edits and participant data intact.
  const builtInCopy = {
    'Онлайн-бухгалтерия на аутсорсе': 'Outsourced Accounting',
    'Вам нужно, чтобы бухгалтер подготовил справку о доходах для банка. Покажите, как вы обратитесь с этим поручением.': 'You need your accountant to prepare an income statement for the bank. Show how you would make this request.',
    'Для поручения бухгалтеру человек сначала нажмёт верхнюю кнопку «Создать задачу», а не откроет чат.': 'To request work from the accountant, the participant first clicks the top “Create task” button instead of opening chat.',
  }
  for (const folder of db.folders) {
    if (folder.id === 'outsourcing') {
      for (const field of ['name', 'task', 'hypothesis']) if (builtInCopy[folder[field]]) folder[field] = builtInCopy[folder[field]]
      for (const hypothesis of folder.hypotheses || []) if (builtInCopy[hypothesis.text]) hypothesis.text = builtInCopy[hypothesis.text]
    }
    folder.description ||= ''
    folder.hypotheses ||= folder.hypothesis ? [{ id: 'task-entry', text: folder.hypothesis }] : []
    folder.media ||= []
  }
  for (const session of db.sessions) { session.folderId ||= 'outsourcing'; session.hypothesisResults ||= {} }
  function ensureParticipantPreview(session, now = Date.now()) {
    // A ready event is durable, but a failed capture (or in-memory live image)
    // may disappear. Recover on polling as well as reconnecting, without
    // duplicating pending work or taking another image once a preview exists.
    if (session.status !== 'running' || session.folderId !== 'outsourcing' || session.captureRequest || session.prototypeMediaDismissed) return
    if (!session.events.some(event => event.type === 'ready')) return
    if (session.screenshots?.some(image => ['initial', 'screen', 'hypothesis'].includes(image.kind))) return
    session.captureRequest = { id: randomUUID(), kind: 'initial', at: now, attempt: 1 }
  }
  function save() { store.save(db, workspaceId) }
  save()
  if (bundledProjectsMarker) writeFileSync(bundledProjectsMarker, '', { mode: 0o600 })
  const json = (data, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
  return { key: db.key, async fetch(request) {
    const url = new URL(request.url)
    const origin = request.headers.get('origin')
    if (origin && origin !== url.origin) return json({ error: 'Request origin is not allowed' }, 403)
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '')
    const admin = equal(token, db.key)
    const parts = url.pathname.replace('/api/research', '').split('/').filter(Boolean)
    let body = {}
    if (request.method === 'POST') {
      const raw = await request.text()
      if (raw.length > (parts[0] === 'folders' && parts.length <= 2 ? 30_000_000 : ['screenshots', 'capture'].includes(parts[1]) ? 3000000 : 64000)) return json({ error: 'Request is too large' }, 413)
      try { body = JSON.parse(raw) } catch { return json({ error: 'Invalid JSON' }, 400) }
      if (!body || typeof body !== 'object') return json({ error: 'Invalid request' }, 400)
    }
    if (parts[0] === 'folders') {
      if (!admin) return json({ error: 'Moderator access required' }, 403)
      if (request.method === 'GET') {
        if (parts.length === 1) return json(db.folders)
        if (parts.length !== 4 || parts[2] !== 'media') return json({}, 404)
        const media = db.folders.find(item => item.id === parts[1])?.media?.find(item => item.id === parts[3])
        if (!media || !/^[a-f0-9-]+\.(png|jpg|webp)$/.test(media.filename)) return json({ error: 'Image not found' }, 404)
        try { return new Response(readFileSync(join(folderMediaDirectory, media.filename)), { headers: { 'Content-Type': media.mimeType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }) }
        catch { return json({ error: 'Image file not found' }, 404) }
      }
      if (request.method === 'DELETE') {
        if (parts.length !== 2) return json({}, 404)
        const folder = db.folders.find(item => item.id === parts[1])
        if (!folder) return json({ error: 'Prototype project not found' }, 404)
        const removedSessions = db.sessions.filter(session => session.folderId === folder.id)
        db.folders = db.folders.filter(item => item.id !== folder.id)
        db.sessions = db.sessions.filter(session => session.folderId !== folder.id)
        save()
        for (const session of removedSessions) for (const screenshot of session.screenshots || []) {
          if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(screenshot.filename)) continue
          try { unlinkSync(join(screenshotDirectory, screenshot.filename)) } catch { /* a missing image does not prevent deletion */ }
        }
        for (const media of folder.media || []) {
          if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(media.filename)) continue
          try { unlinkSync(join(folderMediaDirectory, media.filename)) } catch { /* a missing image does not prevent deletion */ }
        }
        return json({ ok: true, deletedSessions: removedSessions.length })
      }
      if (request.method !== 'POST') return json({}, 405)
      if (parts.length === 2) {
        const folder = db.folders.find(item => item.id === parts[1])
        if (!folder) return json({ error: 'Prototype project not found' }, 404)
        const name = body.name === undefined ? folder.name : typeof body.name === 'string' ? body.name.trim() : ''
        if (!name || name.length > 100) return json({ error: 'Enter a project name (up to 100 characters)' }, 400)
        const prototypeUrl = body.prototypeUrl === undefined ? folder.prototypeUrl : typeof body.prototypeUrl === 'string' ? body.prototypeUrl.trim() : ''
        const builtIn = folder.id === 'outsourcing' && prototypeUrl === '/home'
        let parsedUrl
        if (prototypeUrl && !builtIn && !bundledPrototypeUrls.has(prototypeUrl)) {
          try { parsedUrl = new URL(prototypeUrl) } catch { return json({ error: 'Enter a full prototype URL' }, 400) }
        }
        const description = body.description === undefined ? folder.description : typeof body.description === 'string' ? body.description.trim() : ''
        const task = body.task === undefined ? folder.task : typeof body.task === 'string' ? body.task.trim() : ''
        const replacesHypotheses = body.hypotheses !== undefined || body.hypothesis !== undefined
        if (replacesHypotheses && (body.media?.length || body.expectedHypotheses !== undefined) &&
            JSON.stringify(body.expectedHypotheses) !== JSON.stringify(folder.hypotheses)) {
          return json({ error: 'The hypotheses changed. Refresh the project before saving.' }, 409)
        }
        const hypotheses = body.hypotheses === undefined && body.hypothesis === undefined ? folder.hypotheses : parseHypotheses(body)
        if ((prototypeUrl && !builtIn && !validPrototypeUrl(prototypeUrl)) || prototypeUrl.length > 1000 || description.length > 2000 || task.length > 1000 || hypotheses === null) return json({ error: 'Check the prototype URL, description, and hypotheses' }, 400)
        const media = parseFolderMedia(body.media)
        const replacedMedia = body.replaceMediaId === undefined ? null : folder.media?.find(item => item.id === body.replaceMediaId)
        if (body.replaceMediaId !== undefined && (!replacedMedia || media?.length !== 1 || media[0].details.hypothesisId !== replacedMedia.hypothesisId)) {
          return json({ error: 'The screenshot changed or the replacement is invalid. Refresh and try again.' }, 409)
        }
        const existingMedia = (folder.media || []).filter(item => item.id !== replacedMedia?.id)
        if (media === null || existingMedia.length + media.length > 10 || media.some(item => !hypotheses.some(hypothesis => hypothesis.id === item.details.hypothesisId)) || hypotheses.some(hypothesis => existingMedia.filter(item => item.hypothesisId === hypothesis.id).length + media.filter(item => item.details.hypothesisId === hypothesis.id).length > 5)) return json({ error: 'Check the hypothesis screenshots (up to 5 per hypothesis and 10 per project)' }, 400)
        for (const item of media) writeFileSync(join(folderMediaDirectory, item.details.filename), item.bytes, { mode: 0o600 })
        Object.assign(folder, { name, mode: builtIn ? 'instrumented' : 'manual', prototypeUrl: parsedUrl?.href || prototypeUrl, description, task, hypotheses, hypothesis: hypotheses[0]?.text || '', media: [...existingMedia, ...media.map(item => item.details)] }); save(); return json(folder)
      }
      if (parts.length !== 1) return json({}, 404)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      const prototypeUrl = typeof body.prototypeUrl === 'string' ? body.prototypeUrl.trim() : ''
      const description = typeof body.description === 'string' ? body.description.trim() : ''
      const task = typeof body.task === 'string' ? body.task.trim() : ''
      const hypotheses = parseHypotheses(body)
      const media = parseFolderMedia(body.media)
      let parsedUrl
      if (prototypeUrl) {
        try { parsedUrl = new URL(prototypeUrl) } catch { return json({ error: 'Enter a full prototype URL' }, 400) }
      }
      if (!name || name.length > 100 || (prototypeUrl && !['http:', 'https:'].includes(parsedUrl.protocol)) || prototypeUrl.length > 1000 || description.length > 2000 || task.length > 1000 || hypotheses === null || media === null || media.some(item => !hypotheses.some(hypothesis => hypothesis.id === item.details.hypothesisId)) || hypotheses.some(hypothesis => media.filter(item => item.details.hypothesisId === hypothesis.id).length > 5)) return json({ error: 'Check the name, URL, description, and images' }, 400)
      const folder = { id: randomUUID(), name, prototypeUrl: parsedUrl?.href || '', mode: 'manual', description, task, hypotheses, hypothesis: hypotheses[0]?.text || '', media: media.map(item => item.details), createdAt: Date.now() }
      for (const item of media) writeFileSync(join(folderMediaDirectory, item.details.filename), item.bytes, { mode: 0o600 })
      db.folders.push(folder); save(); return json(folder, 201)
    }
    if (!parts.length) {
      if (!admin) return json({ error: 'Use the moderator link shown in the terminal' }, 401)
      if (request.method === 'GET') return json(db.sessions)
      if (request.method !== 'POST') return json({}, 405)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (body.name !== undefined && (!name || name.length > 80)) return json({ error: 'Enter a participant name (up to 80 characters)' }, 400)
      if (body.start !== undefined && typeof body.start !== 'boolean') return json({ error: 'Check the session start request' }, 400)
      if (body.start && !name) return json({ error: 'Enter a participant name before starting' }, 400)
      const folderId = body.folderId ?? 'outsourcing'
      const sessionFolder = db.folders.find(folder => folder.id === folderId)
      if (!sessionFolder) return json({ error: 'Prototype project not found' }, 400)
      const now = Date.now()
      const s = { id: randomUUID(), folderId, participantToken: randomBytes(24).toString('hex'), name, nameConfirmed: !!name, status: body.start ? 'running' : 'waiting', createdAt: now, startedAt: body.start ? now : null, endedAt: null, lastSeen: null, events: [], notes: [], hypothesisResults: {}, respondentNotes: '', screenshots: [], outcome: 'unmarked', version: 'outsourcing-task-pilot-v1' }
      if (body.start) s.pendingTask = sessionFolder.task?.trim() || null
      db.sessions.push(s); save(); return json(s, 201)
    }
    const s = db.sessions.find(x => x.id === parts[0])
    if (!s || (!admin && !equal(token, s.participantToken))) return json({ error: 'Session not found or access denied' }, 404)
    if (request.method === 'DELETE') {
      if (!admin) return json({ error: 'Moderator access required' }, 403)
      if (parts.length === 3 && parts[1] === 'screenshots') {
        const screenshot = s.screenshots?.find(item => item.id === parts[2])
        if (!screenshot) return json({ error: 'Screenshot not found' }, 404)
        s.prototypeMediaDismissed = true
        if (screenshot) {
          s.screenshots = s.screenshots.filter(item => item.id !== screenshot.id)
          if (/^[a-f0-9-]+\.(png|jpg|webp)$/.test(screenshot.filename)) {
            try { unlinkSync(join(screenshotDirectory, screenshot.filename)) } catch { /* a missing image does not prevent deletion */ }
          }
        }
        save()
        return json({ ok: true })
      }
      if (parts.length !== 1) return json({}, 404)
      if (s.status === 'running') return json({ error: 'Finish the session before deleting it' }, 409)
      db.sessions = db.sessions.filter(session => session.id !== s.id)
      save()
      for (const screenshot of s.screenshots || []) {
        if (!/^[a-f0-9-]+\.(png|jpg|webp)$/.test(screenshot.filename)) continue
        try { unlinkSync(join(screenshotDirectory, screenshot.filename)) } catch { /* a missing image does not prevent deletion */ }
      }
      return json({ ok: true })
    }
    if (request.method === 'GET' && parts[1] === 'status') {
      if (admin) return json({ error: 'Participant access required' }, 403)
      const now = Date.now()
      s.lastSeen = now
      const previousCapture = JSON.stringify([s.captureRequest, s.captureQueue])
      if (s.status === 'running' && s.captureRequest && now - s.captureRequest.at >= 10000) {
        if ((s.captureRequest.attempt || 1) < 3) s.captureRequest = { ...s.captureRequest, id: randomUUID(), at: now, attempt: (s.captureRequest.attempt || 1) + 1 }
        else {
          const next = s.captureQueue?.shift()
          s.captureRequest = next ? { ...next, id: randomUUID(), at: now, attempt: 1 } : null
        }
      }
      ensureParticipantPreview(s, now)
      if (previousCapture !== JSON.stringify([s.captureRequest, s.captureQueue])) save()
      return json({ status: s.status, startedAt: s.startedAt, endedAt: s.endedAt, captureRequest: s.status === 'running' && s.captureRequest && now - s.captureRequest.at < 10000 ? s.captureRequest : null })
    }
    if (parts[1] === 'events' && request.method === 'POST') {
      if (admin) return json({ error: 'Participant access required' }, 403)
      if (s.folderId !== 'outsourcing') return json({ error: 'Actions for this prototype are recorded manually' }, 403)
      if (!Array.isArray(body.events) || body.events.length > 50) return json({ error: 'Invalid event batch' }, 400)
      const events = body.events
      if (events.some(e => !e || typeof e.id !== 'string' || e.id.length > 80 || !Number.isSafeInteger(e.seq) || e.seq < 1 || !['click', 'screen', 'ready'].includes(e.type) || !['home', 'task-choice', 'task-form', 'task-created', 'tasks', 'chat', 'other'].includes(e.screen) || !Number.isFinite(e.at) || (e.type === 'click' && !targets.includes(e.target)))) return json({ error: 'Invalid event' }, 400)
      const ids = new Set(s.events.map(e => e.id))
      let changedScreen = false
      for (const e of events) {
        if (ids.has(e.id)) continue
        // A retry after finish is accepted only for events recorded during this run.
        if (!s.startedAt || e.at < s.startedAt || (s.endedAt && e.at > s.endedAt)) continue
        if (s.events.length >= 10000) return json({ error: 'Session event limit reached' }, 429)
        s.events.push({ id: e.id, seq: e.seq, at: e.at, type: e.type, screen: e.screen, ...(e.type === 'click' ? { target: e.target } : {}) }); ids.add(e.id)
        if (e.type === 'screen') changedScreen = true
      }
      s.events.sort((a, b) => a.seq - b.seq)
      ensureParticipantPreview(s)
      if (changedScreen && s.status === 'running') {
        const captureRequest = { id: randomUUID(), kind: 'screen', at: Date.now() }
        if (s.captureRequest) { s.captureQueue ||= []; if (s.captureQueue.length < 20) s.captureQueue.push(captureRequest) }
        else s.captureRequest = captureRequest
      }
      save(); return json({ ok: true })
    }
    if (parts[1] === 'capture-error' && request.method === 'POST') {
      if (admin || s.status !== 'running' || body.requestId !== s.captureRequest?.id) return json({}, 409)
      s.captureError = { at: Date.now(), message: 'Could not capture participant screen. Retrying…' }
      save(); return json({ ok: true })
    }
    if (parts[1] === 'capture' && request.method === 'POST') {
      if (admin || s.status !== 'running' || !s.captureRequest || body.requestId !== s.captureRequest.id || Date.now() - s.captureRequest.at > 15000) return json({ error: 'Screenshot request has expired' }, 409)
      if ((s.screenshots?.length || 0) >= 500) return json({ error: 'Session screenshot limit reached' }, 429)
      const match = typeof body.dataUrl === 'string' && /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(body.dataUrl)
      if (!match) return json({ error: 'Use a PNG, JPEG, or WebP image' }, 400)
      const bytes = Buffer.from(match[2], 'base64')
      const signature = match[1] === 'png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : match[1] === 'jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
      if (!signature || !bytes.length || bytes.length > 2000000) return json({ error: 'Screenshot is corrupted or larger than 2 MB' }, 400)
      const id = randomUUID()
      const filename = `${id}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`
      const screenshot = { id, kind: s.captureRequest.kind === 'initial' || s.captureRequest.kind === 'screen' ? s.captureRequest.kind : 'hypothesis', eventId: null, hypothesisId: s.captureRequest.hypothesisId ?? null, mimeType: `image/${match[1]}`, filename, at: Date.now(), source: 'automatic' }
        writeFileSync(join(screenshotDirectory, filename), bytes, { mode: 0o600 })
        s.screenshots ||= []
        s.screenshots.push(screenshot)
      s.captureError = null
      const next = s.captureQueue?.shift()
      s.captureRequest = next ? { ...next, id: randomUUID(), at: Date.now(), attempt: 1 } : null
      save(); return json({ ok: true })
    }
    if (!admin) return json({ error: 'Moderator access required' }, 403)
    if (parts[1] === 'screenshots' && request.method === 'GET') {
      const screenshot = s.screenshots?.find(item => item.id === parts[2])
      if (!screenshot || parts.length !== 3) return json({ error: 'Screenshot not found' }, 404)
      try { return new Response(readFileSync(join(screenshotDirectory, screenshot.filename)), { headers: { 'Content-Type': screenshot.mimeType, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }) }
      catch { return json({ error: 'Screenshot file not found' }, 404) }
    }
    if (request.method === 'GET') return json(s)
    if (request.method !== 'POST') return json({}, 405)
    if (parts[1] === 'hypotheses') {
      if (!['running', 'finished', 'closed'].includes(s.status)) return json({ error: 'Start the session first' }, 409)
      if (typeof body.hypothesisId !== 'string' || !db.folders.find(folder => folder.id === s.folderId)?.hypotheses.some(item => item.id === body.hypothesisId) || !['confirmed', 'rejected', 'unassessed'].includes(body.result)) return json({ error: 'Check the hypothesis assessment' }, 400)
      if (body.result === 'unassessed') delete s.hypothesisResults[body.hypothesisId]
      else s.hypothesisResults[body.hypothesisId] = body.result
      if (s.status === 'running' && s.folderId === 'outsourcing' && body.result !== 'unassessed') {
        const captureRequest = { id: randomUUID(), kind: 'hypothesis', hypothesisId: body.hypothesisId, at: Date.now() }
        if (s.captureRequest && Date.now() - s.captureRequest.at < 30000) {
          s.captureQueue ||= []
          if (s.captureQueue.length < 20) s.captureQueue.push(captureRequest)
        } else s.captureRequest = captureRequest
      }
    } else if (parts[1] === 'name') {
      if (s.status !== 'waiting') return json({ error: 'The name can only be changed before the task starts' }, 409)
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      if (!name || name.length > 80) return json({ error: 'Enter a participant name (up to 80 characters)' }, 400)
      s.name = name; s.nameConfirmed = true
    } else if (parts[1] === 'start') {
      if (s.status !== 'waiting') return json({ error: 'Session has already started' }, 409)
      if (s.nameConfirmed !== true || typeof s.name !== 'string' || !s.name.trim()) return json({ error: 'Create a new session with a participant name before starting' }, 400)
      s.status = 'running'; s.startedAt = Date.now()
      s.pendingTask = db.folders.find(folder => folder.id === s.folderId)?.task?.trim() || null
    } else if (parts[1] === 'acknowledge-task') {
      if (s.status !== 'running') return json({ error: 'Start the session first' }, 409)
      s.pendingTask = null
    } else if (parts[1] === 'manual-events') {
      if (s.status !== 'running' || db.folders.find(folder => folder.id === s.folderId)?.mode !== 'manual') return json({ error: 'Manual recording is unavailable' }, 409)
      const label = typeof body.label === 'string' ? body.label.trim() : ''
      if (!label || label.length > 200) return json({ error: 'Describe the action (up to 200 characters)' }, 400)
      if (s.events.length >= 10000) return json({ error: 'Session event limit reached' }, 429)
      s.events.push({ id: randomUUID(), seq: (s.events.at(-1)?.seq || 0) + 1, at: Date.now(), type: 'manual', screen: 'other', label })
    } else if (parts[1] === 'finish') {
      if (s.status !== 'running') return json({ error: 'Session has not started' }, 409)
      s.status = 'finished'; s.endedAt = Date.now()
    } else if (parts[1] === 'close') {
      if (s.status !== 'finished') return json({ error: 'Finish the task first' }, 409)
      if (body.respondentNotes !== undefined && (typeof body.respondentNotes !== 'string' || body.respondentNotes.length > 4000)) return json({ error: 'Check the participant notes' }, 400)
      s.respondentNotes = (body.respondentNotes ?? s.respondentNotes ?? '').trim()
      s.status = 'closed'; s.closedAt = Date.now()
    } else if (parts[1] === 'notes') {
      if (s.status === 'closed' && body.hypothesisId === undefined) return json({ error: 'Session is closed to changes' }, 409)
      if (typeof body.text !== 'string' || body.text.length > 4000 || !['note', 'quote', 'help'].includes(body.kind) || typeof body.id !== 'string' || body.id.length > 80) return json({ error: 'Check the note text' }, 400)
      if (body.eventId !== undefined && (typeof body.eventId !== 'string' || !s.events.some(e => e.id === body.eventId && (e.type === 'click' || e.type === 'screen' || e.type === 'manual')))) return json({ error: 'Action for this note not found' }, 400)
      if (body.hypothesisId !== undefined && (typeof body.hypothesisId !== 'string' || !db.folders.find(folder => folder.id === s.folderId)?.hypotheses.some(item => item.id === body.hypothesisId))) return json({ error: 'Hypothesis for this note not found' }, 400)
      const existingNote = s.notes.find(n => n.id === body.id)
      if (!body.text.trim()) {
        if (existingNote) s.notes.splice(s.notes.indexOf(existingNote), 1)
      } else if (existingNote) {
        existingNote.text = body.text.trim()
      } else {
        s.notes.push({ id: body.id, text: body.text.trim(), kind: body.kind, at: Date.now(), eventId: body.eventId ?? s.events.at(-1)?.id ?? null, hypothesisId: body.hypothesisId ?? null, hypothesis: 'task-entry' })
      }
    } else if (parts[1] === 'screenshots') {
      if (s.status === 'closed') return json({ error: 'Session is closed to changes' }, 409)
      if ((s.screenshots?.length || 0) >= 50) return json({ error: 'Session screenshot limit reached' }, 429)
      if (!['action', 'hypothesis'].includes(body.kind) || typeof body.dataUrl !== 'string') return json({ error: 'Invalid screenshot' }, 400)
      if (body.kind === 'action' && (typeof body.eventId !== 'string' || !s.events.some(e => e.id === body.eventId && (e.type === 'click' || e.type === 'screen' || e.type === 'manual')))) return json({ error: 'Action not found' }, 400)
      if (body.kind === 'hypothesis' && !db.folders.find(folder => folder.id === s.folderId)?.hypotheses.some(item => item.id === body.hypothesisId)) return json({ error: 'Hypothesis not found' }, 400)
      const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(body.dataUrl)
      if (!match) return json({ error: 'Use a PNG, JPEG, or WebP image' }, 400)
      const bytes = Buffer.from(match[2], 'base64')
      const signature = match[1] === 'png' ? bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) : match[1] === 'jpeg' ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255 : bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP'
      if (!signature || !bytes.length || bytes.length > 2000000) return json({ error: 'Screenshot file is corrupted or larger than 2 MB' }, 400)
      const id = randomUUID()
      const mimeType = `image/${match[1]}`
      const filename = `${id}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`
      writeFileSync(join(screenshotDirectory, filename), bytes, { mode: 0o600 })
      s.screenshots ||= []
      s.screenshots.push({ id, kind: body.kind, eventId: body.kind === 'action' ? body.eventId : null, hypothesisId: body.kind === 'hypothesis' ? body.hypothesisId : null, mimeType, filename, at: Date.now() })
    } else if (parts[1] === 'outcome') {
      if (s.status === 'closed') return json({ error: 'Session is closed to changes' }, 409)
      if (!['unmarked', 'independent', 'assisted', 'failed'].includes(body.outcome)) return json({ error: 'Invalid outcome' }, 400)
      s.outcome = body.outcome
    } else return json({}, 404)
    save(); return json(s)
  }}
}
