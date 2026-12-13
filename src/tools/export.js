import { S } from '../state/store.js'
import { dim } from '../editor/constants.js'
import { flagSVG } from '../editor/render.js'
import { snap } from '../editor/history.js'
import { toast } from '../lib/utils.js'

const svgStr = k => {
  const [W, H] = dim()
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * k}" height="${H * k}" viewBox="0 0 ${W} ${H}">${flagSVG(false)}</svg>`
}

async function toPng(k) {
  const [W, H] = dim(), url = URL.createObjectURL(new Blob([svgStr(k)], { type: 'image/svg+xml' })), img = new Image()
  await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url })
  const c = document.createElement('canvas'); c.width = W * k; c.height = H * k
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url)
  return new Promise(r => c.toBlob(r, 'image/png'))
}

// Instant download: no dialogs, straight to the browser's downloads.
function download(blob, name) {
  const u = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(u), 3000)
}

export async function exportFlag(fmt) {
  const base = S.cur.name.replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '') || 'flag'
  try {
    if (fmt.startsWith('png')) download(await toPng(+fmt.slice(3)), base + '.png')
    else if (fmt === 'svg') download(new Blob([svgStr(1)], { type: 'image/svg+xml' }), base + '.svg')
    else download(new Blob([snap()], { type: 'application/json' }), base + '.json')
  } catch { toast('Export failed. Try SVG or a smaller size.') }
}
