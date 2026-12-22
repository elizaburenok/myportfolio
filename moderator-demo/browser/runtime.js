import { Buffer } from 'buffer'
import { createResearchApi } from '../app/research/api.mjs'
import { state, replaceState } from './state.js'

const databaseName = 'portfolio-moderator-demo-v1'
const base = import.meta.env.BASE_URL
let database
let queue = Promise.resolve()

async function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1)
    request.onupgradeneeded = () => request.result.createObjectStore('workspace')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
function readState() {
  return new Promise((resolve, reject) => {
    const request = database.transaction('workspace').objectStore('workspace').get('current')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}
function saveState() {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('workspace', 'readwrite')
    transaction.objectStore('workspace').put(state, 'current')
    transaction.oncomplete = resolve
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })
}
function withWorkspace(action) {
  const execute = async () => {
    replaceState(await readState())
    const api = createResearchApi('/demo')
    const result = await action(api)
    await saveState()
    return result
  }
  if (navigator.locks) return navigator.locks.request(databaseName, execute)
  const result = queue.then(execute)
  queue = result.catch(() => {})
  return result
}

function publicPath(value) {
  if (value.startsWith('/') && !value.startsWith(base) && !value.startsWith('//')) return base + value.slice(1)
  return value
}
function adaptResources(root) {
  const elements = root instanceof Element ? [root, ...root.querySelectorAll('[src],link[href],a[href]')] : [...root.querySelectorAll('[src],link[href],a[href]')]
  for (const element of elements) {
    for (const attribute of ['src', 'href']) {
      const value = element.getAttribute(attribute)
      if (value?.startsWith('/')) {
        const path = publicPath(value)
        if (path !== value) element.setAttribute(attribute, path)
      }
    }
  }
}

function addSampleSessions() {
  if (state.sampleSessionsInitialized) return
  state.sampleSessionsInitialized = true
  const { folders, sessions } = state.workspace
  if (!folders.some(folder => folder.id === 'outsourcing')
    || sessions.some(session => session.folderId === 'outsourcing')) return

  for (const [index, day] of [21, 23, 25].entries()) {
    const startedAt = Date.UTC(2026, 10, day, 12)
    const endedAt = startedAt + 15 * 60 * 1000
    sessions.push({
      id: crypto.randomUUID(),
      folderId: 'outsourcing',
      name: `Demo participant ${index + 1}`,
      nameConfirmed: true,
      participantToken: crypto.randomUUID(),
      status: 'closed',
      createdAt: startedAt,
      startedAt,
      endedAt,
      closedAt: endedAt,
      lastSeen: null,
      events: [],
      notes: [],
      hypothesisResults: {},
      respondentNotes: '',
      screenshots: [],
      outcome: 'unmarked',
      version: 'outsourcing-task-pilot-v1',
    })
  }
}

export async function startDemo() {
  globalThis.Buffer = Buffer
  database = await openDatabase()
  await withWorkspace(async api => {
    addSampleSessions()
    localStorage.setItem('ux-moderator-key', api.key)
  })
  const nativeFetch = window.fetch.bind(window)
  window.fetch = async (input, options) => {
    const request = new Request(input instanceof Request ? input : new URL(input, location.href), options)
    const url = new URL(request.url)
    if (url.origin === location.origin && url.pathname.includes('/api/research')) {
      url.pathname = '/api/research' + url.pathname.split('/api/research')[1]
      try {
        const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer()
        return await withWorkspace(api => api.fetch(new Request(url, { method: request.method, headers: request.headers, body })))
      } catch (error) {
        return Response.json({ error: error.name === 'QuotaExceededError' ? 'Browser storage is full. Export your results and remove unused screenshots.' : 'Could not save your demo workspace. Please try again.' }, { status: 500 })
      }
    }
    if (url.origin === location.origin) {
      const path = publicPath(url.pathname)
      if (path !== url.pathname) return nativeFetch(new Request(new URL(path + url.search, url), request))
    }
    return nativeFetch(request)
  }
  // Public prototype links open in another tab of this browser workspace.
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') adaptResources(record.target)
      else for (const node of record.addedNodes) if (node instanceof Element) adaptResources(node)
    }
  })
  adaptResources(document)
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'href'] })
  if (location.pathname === base || location.pathname === base.slice(0, -1)) {
    history.replaceState(null, '', base + 'moderator' + location.search + location.hash)
  }
  document.addEventListener('DOMContentLoaded', addDemoNotice, { once: true })
  addDemoNotice()
}
function addDemoNotice() {
  if (!document.body || document.querySelector('.public-demo-notice')) return
  const notice = document.createElement('div')
  notice.className = 'public-demo-notice'
  notice.textContent = 'Portfolio demo · Your workspace is saved in this browser. Test participant links in another tab on this device.'
  notice.style.cssText = 'position:fixed;bottom:0;left:0;right:0;z-index:10000;padding:8px 16px;background:#172031;color:#fff;text-align:center;font:12px/1.5 system-ui;box-shadow:0 -1px 8px #0001'
  document.body.append(notice)
}
