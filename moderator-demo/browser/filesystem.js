import { Buffer } from 'buffer'
import { state } from './state.js'
export function mkdirSync() {}
export function existsSync(path) { return state.files.has(path) }
export function readFileSync(path, encoding) {
  if (!state.files.has(path)) throw new Error('File not found')
  const bytes = Buffer.from(state.files.get(path))
  return encoding ? bytes.toString(encoding) : bytes
}
export function writeFileSync(path, value) { state.files.set(path, Buffer.from(value)) }
export function unlinkSync(path) { state.files.delete(path) }
