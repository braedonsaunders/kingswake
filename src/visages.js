import {outfit,asLook} from './wardrobe.js'
import {towns} from '../shared/realm.js'
// What the people with names look like. The roll of the lake says of each of
// them what hair they have and what the sun has done to them; the rest is dealt
// out by name, so that nobody of standing has a double in the next harbour.
const hair={black:0x17120f,dark:0x2b1d13,chestnut:0x4c2a17,copper:0x66301a,silver:0xb3aea4}
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
// Whoever comes first in the book keeps what they have always been seen in.
const known=new Map()
export function visage(name,kind){
 const key=name+kind;if(known.has(key))return known.get(key)
 const p=Object.values(towns).flatMap(t=>[t.court,t.market,t.local]).find(p=>p.name===name);let h=hash(name+' of the lake')
 const rnd=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;return ((h^h>>>13)>>>0)/4294967296},swing=()=>{const v=rnd()*2-1;return Math.sign(v)*(.35+.65*Math.abs(v))}
 const shape=Array.from({length:8},swing).map(v=>Math.round(v*100)/100)
 let look
 if(first[kind]===name)look={shape:shape.map(v=>v*.35)}
 else{
  look=outfit(kind,rnd);const [,colour,tone]=p?.look.split(' ')||[]
  if(!['goodwife','crone','deckhand','cook','merchant'].includes(kind)&&hair[colour])look.hair=kind==='sailor'&&/black|dark/.test(colour)?0x5c5853:hair[colour]
  if(tone!==undefined)look.skin=[0,1,2,3][+tone]??0
  // Never quite nothing: a second harbour means a second coat.
  look.top??=0x3b4a4a;look.shape=shape
 }
 known.set(key,look);return look
}
// The same for whoever is not in the book: innkeepers, pilots, people at the
// landmarks. The coat stays the colour that the story gives it. Family says
// whose face it is, for brothers who only ever had the one between them.
export const likeness=(name,kind,dye,family)=>{const own=visage(family||name,kind);return dye==null?own:typeof dye==='object'?{...own,...dye}:{...own,...asLook(kind,dye)}}
const first={captain:'Kit Gannet',merchant:'Osric Grey',goodwife:'Nell Hake',rover:'Moss Pellar',crone:'Hester Wick',deckhand:'Dory Pell',clerk:'Dar Willet',lord:'Lord Thorn',maid:'Silke Haw',docker:'Jon Brack',cook:'Bram Tilt',abbess:'Els Catlow',sailor:'Tom Little',smith:'Rufus Clay',elder:'Colm Rust'}
