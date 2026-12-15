import { startDemo } from '../../browser/runtime.js'
await startDemo()
await import('./main')
await import('../../browser/compact.css')
