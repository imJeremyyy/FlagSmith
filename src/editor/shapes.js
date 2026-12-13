import { esc, uid } from '../lib/utils.js'

const STAR = (() => {
  const p = []
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .382 : 1; p.push(`${(Math.cos(a) * r).toFixed(3)},${(Math.sin(a) * r).toFixed(3)}`) }
  return p.join(' ')
})()

// Unit-sized geometry (-1..1); each layer scales it by w/2, h/2.
export const UNIT = {
  rect: '<rect x="-1" y="-1" width="2" height="2"/>',
  ellipse: '<circle r="1"/>',
  tri: '<polygon points="0,-1 1,1 -1,1"/>',
  star: `<polygon points="${STAR}"/>`,
  cross: '<polygon points="-.34,-1 .34,-1 .34,-.34 1,-.34 1,.34 .34,.34 .34,1 -.34,1 -.34,.34 -1,.34 -1,-.34 -.34,-.34"/>',
  moon: '<path d="M.689 -.7245A1 1 0 1 0 .689 .7245A.8 .8 0 1 1 .689 -.7245Z"/>',
}

export const mk = (t, o) => ({ id: uid(), t, x: 0, y: 0, w: 100, h: 100, r: 0, f: '#ce1126', s: '#000000', sw: 0, o: 1, ...o })
export const box = l => l.t === 'text' ? [Math.max(20, l.tx.length * l.fs * .58), l.fs * 1.1] : [l.w, l.h]

export function el(l) {
  const g = `translate(${l.x} ${l.y}) rotate(${l.r})`
  if (l.t === 'text') return `<text transform="${g}" text-anchor="middle" dominant-baseline="central" font-size="${l.fs}" font-family="${esc(l.font)}" font-weight="700" fill="${esc(l.f)}" opacity="${l.o}" stroke="${l.sw ? esc(l.s) : 'none'}" stroke-width="${l.sw}">${esc(l.tx)}</text>`
  if (l.t === 'img') return `<image transform="${g}" xlink:href="${esc(l.src)}" x="${-l.w / 2}" y="${-l.h / 2}" width="${l.w}" height="${l.h}" preserveAspectRatio="none" opacity="${l.o}"/>`
  const sw = l.sw ? l.sw / ((l.w + l.h) / 4) : 0
  return `<g transform="${g} scale(${l.w / 2} ${l.h / 2})" fill="${esc(l.f)}" opacity="${l.o}" stroke="${sw ? esc(l.s) : 'none'}" stroke-width="${sw}" stroke-linejoin="round">${UNIT[l.t]}</g>`
}
