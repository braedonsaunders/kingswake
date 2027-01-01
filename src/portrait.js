import {faces} from '../shared/looks.js'
import {asset} from './asset.js'

const cell=(sheet,i,n)=>`background-image:url(${asset(`/folk/${sheet}.webp`)});background-position:${i%n[0]/(n[0]-1)*100}% ${Math.floor(i/n[0])/(n[1]-1)*100}%;background-size:${n[0]*100}% ${n[1]*100}%`
const sheets={faces:[11,10],wildFaces:[7,3]}
const wildFaces=faces.filter(f=>f.marks.wild)
export function portrait(id){
 const i=wildFaces.findIndex(f=>f.id===id)
 return i<0?cell('faces',faces.findIndex(f=>f.id===id),sheets.faces):cell('wildFaces',i,sheets.wildFaces)
}
