import { S, byId, commit } from '../state/store.js'
import { push } from './history.js'
import { dim } from './constants.js'
import { mk } from './shapes.js'

const DEF = {
  rect: { w: 240, h: 160 }, ellipse: { w: 200, h: 200 }, tri: { w: 200, h: 180 }, star: { w: 200, h: 200 }, cross: { w: 220, h: 220 }, moon: { w: 200, h: 200 },
  text: { w: 0, h: 0, tx: 'TEXT', fs: 90, font: 'Georgia', f: '#111111' },
}

export function addLayer(t, extra) {
  push(); const [W, H] = dim()
  const l = mk(t, { x: W / 2, y: H / 2, ...DEF[t], ...extra })
  S.cur.layers.push(l); S.sel = l.id; commit()
}

export function layerAction(a) {
  const L = S.cur.layers, l = byId(S.sel); if (!l) return
  push(); const i = L.indexOf(l)
  if (a === 'dup') { const c = { ...l, id: crypto.randomUUID(), x: l.x + 24, y: l.y + 24 }; L.push(c); S.sel = c.id }
  if (a === 'del') { L.splice(i, 1); S.sel = null }
  if (a === 'fwd' && i < L.length - 1) [L[i], L[i + 1]] = [L[i + 1], L[i]]
  if (a === 'back' && i > 0) [L[i], L[i - 1]] = [L[i - 1], L[i]]
  commit()
}
