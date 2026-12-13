export const $ = s => document.querySelector(s)
export const $$ = s => document.querySelectorAll(s)
export const uid = () => crypto.randomUUID()
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let t
export function toast(m) {
  const e = $('#toast'); e.textContent = m; e.classList.add('on')
  clearTimeout(t); t = setTimeout(() => e.classList.remove('on'), 2800)
}
