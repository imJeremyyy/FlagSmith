import { $ } from '../lib/utils.js'
import { S, byId, emit } from '../state/store.js'
import { box } from './shapes.js'
import { HND, renderCanvas } from './render.js'
import { snap } from './history.js'
import { renderAll, syncProps } from '../ui/panels.js'

// Move, 8-handle resize (anchored to the opposite side) and rotate.
export function initCanvas() {
  const svg = $('#cv'); let drag = null
  const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())

  svg.addEventListener('pointerdown', e => {
    const p = pt(e), h = e.target.dataset.h, L = byId(S.sel)
    if (h && L) {
      const [w0, h0] = box(L)
      drag = { m: h === 'rot' ? 'rot' : 'rs', h, l: L, x0: L.x, y0: L.y, w0, h0, fs0: L.fs, r0: L.r, snap: snap() }
    } else {
      const g = e.target.closest('[data-id]')
      if (g) { const l = byId(g.dataset.id); S.sel = l.id; drag = { m: 'mv', l, dx: l.x - p.x, dy: l.y - p.y, snap: snap() } } else S.sel = null
      renderAll()
    }
    if (drag) svg.setPointerCapture(e.pointerId)
  })

  svg.addEventListener('pointermove', e => {
    if (!drag) return
    const p = pt(e), l = drag.l
    if (!drag.pushed) { S.hist.push(drag.snap); S.fut = []; drag.pushed = 1 }
    if (drag.m === 'mv') { l.x = Math.round(p.x + drag.dx); l.y = Math.round(p.y + drag.dy) }
    else if (drag.m === 'rot') {
      let a = Math.atan2(p.y - drag.y0, p.x - drag.x0) * 180 / Math.PI + 90
      if (e.shiftKey) a = Math.round(a / 15) * 15
      l.r = Math.round(((a + 180) % 360 + 360) % 360 - 180)
    } else {
      const [sx, sy] = HND[drag.h], a = drag.r0 * Math.PI / 180, dx = p.x - drag.x0, dy = p.y - drag.y0
      const lx = dx * Math.cos(a) + dy * Math.sin(a), ly = -dx * Math.sin(a) + dy * Math.cos(a)
      let nw = sx ? Math.max(8, sx * lx + drag.w0 / 2) : drag.w0, nh = sy ? Math.max(8, sy * ly + drag.h0 / 2) : drag.h0
      if (l.t === 'text') {
        const k = sy ? nh / drag.h0 : nw / drag.w0
        l.fs = Math.max(8, Math.round(drag.fs0 * k)); nw = drag.w0 * l.fs / drag.fs0; nh = drag.h0 * l.fs / drag.fs0
      } else { l.w = Math.round(nw); l.h = Math.round(nh) }
      const cx = sx ? sx * (nw - drag.w0) / 2 : 0, cy = sy ? sy * (nh - drag.h0) / 2 : 0
      l.x = Math.round(drag.x0 + cx * Math.cos(a) - cy * Math.sin(a)); l.y = Math.round(drag.y0 + cx * Math.sin(a) + cy * Math.cos(a))
    }
    renderCanvas(); syncProps(); emit('save')
  })
  ;['pointerup', 'pointercancel'].forEach(t => svg.addEventListener(t, () => { drag = null }))
}
