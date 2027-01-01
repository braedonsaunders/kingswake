import {peoples} from '../shared/peoples.js'
import {band} from '../shared/standing.js'
import './standing.css'

const crest={
 human:'M7 22V10H10V14H14V10H18V14H22V10H25V22Z',
 elf:'M9 23Q5 11 23 8Q25 22 12 22L20 12Z',
 dwarf:'M6 10H26V16H18V25H14V16H6Z',
 orc:'M6 8Q8 18 15 19V25Q5 21 6 8M26 8Q24 18 17 19V25Q27 21 26 8',
 vesk:'M15 26V9L17 6L19 9V15L17 17V26ZM14 23L7 13L13 16ZM18 24L20 17L26 14Z',
 gral:'M5 12L14 16L16 8L18 16L27 12L20 21L16 25L12 21Z',
 krell:'M4 8L14 12L16 17L18 12L28 8L24 16L20 17L16 25L12 17L8 16Z'
}
const color=n=>'#'+n.toString(16).padStart(6,'0')
export function standingPage(p){
 return '<section class="standing">'+Object.entries(peoples).map(([id,q])=>{
  const n=p.standing?.[id]||0
  return `<div><svg viewBox="0 0 32 34" aria-hidden="true"><path d="M2 3Q16 0 30 3V13Q30 26 16 33Q2 26 2 13Z" fill="${color(q.dye)}" stroke="${color(q.trim)}"/><path d="${crest[id]}" fill="${color(q.trim)}"/></svg><b>${q.many}</b><span>${band(n)}</span><strong>${n>0?'+':''}${n}</strong></div>`
 }).join('')+'</section>'
}
