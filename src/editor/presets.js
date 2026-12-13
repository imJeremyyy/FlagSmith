import { S, commit } from '../state/store.js'
import { push } from './history.js'
import { dim } from './constants.js'
import { mk } from './shapes.js'

const rc = (x, y, w, h, f) => mk('rect', { x: x + w / 2, y: y + h / 2, w, h, f })

export const PRE = {
  'Horizontal bands': (W, H) => ({ bg: '#ffffff', layers: ['#ae1c28', '#ffffff', '#21468b'].map((f, i) => rc(0, i * H / 3, W, H / 3, f)) }),
  'Vertical bands': (W, H) => ({ bg: '#ffffff', layers: ['#0055a4', '#ffffff', '#ef4135'].map((f, i) => rc(i * W / 3, 0, W / 3, H, f)) }),
  'Nordic cross': (W, H) => ({ bg: '#c8102e', layers: [rc(W * .32 - H * .08, 0, H * .16, H, '#ffffff'), rc(0, H * .42, W, H * .16, '#ffffff')] }),
  'Saltire': (W, H) => {
    const a = Math.atan2(H, W) * 180 / Math.PI, L = Math.hypot(W, H)
    return { bg: '#005eb8', layers: [mk('rect', { x: W / 2, y: H / 2, w: L, h: H * .2, r: a, f: '#ffffff' }), mk('rect', { x: W / 2, y: H / 2, w: L, h: H * .2, r: -a, f: '#ffffff' })] }
  },
  'Disc': (W, H) => ({ bg: '#ffffff', layers: [mk('ellipse', { x: W / 2, y: H / 2, w: H * .6, h: H * .6, f: '#bc002d' })] }),
  'Triangle hoist': (W, H) => ({ bg: '#ffffff', layers: [rc(0, 0, W, H / 2, '#ffffff'), rc(0, H / 2, W, H / 2, '#d7141a'), mk('tri', { x: W * .25, y: H / 2, w: H, h: W * .5, r: 90, f: '#11457e' })] }),
  'Canton stripes': (W, H) => ({ bg: '#ffffff', layers: [...Array(7)].map((_, i) => rc(0, i * H / 7, W, H / 7, i % 2 ? '#ffffff' : '#b22234')).concat([rc(0, 0, W * .42, H * 4 / 7, '#3c3b6e'), mk('star', { x: W * .21, y: H * 2 / 7, w: H * .24, h: H * .24, f: '#ffffff' })]) }),
  'Crescent & star': (W, H) => ({ bg: '#e30a17', layers: [mk('moon', { x: W * .38, y: H / 2, w: H * .5, h: H * .5, f: '#ffffff' }), mk('star', { x: W * .58, y: H / 2, w: H * .22, h: H * .22, f: '#ffffff', r: 18 })] }),
}

export function preset(name) {
  push(); const [W, H] = dim(), r = PRE[name](W, H)
  S.cur.bg = r.bg; S.cur.layers = r.layers; S.sel = null; commit()
}
