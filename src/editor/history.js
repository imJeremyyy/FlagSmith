import { S, byId, commit } from '../state/store.js'

export const snap = () => JSON.stringify(S.cur)
export function push() {
  const s = snap()
  if (S.hist.at(-1) !== s) S.hist.push(s)
  if (S.hist.length > 30) S.hist.shift()
  S.fut = []
}
function restore(s) {
  const o = JSON.parse(s)
  Object.keys(S.cur).forEach(k => delete S.cur[k]); Object.assign(S.cur, o)
  if (!byId(S.sel)) S.sel = null
  commit()
}
export const undo = () => { if (S.hist.length) { S.fut.push(snap()); restore(S.hist.pop()) } }
export const redo = () => { if (S.fut.length) { S.hist.push(snap()); restore(S.fut.pop()) } }
