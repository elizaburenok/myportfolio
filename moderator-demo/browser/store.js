import { state } from './state.js'
export function openStore() {
  return {
    load: () => state.workspace,
    save: value => { state.workspace = value },
    legacyData: () => null,
  }
}
