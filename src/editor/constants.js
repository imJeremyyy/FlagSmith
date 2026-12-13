import { S } from '../state/store.js'

export const RATIOS = { '3:2': [900, 600], '2:1': [900, 450], '5:3': [900, 540], '4:3': [900, 675], '1:1': [800, 800] }
export const LIMIT = 3
export const FONTS = ['Georgia', 'Arial', 'Impact', 'Verdana', 'Trebuchet MS', 'Palatino Linotype', 'Times New Roman', 'Courier New']
export const COLORS = ['#ffffff', '#000000', '#ce1126', '#002868', '#0055a4', '#009a44', '#fcd116', '#ff7f00', '#6cace4', '#7a1f3d', '#8d8d8d']
export const NAME = { rect: 'Rectangle', ellipse: 'Circle', tri: 'Triangle', star: 'Star', cross: 'Cross', moon: 'Crescent', img: 'Image' }
export const ICON = { rect: '▭', ellipse: '●', tri: '▲', star: '★', cross: '✚', moon: '☾', text: 'T', img: '▣' }
export const dim = () => RATIOS[S.cur.ratio] || RATIOS['3:2']
