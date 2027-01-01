import {isPeople,peoples} from './peoples.js'
import book from './folkBook.js'
// Who a player is to look at: a body of their own making, a face, and whatever
// they have put on out of the wardrobe of the lake.
export const wardrobe=book.wear,faces=book.heads
const face=new Map(faces.map(f=>[f.id,f])),hue=v=>Number.isInteger(v)&&v>=0&&v<=0xffffff?v:null
export const vats=['top','bottom','second','hair','fixed']
// What a body can be more or less of, from -1 to 1. bust is only asked of women.
export const build=['tall','weight','muscle','age','shoulders','belly','hips','neck','bust','jaw','chin','cheeks','bones','brow','nose','noseWidth','noseLength','hump','lips','mouth','ears']
export const hatNames={felt:'Felt cap',straw:'Woven field hat',coif:'Linen coif',fur:'Fur hat',kettle:'Kettle helm',nasal:'Nasal helm'}
export const hats=Object.keys(hatNames)
// Only the save reader knows the old cuts. One suit may supply more
// than one slot, and a coat must leave room for the shirt underneath.
const oldHat={tricorne:'felt',topper:'felt',tuque:'felt',bonnet:'coif',peaked:'felt',souwester:'straw'}
const oldWear={gansey:'tunic',cable:'gambeson',stripes:'shirt',jacket:'cloak',frock:'cloak',suit:'robe',overalls:'shirt apron trousers',waistcoat:'tunic hood breeches',blouse:'shirt',peasant:'shirt',bodice:'apron',dress:'gown',frockdress:'gown',wintercoat:'cloak',workpants:'trousers',anklets:'boots',shoes:'boots',clogs:'boots'}
// Curated hairstyles drawn from real heads in public/folk/heads; every one fits under a hat.
export const hairStyles={
 m:[['bald','Shaved'],['m04','Close crop'],['m01','Side-swept'],['m07','Tousled'],['m08','Swept back'],['m11','Curly'],['m13','Tied back']],
 w:[['w13','Pixie'],['w07','Bob'],['w14','Layered'],['w16','Topknot'],['w08','Low bun'],['w04','Ponytail'],['w09','Long straight'],['w15','Long wavy']]
}
export const beards=[['stubble','Stubble'],['moustache','Moustache'],['goatee','Goatee'],['short','Short beard'],['full','Full beard']]
export const spectacles=[['round','Round brass'],['iron','Round iron'],['oval','Oval tortoise'],['half','Half-moon']]
const validHair=(sex,id)=>typeof id==='string'&&hairStyles[sex]?.some(([k])=>k===id)
const validBeard=id=>typeof id==='string'&&beards.some(([k])=>k===id)
const validGlasses=id=>typeof id==='string'&&spectacles.some(([k])=>k===id)
export const canWearHat=(id,style)=>!!style||!!face.get(id)?.hat
export const hasHair=(id,style,beard)=>!!beard||(style?style!=='bald':face.get(id)?.hair!=='bald')
export const kindOf=n=>wardrobe[n]?.kind
export const slotOf=n=>({feet:'feet',legs:'legs',top:'top',gown:'whole',over:'over',wrap:'over'})[kindOf(n)]
// The little pictures of clothes: one for each vat that something is dyed in.
export const dyeCells=()=>Object.entries(wardrobe).flatMap(([n,w])=>[w.slot,...w.also||[]].filter((k,i,l)=>['top','bottom','second','fixed'].includes(k)&&l.indexOf(k)===i).map(k=>[n,k]))
export const outerwear={elf:'leaves',dwarf:'girdle',orc:'pelt'}
export function decent(list,sex,people){
 const on={},mine=n=>Object.hasOwn(wardrobe,n)&&!wardrobe[n].arms&&wardrobe[n].sex.includes(sex==='w'?'w':'m')
 for(const n of Array.isArray(list)?list.slice(0,8):[])if(typeof n==='string'&&mine(n))on[slotOf(n)]??=n
 if(on.whole){delete on.legs;delete on.top}
 else{on.top??='shirt';on.legs??=sex==='w'?'skirt':'trousers'}
 on.feet??='boots'
 const wear=['top','legs','whole','over','feet'].map(k=>on[k]).filter(Boolean)
 const outer=outerwear[people]
 if(outer&&kindOf(on.over)!=='wrap'&&Array.isArray(list)&&list.slice(0,8).includes(outer))wear.push(outer)
 return wear
}
export function tidyLook(a){
 if(!a||!face.has(a.face)||!['m','w'].includes(a.sex)||face.get(a.face).sex!==a.sex)return null
 const people=a.people===undefined?'human':a.people
 if(typeof people!=='string'||!isPeople(people)||peoples[people].wild||(face.get(a.face).people||'human')!==people)return null
 const name=a.hat?.name,hat=typeof name==='string'&&Object.hasOwn(oldHat,name)?oldHat[name]:name
 const wear=Array.isArray(a.wear)?a.wear.slice(0,8).flatMap(n=>typeof n==='string'&&Object.hasOwn(oldWear,n)?oldWear[n].split(' '):[n]):[]
 const o={sex:a.sex,face:a.face,body:{},wear:decent(wear,a.sex,people)}
 if(a.people!==undefined)o.people=people
 for(const k of build){const v=Number(a.body?.[k]);if(Number.isFinite(v)&&v&&!(k==='bust'&&a.sex==='m'))o.body[k]=Math.round(Math.max(k==='age'?0:-1,Math.min(1,v))*100)/100}
 for(const k of vats){const v=hue(a[k]);if(v!==null)o[k]=v}
 const t=Number(a.tan);if(Number.isFinite(t)&&t)o.tan=Math.round(Math.max(-1,Math.min(1,t))*100)/100
 if(validHair(a.sex,a.hairStyle)&&a.hairStyle!==a.face)o.hairStyle=a.hairStyle
 if(people!=='elf'&&a.sex==='m'&&validBeard(a.beard))o.beard=a.beard
 if(validGlasses(a.glasses))o.glasses=a.glasses
 if(hats.includes(hat)&&canWearHat(a.face,o.hairStyle)){o.hat={name:hat};const v=hue(a.hat.tint);if(v!==null)o.hat.tint=v}
 return o
}
// Whoever has not looked in a mirror yet still looks like somebody, and not like
// their friend.
const starts=[
 {sex:'m',face:'m23',body:{muscle:.2},wear:['shirt','breeches','riding'],top:0xb9ab8c,bottom:0x4a3a2c},
 {sex:'w',face:'w04',body:{muscle:.1},wear:['shirt','trousers','boots'],top:0xc4b596,bottom:0x34435c},
 {sex:'m',face:'m16',body:{},wear:['gambeson','trousers','boots'],top:0x2f4358,bottom:0x4e3d2c},
 {sex:'w',face:'w11',body:{},wear:['shirt','skirt','apron','boots'],top:0xc9bea2,bottom:0x6a2f33,second:0x3a4a35},
 {sex:'m',face:'m15',body:{weight:.2},wear:['smock','trousers','boots'],top:0xa8956f,bottom:0x3b4038},
 {sex:'w',face:'w08',body:{},wear:['tunic','trousers','boots'],top:0x54718a,bottom:0x3c3a39}
]
export function lookOf(p,first=true){
 if(p.look?.face)return p.look
 return starts[first?0:1+Math.abs(p.id*5+1)%(starts.length-1)]
}
export const lookKey=l=>JSON.stringify(l)
