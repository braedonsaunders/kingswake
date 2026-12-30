import {kinds,garments,styleOf,facesFor} from './kinds.js'
// What everybody has in the chest at the foot of the bed, and the vats it was
// dyed in. A person has a shirt or a gown, something on their legs, perhaps
// something over it, and a head of hair; each of them takes a dye of its own.
const wool={linen:0xd6cab0,cream:0xc4b18c,oat:0xa8916c,stone:0x8b8880,slate:0x55595e,coal:0x37383c,walnut:0x57412e,tan:0x86673f,rust:0x8c4627,madder:0x8b2f28,wine:0x5b2331,ochre:0x906f48,moss:0x5f6a37,pine:0x33472f,teal:0x2e5858,indigo:0x2b3e61,sky:0x6c8aa0,plum:0x573f5d,rose:0xa3666a,straw:0xc2a35a}
// Plant dyes on homespun: never quite as loud as the name of the colour.
const mute=h=>{const c=[h>>16,h>>8&255,h&255],g=c[0]*.3+c[1]*.59+c[2]*.11;return c.reduce((n,v)=>n*256+Math.round((g+(v-g)*.66)*.84),0)}
const of=s=>s.split(' ').map(n=>mute(wool[n]))
const tops=of('linen cream oat slate rust moss oat walnut indigo stone linen pine straw coal slate'),shirts=of('linen cream oat linen stone linen sky'),legs=of('walnut coal indigo pine tan slate plum wine moss walnut teal oat'),extra=of('madder ochre indigo pine walnut tan teal wine sky moss coal rust plum'),aprons=of('linen cream oat linen stone sky tan'),coats=of('wine indigo pine walnut coal teal plum rust moss slate madder ochre')
const hair=[0x15110e,0x251a12,0x3a281a,0x4c3320,0x552f19,0x64361c,0x7c5830,0xb18c56,0x5d5955,0x8f8c87,0xb9b5ad]
export const parts=['top','bottom','second','hair']
// What there is to choose from, for somebody who would rather choose.
export const chest={wool:Object.values(wool).map(mute),hair}
const has=(list,...of)=>list.some(n=>of.includes(garments[n]?.kind))
// A whole outfit, dealt from any source of chance between 0 and 1.
export function outfit(kind,rnd){
 if(!kinds[kind])kind='sailor'
 const k=kinds[kind],pick=list=>list[Math.floor(rnd()*list.length)],draw=Math.floor(rnd()*k.styles.length)
 // Pick working clothes for the street. Explicit outfits and colours
 // from the wardrobe still take precedence.
 const style=k.styles[draw]==='suit shoes'?k.styles.findIndex(s=>s.startsWith('shirt frock')):kind==='sailor'&&draw===0?3:draw,list=styleOf(kind,{style}),over=has(list,'coat','over')
 const top=pick(k.dyes?.top||(has(list,'suit')||list.includes('robe')?coats:over?shirts:tops)),bottom=pick(k.dyes?.bottom||(has(list,'gown')||list.includes('skirt')?coats:legs)),second=pick(k.dyes?.second||(list.includes('apron')?aprons:has(list,'coat')?coats:extra)),n=rnd(),pool=facesFor(kind)
 // A face as well, out of the same draw, and the small things that make it somebody's.
 let s=Math.floor(n*2147483646)+1;const next=()=>{s=s*48271%2147483647;return s/2147483647},face=pool[Math.floor(next()*pool.length)]
 return {style,top,bottom,second,face,shape:Array.from({length:8},()=>Math.round((next()*2-1)*85)/100)}
}
// What one colour is the colour of: whatever shows most.
export function shows(kind,look){const l=look?.wear||styleOf(kind,look);return has(l,'coat')?'second':has(l,'gown')&&!l.includes('robe')||l.includes('skirt')?'bottom':'top'}
export const asLook=(kind,look)=>typeof look==='number'?{[shows(kind)]:look}:look||{}
const plain=new Map()
// Whoever nobody has said anything about.
export function usual(kind){let o=plain.get(kind);if(!o){let s=77;for(const c of kind)s=s*31+c.charCodeAt(0)>>>0;o=outfit(kind,()=>{s=s*48271%2147483647;return s/2147483647});delete o.face;delete o.shape;plain.set(kind,o)}return o}
export const complete=(kind,look)=>{const l=asLook(kind,look);return l.wear?l:{...usual(kind),...l}}
// Four numbers for a crowd: three vats and the hair, or less than nothing.
export function packed(kind,look){const l=complete(kind,look);return [l.top??-1,l.bottom??-1,l.second??-1,l.hair??-1]}
