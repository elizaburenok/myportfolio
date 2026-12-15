export let state = { workspace: null, files: new Map() }
export function replaceState(value) {
  state = value ?? { workspace: null, files: new Map() }
}
