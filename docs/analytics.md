# Portfolio analytics

The portfolio uses the official `@vercel/analytics` package. Data is viewed in the Vercel project dashboard, under **Analytics**. No separate analytics account, API key, database, or custom visitor identifier is needed.

## Activate after deployment

1. In the Vercel project serving `elizaburenok.vercel.app`, open **Analytics** and click **Enable** if it is not already enabled. Review the plan shown there before enabling any paid options.
2. Deploy this change. Enabling Analytics creates the collection endpoints on the next deployment.
3. Before testing the live deployment, open <https://elizaburenok.vercel.app/?analytics=exclude> in each browser/profile/device you use. A confirmation appears. No analytics script is loaded on this preference visit.
4. Open the normal portfolio in a separate, non-excluded browser to verify that visits arrive in the dashboard. Ad blockers can prevent collection.

## Excluding your visits

The exclusion saves only `portfolio.analytics.excluded = 1` in this site's local storage. It applies to the homepage and case pages on the same origin, survives reloads and IP changes, and is checked before loading analytics and again before every event. It also stops events from an already open tab once the setting changes in another tab.

This preference is per browser/profile and origin. Set it separately in Safari, Chrome, on your phone, and on any future custom domain. Clearing site data removes it; a new private browsing session needs its own exclusion. Nothing attempts to fingerprint a device or identify you across browsers.

To count a browser again, open <https://elizaburenok.vercel.app/?analytics=include>. That preference visit is not counted; later normal visits can be counted. If storage is unavailable, the page reports that it could not save the setting and suppresses analytics for that visit. If stored preferences cannot be read, tracking is suppressed.

## Collection scope and limits

- Tracking runs only in production builds on the exact hostname `elizaburenok.vercel.app`. Local development, local production previews, and Vercel preview URLs are excluded. Add any future production custom domain to the hostname policy in `src/analytics/initializeAnalytics.ts`.
- The loader runs once before React renders, so Strict Mode cannot double-initialize it.
- Query parameters and fragments are removed from outgoing page URLs. This means the current query-based case routes appear under `/` in the Pages report, while their pageviews still contribute to totals.
- Only normal Vercel pageviews are collected. No custom events, session recordings, keystrokes, hardware IDs, IP database, or persistent person ID are added by this implementation. Embedded static prototypes and external prototype sites do not load this integration.
- Visitor counts are estimates, not a permanent list of distinct people. Vercel's daily visitor hash resets; returning visitors on a later day can count again. The dashboard shows visits over time; this integration does not send an alert for each arrival or guarantee an instantaneous active-user count.
- History starts after activation and deployment. Existing past visits cannot be recovered through this integration.

References: [Vercel setup](https://vercel.com/docs/analytics/quickstart), [visitor counting](https://vercel.com/docs/analytics), [event filtering](https://vercel.com/docs/analytics/package), [plan limits](https://vercel.com/docs/analytics/limits-and-pricing).

## Verify

Run `npm run test:analytics` and `npm run build`. The tests verify first-visit exclusion, persistence, independent browser profiles, cross-tab exclusion, re-enabling, blocked storage, production host restrictions, and URL cleanup without sending real analytics data.
