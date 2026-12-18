import assert from 'node:assert/strict'
import test from 'node:test'
import { initializeAnalytics } from '../src/analytics/initializeAnalytics.ts'

const origin = 'https://elizaburenok.vercel.app'
const key = 'portfolio.analytics.excluded'

function fixture(path = '/', hostname = origin) {
  let url = new URL(path, hostname)
  const data = new Map()
  const injections = []
  const storage = {
    getItem: name => data.get(name) ?? null,
    setItem: (name, value) => data.set(name, value),
    removeItem: name => data.delete(name),
  }
  const browser = {
    get location() { return url },
    localStorage: storage,
    history: { state: { test: true }, replaceState(state, _, path) { url = new URL(path, url) } },
  }
  const start = (production = true) => initializeAnalytics({ production, browser, inject: options => injections.push(options) })
  return { start, browser, data, injections }
}

test('real production visitors initialize tracking without creating an identifier', () => {
  const f = fixture()
  f.start()
  assert.equal(f.injections.length, 1)
  assert.equal(f.injections[0].mode, 'production')
  assert.equal(f.data.size, 0)
})

test('exclusion is saved before any tracker loads and survives later visits', () => {
  const f = fixture('/?case=risks&analytics=exclude#final-result')
  assert.equal(f.start(), 'Your visits are excluded in this browser.')
  assert.equal(f.data.get(key), '1')
  assert.equal(f.injections.length, 0)
  assert.equal(f.browser.location.href, `${origin}/?case=risks#final-result`)
  f.start()
  assert.equal(f.injections.length, 0)
})

test('exclusion stays local to the owner browser', () => {
  const owner = fixture('/?analytics=exclude')
  owner.start()
  const visitor = fixture()
  visitor.start()
  assert.equal(owner.injections.length, 0)
  assert.equal(visitor.injections.length, 1)
})

test('opting out in another tab stops events from an already loaded tracker', () => {
  const f = fixture()
  f.start()
  f.data.set(key, '1')
  assert.equal(f.injections[0].beforeSend({ type: 'pageview', url: origin }), null)
})

test('opt-in clears the setting but does not count the preference page itself', () => {
  const f = fixture('/?analytics=include')
  f.data.set(key, '1')
  assert.match(f.start(), /Future visits will be included/)
  assert.equal(f.data.has(key), false)
  assert.equal(f.injections.length, 0)
  f.start()
  assert.equal(f.injections.length, 1)
})

test('development, local builds, and preview hosts never load tracking', () => {
  for (const [production, host] of [[false, origin], [true, 'http://localhost:5174'],
    [true, 'http://127.0.0.1:4173'], [true, 'https://elizaburenok-git-preview.vercel.app']]) {
    const f = fixture('/', host)
    f.start(production)
    assert.equal(f.injections.length, 0, host)
  }
})

test('unreadable preferences prevent tracking', () => {
  const f = fixture()
  f.browser.localStorage.getItem = () => { throw new Error('Storage disabled') }
  assert.doesNotThrow(() => f.start())
  assert.equal(f.injections.length, 0)
})

test('failed exclusion writes report failure and still exclude the visit', () => {
  const f = fixture('/?analytics=exclude')
  f.browser.localStorage.setItem = () => { throw new Error('Storage full') }
  assert.match(f.start(), /could not be saved/)
  assert.equal(f.injections.length, 0)
})

test('outgoing URLs omit query parameters and fragments', () => {
  const f = fixture()
  f.start()
  const event = f.injections[0].beforeSend({ type: 'pageview', url: `${origin}/?case=risks&email=test@example.com#details` })
  assert.deepEqual(event, { type: 'pageview', url: `${origin}/` })
})
