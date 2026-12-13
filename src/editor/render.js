import { $ } from '../lib/utils.js'
import { S, byId } from '../state/store.js'
import { dim } from './constants.js'
import { el, box } from './shapes.js'

// [dx, dy, cursor] for the 8 resize handles
export const HND = { nw: [-1, -1, 'nwse'], n: [0, -1, 'ns'], ne: [1, -1, 'nesw'], e: [1, 0, 'ew'], se: [1, 1, 'nwse'], s: [0, 1, 'ns'], sw: [-1, 1, 'nesw'], w: [-1, 0, 'ew'] }

function overlay(l) {
  const [w, h] = box(l), g = `translate(${l.x} ${l.y}) rotate(${l.r})`, z = 8
  const handles = Object.entries(HND).map(([k, [sx, sy, c]]) =>
    `<rect data-h="${k}" x="${sx * w / 2 - z}" y="${sy * h / 2 - z}" width="${2 * z}" height="${2 * z}" fill="#fff" stroke="#2563eb" stroke-width="3" style="cursor:${c}-resize"/>`).join('')
  return `<g transform="${g}"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="6 4" pointer-events="none"/>
<line x1="0" y1="${-h / 2}" x2="0" y2="${-h / 2 - 34}" stroke="#2563eb" stroke-width="2" pointer-events="none"/>
<circle data-h="rot" cx="0" cy="${-h / 2 - 34}" r="10" fill="#2563eb" stroke="#fff" stroke-width="2" style="cursor:grab"/>${handles}</g>`
}

export function flagSVG(ui) {
  const [W, H] = dim(), sel = ui && byId(S.sel)
  const layers = S.cur.layers.map(l => `<g data-id="${l.id}"${ui ? ' style="cursor:move"' : ''}>${el(l)}</g>`).join('')
  return `<defs><clipPath id="fc"><rect width="${W}" height="${H}"/></clipPath></defs><g clip-path="url(#fc)"><rect width="${W}" height="${H}" fill="${S.cur.bg}"/>${layers}</g>${sel ? overlay(sel) : ''}`
}

export function renderCanvas() {
  const [W, H] = dim(), s = $('#cv')
  s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.innerHTML = flagSVG(true)
}
