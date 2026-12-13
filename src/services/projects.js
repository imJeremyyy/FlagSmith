import { supabase } from '../lib/supabase.js'
import { store } from '../lib/storage.js'
import { uid, toast } from '../lib/utils.js'
import { S, emit } from '../state/store.js'
import { LIMIT } from '../editor/constants.js'

const GUEST = 'flagsmith:guest'
let timer

export const blank = (name = 'Untitled flag') => ({ id: uid(), name, ratio: '3:2', bg: '#ffffff', layers: [] })
const toRow = p => ({ id: p.id, user_id: S.user.id, name: p.name, data: { ratio: p.ratio, bg: p.bg, layers: p.layers }, updated_at: new Date().toISOString() })
const fromRow = r => ({ id: r.id, name: r.name, ratio: '3:2', bg: '#ffffff', layers: [], ...r.data })
const reset = p => { S.cur = p; S.sel = null; S.hist = []; S.fut = []; S.armed = null }

export const canCreate = () => Boolean(S.user) || S.projects.length < LIMIT

export async function loadProjects() {
  if (S.user) {
    const guest = (store.get(GUEST) || []).filter(p => p.layers?.length)
    if (guest.length) {
      const { error } = await supabase.from('flags').upsert(guest.map(p => toRow({ ...p, id: uid() })))
      if (!error) { store.set(GUEST, []); toast('Your guest flags were moved to your account.') }
    }
    const { data, error } = await supabase.from('flags').select('*').order('updated_at', { ascending: false })
    if (error) toast(error.message)
    S.projects = error ? [] : data.map(fromRow)
  } else S.projects = store.get(GUEST) || []
  if (!S.projects.length) S.projects = [blank()]
  reset(S.projects[0])
}

export function scheduleSave() { clearTimeout(timer); timer = setTimeout(flush, 500) }

export async function flush() {
  clearTimeout(timer)
  if (!S.cur) return
  if (S.user) {
    const { error } = await supabase.from('flags').upsert(toRow(S.cur))
    if (error) toast('Cloud save failed: ' + error.message)
  } else if (!store.set(GUEST, S.projects)) toast('Browser storage is full. Remove images or old flags.')
}

export function openProject(id) {
  flush(); reset(S.projects.find(p => p.id === id)); emit('render')
}

export function createProject(p) {
  if (!canCreate()) { emit('needAuth', `Guests can keep ${LIMIT} flags. Create a free account to save more.`); return false }
  flush(); p = p || blank(`Untitled flag ${S.projects.length + 1}`)
  S.projects.push(p); reset(p); emit('render'); flush(); return true
}

export async function deleteProject(id) {
  clearTimeout(timer)
  S.projects = S.projects.filter(p => p.id !== id)
  if (S.cur?.id === id) S.cur = null
  if (S.user) { const { error } = await supabase.from('flags').delete().eq('id', id); if (error) toast(error.message) }
  else store.set(GUEST, S.projects)
  if (!S.projects.length) S.projects = [blank()]
  if (!S.cur) reset(S.projects[0])
}
