import { $, toast } from '../lib/utils.js'
import { S } from '../state/store.js'
import { FONTS } from '../editor/constants.js'
import { addLayer, layerAction } from '../editor/layers.js'
import { undo, redo } from '../editor/history.js'
import { exportFlag } from '../tools/export.js'
import { importImage, importJson } from '../tools/importers.js'
import { createProject, flush } from '../services/projects.js'
import { signOut } from '../services/auth.js'
import { showAuth } from './auth-modal.js'

export function initToolbar() {
  $('#fmenu').innerHTML = FONTS.map(f => `<button class="b" data-font="${f}" style="font-family:'${f}'">${f}</button>`).join('')
  $('#bar').addEventListener('click', e => {
    const t = e.target.dataset.add, f = e.target.dataset.font
    if (f) addLayer('text', { font: f })
    else if (t) t === 'img' ? $('#fimg').click() : addLayer(t)
  })
  $('#undo').onclick = undo; $('#redo').onclick = redo
  $('#exp').onclick = () => exportFlag($('#fmt').value)
  $('#new').onclick = () => createProject()
  $('#impj').onclick = () => $('#fjson').click()
  $('#fimg').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importImage(f) }
  $('#fjson').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) importJson(f) }
  $('#acct').onclick = async () => {
    if (S.user) { await flush(); await signOut(); toast('Signed out') } else showAuth()
  }
  document.addEventListener('keydown', e => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || !$('#modal').hidden) return
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase()
    if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo() }
    else if (mod && k === 'y') { e.preventDefault(); redo() }
    else if (k === 'delete' || k === 'backspace') layerAction('del')
  })
}
