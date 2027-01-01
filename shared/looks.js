import {isPeople,peoples} from './peoples.js'
import book from './folkBook.js'
// Who a player is to look at: a body of their own making, a face, and whatever
// they have put on out of the wardrobe of the lake.
export const wardrobe=book.wear,faces=book.heads
const face=new Map(faces.map(f=>[f.id,f])),hue=v=>Number.isInteger(v)&&v>=0&&v<=0xffffff?v:null
export const vats=['top','bottom','second','hair','fixed']
// What a body can be more or less of, from -1 to 1. bust is only asked of women.
export const build=['tall','weight','muscle','age','shoulders','belly','hips','neck','bust','jaw','chin','cheeks','bones','brow','nose','noseWidth','noseLength','hump','lips','mouth','ears']
export const hats=['felt','straw','tricorne','topper','tuque','bonnet','peaked','souwester','fur','kettle']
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
export const slotOf=n=>({feet:'feet',legs:'legs',top:'top',gown:'whole',suit:'whole',over:'over',coat:'over'})[kindOf(n)]
// The little pictures of clothes: one for each vat that something is dyed in.
export const dyeCells=()=>Object.entries(wardrobe).flatMap(([n,w])=>[w.slot,...w.also||[]].filter((k,i,l)=>['top','bottom','second','fixed'].includes(k)&&l.indexOf(k)===i).map(k=>[n,k]))
// One pair of boots, one pair of breeches, one shirt, and one thing over it; a
// suit or a gown is all of the middle at once. Nobody goes out with less.
export const outerwear={elf:'leaves',dwarf:'girdle',orc:'pelt'}
export function decent(list,sex,people){
 const on={},mine=n=>Object.hasOwn(wardrobe,n)&&!wardrobe[n].arms&&wardrobe[n].sex.includes(sex==='w'?'w':'m')
 for(const n of Array.isArray(list)?list.slice(0,8):[])if(typeof n==='string'&&mine(n))on[slotOf(n)]??=n
 // A gown with bare shoulders goes over a blouse; everything else that is whole wants nothing under it.
 if(on.whole){delete on.legs;if(on.whole==='gown')on.top=['blouse','peasant'].includes(on.top)?on.top:'peasant';else delete on.top;if(kindOf(on.whole)==='suit'||on.whole==='frockdress')delete on.over}
 else{on.top??=sex==='w'?'blouse':'shirt';on.legs??=sex==='w'?'skirt':'trousers'}
 on.feet??=sex==='w'?'clogs':'boots'
 const wear=['top','legs','whole','over','feet'].map(k=>on[k]).filter(Boolean)
 const outer=outerwear[people]
 if(outer&&Array.isArray(list)&&list.slice(0,8).includes(outer))wear.push(outer)
 return wear
}
export function tidyLook(a){
 if(!a||!face.has(a.face)||!['m','w'].includes(a.sex)||face.get(a.face).sex!==a.sex)return null
 const people=a.people===undefined?'human':a.people
 if(typeof people!=='string'||!isPeople(people)||peoples[people].wild||(face.get(a.face).people||'human')!==people)return null
 const o={sex:a.sex,face:a.face,body:{},wear:decent(a.wear,a.sex,people)}
 if(a.people!==undefined)o.people=people
 for(const k of build){const v=Number(a.body?.[k]);if(Number.isFinite(v)&&v&&!(k==='bust'&&a.sex==='m'))o.body[k]=Math.round(Math.max(k==='age'?0:-1,Math.min(1,v))*100)/100}
 for(const k of vats){const v=hue(a[k]);if(v!==null)o[k]=v}
 const t=Number(a.tan);if(Number.isFinite(t)&&t)o.tan=Math.round(Math.max(-1,Math.min(1,t))*100)/100
 if(validHair(a.sex,a.hairStyle)&&a.hairStyle!==a.face)o.hairStyle=a.hairStyle
 if(a.sex==='m'&&validBeard(a.beard))o.beard=a.beard
 if(validGlasses(a.glasses))o.glasses=a.glasses
 if(hats.includes(a.hat?.name)&&canWearHat(a.face,o.hairStyle)){o.hat={name:a.hat.name};const v=hue(a.hat.tint);if(v!==null)o.hat.tint=v}
 return o
}
// Whoever has not looked in a mirror yet still looks like somebody, and not like
// their friend.
const starts=[
 {sex:'m',face:'m23',body:{muscle:.2},wear:['shirt','breeches','riding'],top:0xb9ab8c,bottom:0x4a3a2c},
 {sex:'w',face:'w04',body:{muscle:.1},wear:['blouse','trousers','boots'],top:0xc4b596,bottom:0x34435c},
 {sex:'m',face:'m16',body:{},wear:['gansey','workpants','boots'],top:0x2f4358,bottom:0x4e3d2c},
 {sex:'w',face:'w11',body:{},wear:['blouse','skirt','bodice','clogs'],top:0xc9bea2,bottom:0x6a2f33,second:0x3a4a35},
 {sex:'m',face:'m15',body:{weight:.2},wear:['smock','trousers','boots'],top:0xa8956f,bottom:0x3b4038},
 {sex:'w',face:'w08',body:{},wear:['stripes','trousers','boots'],top:0x54718a,bottom:0x3c3a39}
]
export function lookOf(p,first=true){
 if(p.look?.face)return p.look
 return starts[first?0:1+Math.abs(p.id*5+1)%(starts.length-1)]
}
export const lookKey=l=>JSON.stringify(l)
