import type { BeforeSendEvent } from '@vercel/analytics'

const EXCLUDE_KEY = 'portfolio.analytics.excluded'
const PRODUCTION_HOST = 'elizaburenok.vercel.app'

type Browser = Pick<Window, 'location' | 'history' | 'localStorage'>
type TrackerOptions = {
  mode: 'production'
  beforeSend: (event: BeforeSendEvent) => BeforeSendEvent | null
}

function excluded(browser: Browser) {
  try {
    return browser.localStorage.getItem(EXCLUDE_KEY) === '1'
  } catch {
    // If preferences cannot be read, do not risk counting the owner's tests.
    return true
  }
}

export function initializeAnalytics({ production, browser, inject }: {
  production: boolean
  browser: Browser
  inject: (options: TrackerOptions) => unknown
}): string | undefined {
  const url = new URL(browser.location.href)
  const command = url.searchParams.get('analytics')
  if (command === 'exclude' || command === 'include') {
    let saved = false
    try {
      if (command === 'exclude') browser.localStorage.setItem(EXCLUDE_KEY, '1')
      else browser.localStorage.removeItem(EXCLUDE_KEY)
      saved = true
    } catch { /* The preference link itself is always excluded, even if saving fails. */ }
    url.searchParams.delete('analytics')
    browser.history.replaceState(browser.history.state, '', `${url.pathname}${url.search}${url.hash}`)
    if (!saved) return 'Your analytics preference could not be saved. Tracking is off for this visit. Allow site storage and try again.'
    return command === 'exclude'
      ? 'Your visits are excluded in this browser.'
      : 'Future visits will be included in analytics in this browser.'
  }

  // An exact hostname allowlist also excludes local builds and Vercel previews.
  const allowed = () => production && browser.location.hostname === PRODUCTION_HOST && !excluded(browser)
  if (!allowed()) return

  inject({
    mode: 'production',
    beforeSend: event => {
      // Recheck on every event, so opting out in another tab takes effect here.
      if (!allowed()) return null
      const eventUrl = new URL(event.url, browser.location.href)
      eventUrl.search = ''
      eventUrl.hash = ''
      return { ...event, url: eventUrl.href }
    },
  })
}
