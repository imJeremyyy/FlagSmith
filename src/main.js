import './styles/main.css'
import { on } from './state/store.js'
import { initAuth } from './services/auth.js'
import { loadProjects, scheduleSave } from './services/projects.js'
import { renderAll, initPanels } from './ui/panels.js'
import { initToolbar } from './ui/toolbar.js'
import { initAuthModal, showAuth } from './ui/auth-modal.js'
import { initCanvas } from './editor/interactions.js'

async function boot() {
  on('render', renderAll)
  on('save', scheduleSave)
  on('needAuth', msg => showAuth(msg, 'up'))
  on('auth', async () => { await loadProjects(); renderAll() }) // signed in / out
  initPanels(); initToolbar(); initAuthModal(); initCanvas()
  await initAuth(); await loadProjects(); renderAll()
}
boot()
