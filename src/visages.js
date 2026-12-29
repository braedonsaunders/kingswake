import {outfit,asLook} from './wardrobe.js'
import {facesFor,heads,figured} from './kinds.js'
import {towns} from '../shared/realm.js'
import {folk} from '../shared/citizens.js'
import {keepers} from '../shared/keepers.js'
import {rivals} from '../shared/rivals.js'
// What the people with names look like. The roll of the lake says of each of
// them what hair they have and what the sun has done to them; the rest is dealt
// out by name, so that nobody of standing has a double in the next harbour.
const hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0}
const known=new Map()
const roll=[{name:'Three brothers',kind:'lord'},
 ...Object.entries(folk).flatMap(([id,as])=>as.split(' ').map((kind,i)=>{const q=towns[id][['court','market','local'][i]],[,hue,tone]=q.look.split(' ');return {name:q.name,kind,hue,tone,id}})),
 ...[...keepers,...rivals].map(q=>({name:q.name,kind:q.as,id:q.id}))]
// Faces go round the whole roll before anybody gets one that is taken.
const faceOf=new Map(),about=new Map()
// A few were cast by hand, because somebody would miss them.
const cast={'Three brothers':'m28','Kit Gannet':'w17','Osric Grey':'m29','Nell Hake':'w12','Jan Sedge':'w14','Lark Cotton':'w03','Harl Tully':'m22','Bram Tilt':'m17','Bertil Winnow':'m18','Ansgar':'m09','Ludo Pym':'m05','Zotique':'m10','Ephraim Cobb':'m26','Télesphore Cobb':'m27'}
// And one is the marshal of the north, who does not go about in what the draw gave her.
const worn={'Lady Vey':{style:0,top:0xcbc3b2,bottom:0x2f2c2e,second:0x5c2226}}
function face(name,kind,hue,tone,h,town){
 const used=n=>[...faceOf.values()].filter(v=>v===n).length,by=new Map(heads.map(b=>[b.id,b]))
 const cost=id=>{const b=by.get(id);return (hue&&b.hair!==hue&&!(b.hair==='bald'&&hue==='silver')?/black|dark/.test(b.hair)&&/black|dark/.test(hue)?.3:2:0)+(tone==null?0:Math.abs(b.tone-tone)*1.1)+used(id)*1.3+(about.get(id)?.has(town)?3:0)+((hash(id)^h)>>>0)/4294967296*.4}
 return [...facesFor(kind)].map(id=>[cost(id),id]).sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1))[0][1]
}
for(const {name,kind,hue,tone,id} of [...roll.filter(q=>cast[q.name]),...roll.filter(q=>!cast[q.name])])if(figured(kind)&&!faceOf.has(name+kind)){
 const own=cast[name]||face(name,kind,hue,tone==null?null:+tone,hash(name),id);faceOf.set(name+kind,own);if(!about.has(own))about.set(own,new Set());about.get(own).add(id)
}
export function visage(name,kind){
 const key=name+kind;if(known.has(key))return known.get(key)
 let h=hash(name+' of the lake')
 const rnd=()=>{h=Math.imul(h^h>>>15,2246822519)+0x9e3779b9|0;return ((h^h>>>13)>>>0)/4294967296},look=outfit(kind,rnd)
 if(faceOf.has(key))look.face=faceOf.get(key)
 // Some are stout and some are thin, and whoever is talked to is one or the other.
 look.girth=Math.round((rnd()*2-1)*45)/100
 Object.assign(look,worn[name]);known.set(key,look);return look
}
// The same for whoever is not in the book: innkeepers, pilots, people at the
// landmarks. The coat stays the colour that the story gives it. Family says
// whose face it is, for brothers who only ever had the one between them.
export const likeness=(name,kind,dye,family)=>{const own=visage(family||name,kind);return dye==null?own:typeof dye==='object'?{...own,...dye}:{...own,...asLook(kind,dye)}}
