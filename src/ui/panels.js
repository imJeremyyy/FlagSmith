import { $, $$, esc } from '../lib/utils.js'
import { S, byId, emit } from '../state/store.js'
import { NAME, ICON, FONTS, COLORS, RATIOS, LIMIT } from '../editor/constants.js'
import { renderCanvas } from '../editor/render.js'
import { push } from '../editor/history.js'
import { layerAction } from '../editor/layers.js'
import { PRE, preset } from '../editor/presets.js'
import { openProject, deleteProject } from '../services/projects.js'

export function renderProps() {
  const l = byId(S.sel), P = $('#props')
  if (!l) { P.innerHTML = '<p class="hint">Select a layer to edit it. Drag to move, use the handles to resize, and the round handle to rotate.</p>'; return }
  const n = (k, t, st = 1) => `<label>${t}<input type="number" data-k="${k}" step="${st}" value="${l[k]}"></label>`
  const c = (k, t) => `<label>${t}<input type="color" data-k="${k}" value="${l[k]}"></label>`
  P.innerHTML = `<div class="grid">${n('x', 'X')}${n('y', 'Y')}${l.t === 'text' ? n('fs', 'Size') : n('w', 'Width') + n('h', 'Height')}${n('r', 'Rotate °')}
 ${l.t === 'img' ? '' : c('f', 'Fill') + c('s', 'Outline') + n('sw', 'Outline width')}</div>
 ${l.t === 'text' ? `<label>Text<input data-k="tx" value="${esc(l.tx)}"></label><label>Font<select data-k="font">${FONTS.map(f => `<option${f === l.font ? ' selected' : ''}>${f}</option>`).join('')}</select></label>` : ''}
 <label>Opacity<input type="range" data-k="o" min="0" max="1" step=".05" value="${l.o}"></label>
 <div class="row"><button class="b" data-a="dup">Duplicate</button><button class="b" data-a="fwd">Forward</button><button class="b" data-a="back">Back</button><button class="b" data-a="del">Delete</button></div>`
}

export function syncProps() {
  const l = byId(S.sel)
  if (l) $$('#props [data-k]').forEach(i => { if (document.activeElement !== i) i.value = l[i.dataset.k] })
}

export function renderLayers() {
  $('#layers').innerHTML = [...S.cur.layers].reverse().map(l =>
    `<div class="ly${l.id === S.sel ? ' on' : ''}" data-id="${l.id}"><span>${ICON[l.t]} ${esc(l.t === 'text' ? l.tx : NAME[l.t])}</span></div>`).join('')
    || '<p class="hint">No layers yet. Add a shape or pick a preset.</p>'
}

export function renderProjects() {
  $('#projs').innerHTML = S.projects.map(p =>
    `<div class="pr${p.id === S.cur.id ? ' on' : ''}" data-id="${p.id}"><span>${esc(p.name)}</span><button data-del="${p.id}" title="Delete">${S.armed === p.id ? 'Sure?' : '✕'}</button></div>`).join('')
  $('#quota').textContent = S.user ? `${S.projects.length} flags · ${S.user.email}` : `Guest · ${S.projects.length}/${LIMIT} flags`
  $('#acct').textContent = S.user ? 'Sign out' : 'Sign in / Sign up'
}

export function renderAll() {
  if (!S.cur) return
  if (document.activeElement !== $('#pname')) $('#pname').value = S.cur.name
  $('#ratio').value = S.cur.ratio; $('#bg').value = S.cur.bg
  renderCanvas(); renderProps(); renderLayers(); renderProjects()
}

export function initPanels() {
  $('#pre').innerHTML = Object.keys(PRE).map(n => `<button class="b" data-p="${n}">${n}</button>`).join('')
  $('#pre').addEventListener('click', e => { if (e.target.dataset.p) preset(e.target.dataset.p) })
  $('#ratio').innerHTML = Object.keys(RATIOS).map(r => `<option>${r}</option>`).join('')
  $('#ratio').onchange = e => { push(); S.cur.ratio = e.target.value; emit('save'); emit('render') }
  $('#bg').addEventListener('focus', push)
  $('#bg').oninput = e => { S.cur.bg = e.target.value; renderCanvas(); emit('save') }
  $('#pal').innerHTML = COLORS.map(c => `<button style="background:${c}" data-c="${c}" title="${c}" aria-label="${c}"></button>`).join('')
  $('#pal').addEventListener('click', e => {
    const c = e.target.dataset.c; if (!c) return
    push(); const l = byId(S.sel); (l && l.t !== 'img') ? l.f = c : S.cur.bg = c; emit('save'); emit('render')
  })
  $('#pname').oninput = e => { S.cur.name = e.target.value || 'Untitled flag'; emit('save'); renderProjects() }

  const P = $('#props')
  P.addEventListener('focusin', push)
  P.addEventListener('input', e => {
    const k = e.target.dataset.k, l = byId(S.sel); if (!k || !l) return
    let v = e.target.value
    if (e.target.type === 'number' || e.target.type === 'range') {
      v = parseFloat(v); if (isNaN(v)) return
      if (['w', 'h', 'fs'].includes(k)) v = Math.max(1, v); if (k === 'sw') v = Math.max(0, v)
    }
    l[k] = v; renderCanvas(); renderLayers(); emit('save')
  })
  P.addEventListener('click', e => { if (e.target.dataset.a) layerAction(e.target.dataset.a) })
  $('#layers').addEventListener('click', e => { const r = e.target.closest('[data-id]'); if (r) { S.sel = r.dataset.id; renderAll() } })
  $('#projs').addEventListener('click', async e => {
    const d = e.target.dataset.del
    if (d) {
      if (S.armed !== d) { S.armed = d; renderProjects(); return }
      S.armed = null; await deleteProject(d); emit('render'); return
    }
    const r = e.target.closest('[data-id]'); if (r && r.dataset.id !== S.cur.id) openProject(r.dataset.id)
  })
}
