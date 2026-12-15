# Hypothesis Testing moderator demo

Public portfolio demo of the moderator interface from the local UX research pilot.

Each visitor has a separate IndexedDB workspace. Projects, sessions, observations, hypothesis ratings, and screenshots stay in that browser. The accounting participant prototype can be opened in another tab of the same browser to record actions. Sharing a participant link with a different browser does not share the workspace.

The original research API and its validation rules are reused with browser adapters for storage, files, and cryptographic IDs. No original research database, participant results, or access keys are included.

## Build

Use Node.js 22+ and npm.

```sh
npm install
npm run build
npm run preview
```

Open http://127.0.0.1:5200/hypothesis-testing-demo/.

The build is static. Deploy the contents of `dist/` to the `hypothesis-testing-demo` GitHub Pages repository. `404.html` provides the client-side routes, and `.nojekyll` preserves generated assets.

`app/` contains the copied prototype source and its design components. `browser/` provides isolated browser storage and routes requests to the research API. The portfolio links to the stable public Pages URL.
