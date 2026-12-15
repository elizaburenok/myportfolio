import { copyFile, writeFile, rm } from 'node:fs/promises'
// The public moderator demo includes the accounting study only.
// Other bundled products belong to their individual portfolio prototypes.
await rm(new URL('../dist/prototypes/', import.meta.url), { recursive: true, force: true })
await copyFile(new URL('../dist/index.html', import.meta.url), new URL('../dist/404.html', import.meta.url))
await writeFile(new URL('../dist/.nojekyll', import.meta.url), '')
