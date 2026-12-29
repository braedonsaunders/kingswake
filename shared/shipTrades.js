import {hulls} from './navy.js'
import {learned,tech} from './workshop.js'

export function buildLock(ws,s,d){
 const k=hulls[d.hull]?.need
 if(!k||d.hull===s.hull||s.owned.includes(d.hull)||learned(ws,k))return ''
 return 'Research '+tech[k].name+' in the workshop to commission this ship.'
}
