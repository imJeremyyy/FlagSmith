import { toast } from '../lib/utils.js'
import { dim, FONTS, RATIOS } from '../editor/constants.js'
import { UNIT, mk } from '../editor/shapes.js'
import { addLayer } from '../editor/layers.js'
import { blank, createProject } from '../services/projects.js'

export function importImage(file) {
  const fr = new FileReader()
  fr.onload = () => {
    const i = new Image()
    i.onload = () => {
      const iw = i.naturalWidth || 400, ih = i.naturalHeight || 300, s = Math.min(1, 1000 / Math.max(iw, ih))
      const c = document.createElement('canvas'); c.width = Math.round(iw * s); c.height = Math.round(ih * s)
      c.getContext('2d').drawImage(i, 0, 0, c.width, c.height)
      const src = c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', .9), [W, H] = dim(), k = Math.min(W * .6 / iw, H * .6 / ih)
      addLayer('img', { src, w: Math.round(iw * k), h: Math.round(ih * k) })
    }
    i.onerror = () => toast('Could not read that image.'); i.src = fr.result
  }
  fr.readAsDataURL(file)
}

// Never trust imported JSON: coerce every field.
const sanitize = l => {
  const t = (l.t in UNIT || l.t === 'text' || l.t === 'img') ? l.t : 'rect'
  const c = v => /^#[0-9a-f]{6}$/i.test(v) ? v : '#000000', n = (v, d) => Number.isFinite(+v) ? +v : d
  return mk(t, {
    x: n(l.x, 0), y: n(l.y, 0), w: Math.max(1, n(l.w, 100)), h: Math.max(1, n(l.h, 100)), r: n(l.r, 0), f: c(l.f), s: c(l.s),
    sw: Math.max(0, n(l.sw, 0)), o: Math.min(1, Math.max(0, n(l.o, 1))), tx: String(l.tx || 'TEXT').slice(0, 60), fs: Math.max(8, n(l.fs, 80)),
    font: FONTS.includes(l.font) ? l.font : 'Georgia', src: /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(l.src || '') ? l.src : '',
  })
}

export function importJson(file) {
  const fr = new FileReader()
  fr.onload = () => {
    try {
      const o = JSON.parse(fr.result); if (!Array.isArray(o.layers)) throw 0
      createProject({ ...blank(String(o.name || 'Imported flag').slice(0, 60)), ratio: RATIOS[o.ratio] ? o.ratio : '3:2', bg: /^#[0-9a-f]{6}$/i.test(o.bg) ? o.bg : '#ffffff', layers: o.layers.slice(0, 200).map(sanitize) })
    } catch { toast('That file is not a Flagsmith project.') }
  }
  fr.readAsText(file)
}
