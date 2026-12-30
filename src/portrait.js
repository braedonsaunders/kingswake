import {faces} from '../shared/looks.js'
import {asset} from './asset.js'

const cell=(sheet,i,n)=>`background-image:url(${asset(`/folk/${sheet}.webp`)});background-position:${i%n[0]/(n[0]-1)*100}% ${Math.floor(i/n[0])/(n[1]-1)*100}%;background-size:${n[0]*100}% ${n[1]*100}%`
export const sheets={faces:[10,6]}
export const portrait=id=>cell('faces',faces.findIndex(f=>f.id===id),sheets.faces)
