// Single shared app state + a tiny event bus (keeps modules decoupled).
export const S = { cur: null, projects: [], sel: null, user: null, hist: [], fut: [], armed: null }
const h = {}
export const on = (e, f) => (h[e] = h[e] || []).push(f)
export const emit = (e, d) => (h[e] || []).forEach(f => f(d))
export const byId = id => S.cur?.layers.find(l => l.id === id)
export const commit = () => { emit('save'); emit('render') }
