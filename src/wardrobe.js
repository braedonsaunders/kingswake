export {household} from '../shared/peoples.js'
import {peoples} from '../shared/peoples.js'
import {kinds,garments,styleOf,facesFor,headNo,heads} from './kinds.js'
// What everybody has in the chest at the foot of the bed, and the vats it was
// dyed in. A person has a shirt or a gown, something on their legs, perhaps
// something over it, and a head of hair; each of them takes a dye of its own.
const wool={linen:0xd6cab0,cream:0xc4b18c,oat:0xa8916c,stone:0x8b8880,slate:0x55595e,coal:0x37383c,walnut:0x57412e,tan:0x86673f,rust:0x8c4627,madder:0x8b2f28,wine:0x5b2331,ochre:0x906f48,moss:0x5f6a37,pine:0x33472f,teal:0x2e5858,indigo:0x2b3e61,sky:0x6c8aa0,plum:0x573f5d,rose:0xa3666a,straw:0xd5a340}
// Plant dyes on homespun: never quite as loud as the name of the colour.
const mute=h=>{const c=[h>>16,h>>8&255,h&255],g=c[0]*.3+c[1]*.59+c[2]*.11;return c.reduce((n,v)=>n*256+Math.round((g+(v-g)*.79)*.91),0)}
const of=s=>s.split(' ').map(n=>mute(wool[n]))
const tops=of('linen cream oat madder rust moss oat walnut indigo stone linen pine straw madder indigo'),shirts=of('linen cream oat linen stone linen sky'),legs=of('walnut coal indigo pine tan slate plum wine moss walnut teal oat'),extra=of('madder ochre indigo pine walnut tan teal wine sky moss coal rust plum'),aprons=of('linen cream oat linen stone sky tan'),coats=of('wine indigo pine walnut coal teal plum rust moss slate madder ochre')
const hair=[0x15110e,0x251a12,0x3a281a,0x4c3320,0x552f19,0x64361c,0x7c5830,0xb18c56,0x5d5955,0x8f8c87,0xb9b5ad]
export const parts=['top','bottom','second','hair']
// What there is to choose from, for somebody who would rather choose.
export const chest={wool:Object.values(wool).map(mute),hair}
const has=(list,...of)=>list.some(n=>of.includes(garments[n]?.kind))
const local={
 vesk:{wear:['hide breeches boots reed','smock breeches boots carapace','hide breeches boots shell'],top:[0x675239,0x665732,0x453423,0x655d45],second:[0x85653b,0x917049,0x645a34,0x7c6537]},
 gral:{wear:['hide trousers riding seine','tunic trousers riding seine','mail trousers riding scutes'],top:[0x4b4341,0x4e4737,0x474743,0x444740],second:[0x836943,0x594232,0x534535,0x675340]},
 krell:{wear:['hide breeches folded','tunic breeches folded','hide trousers folded'],top:[0x473429,0x664632,0x574638,0x3c2f2b],second:[0x704832,0x4d3527,0x584437]},
 elf:{wear:['tunic breeches riding leaves','tunic breeches riding','robe boots'],top:[0x435943,0x395652,0x687449,0x535d36,0x486645,0x475d57,0x968860],second:[0x69472e,0x514531,0x3e5744,0x35434f,0x766744]},
 dwarf:{wear:['shirt apron breeches furboots girdle','tunic breeches riding girdle','mail apron trousers boots girdle'],top:[0x48596a,0x5d4035,0x85623b,0x69564a,0x67674a,0x9d8059,0x683730],second:[0x583728,0x704627,0x49362a,0x615945,0x73412d]},
 orc:{wear:['smock breeches furboots pelt','tunic breeches furboots','hide trousers boots'],top:[0x73362c,0x463932,0x392e2c,0x7b674e,0x515c46,0x5a4938,0x866438],second:[0x4b392f,0x614d40,0x403633,0x756556,0x484638]}
}
const robed=new Set(['elder','abbess','priest','crone','clerk','lord','merchant','goodwife'])
const quilted=new Set(['smith','cook','guard','raider','deckhand','docker','clerk','maid','captain','brute'])
const homespun=[0x44372e,0x3e4040,0x584536,0x343b32,0x534241]
// Dress a street after its doors have been assigned. No extra draws from
// the street plan's random stream, or the server sends them to other doors.
export function localDress(kind,look,people){
 const set=local[people]
 if(!set)return look
 const draw=i=>(look.shape[i]+.85)/1.71,pick=(l,i)=>l[Math.floor(draw(i)*l.length)],pool=facesFor(kind,people)
 const shop=kind==='smith'||kind==='cook',guard=kind==='guard'||kind==='raider',elder=kinds[kind].ages[0]===3
 // Most trades share two cuts. The dyes still vary within each crowd
 // draw, and working hands and those on guard keep both arms free.
 let style
 if(people==='gral')style=guard?2:shop?0:draw(1)<.68?1:2
 else if(people==='vesk')style=guard?2:draw(1)<.21?0:draw(1)<.76?1:2
 else if(people==='dwarf')style=shop?0:guard?2:Math.floor(draw(1)*3)
 else if(!shop&&!elder&&!guard&&draw(1)<.22)style=0
 else style=(people==='elf'?robed:quilted).has(kind)?2:1
 return {...look,people,face:pool[Math.floor((look.shape[0]+1)*.5*pool.length)],wear:set.wear[style].split(' '),top:pick(set.top,3),bottom:pick(homespun,4),second:pick(set.second,5)}
}
export function outfit(kind,rnd,people='human'){
 if(!kinds[kind])kind='sailor'
 const k=kinds[kind],pick=list=>list[Math.floor(rnd()*list.length)],style=Math.floor(rnd()*k.styles.length)
 const list=styleOf(kind,{style}),over=has(list,'over')
 const top=pick(k.dyes?.top||(list.includes('robe')?coats:over?shirts:tops)),bottom=pick(k.dyes?.bottom||(has(list,'gown')||list.includes('skirt')?coats:legs)),second=pick(k.dyes?.second||(list.includes('apron')?aprons:has(list,'wrap')?coats:extra)),n=rnd(),pool=facesFor(kind)
 // A face as well, out of the same draw, and the small things that make it somebody's.
 let s=Math.floor(n*2147483646)+1;const next=()=>{s=s*48271%2147483647;return s/2147483647},face=pool[Math.floor(next()*pool.length)]
 return localDress(kind,{style,top,bottom,second,face,shape:Array.from({length:8},()=>Math.round((next()*2-1)*85)/100)},people)
}
// Sun-faded cloth, river clay and the green of a rush stem. These
// are the street clothes only. Keep the colours of each watch.
const workday={
 gral:of('slate teal oat indigo stone rust walnut'),
 vesk:of('tan pine oat moss walnut rust ochre'),
 krell:of('walnut slate rust cream tan wine')
}
// Companions and neighbours are dealt together. Exhaust the faces that
// fit the person's trade before a face repeats. Stay inside local dyes
// and cuts, without taking a single extra draw from the street planner.
export function streetDress(list){
 const recent=new Map(),dyed=new Map()
 for(const q of list){
  const l=q.look,k=kinds[q.as]
  if(!k||k.sex==='c'||k.hat||q.work||q.kind==='lamps')continue
  const key=(l.people||'human')+k.sex,group=recent.get(key)||[]
  const faces=facesFor(q.as,l.people),last=group.at(-1)
  const age=f=>heads[headNo(f)]?.age
  const cost=f=>{
   const seen=group.findLastIndex(o=>o.face===f)
   return (seen+1)*4+(last&&age(f)===age(last.face)?2:0)+(f===l.face?0:1)
  }
  l.face=faces.reduce((a,b)=>cost(a)<=cost(b)?a:b)
  const v=l.shape[5]
  l.girth=v*.46
  if(!q.rise&&!q.delivery&&q.clip!=='sit'&&q.kind!=='edge')q.size*=1+l.shape[6]*.069
  if(!peoples[l.people]?.wild){
   const pool=age(l.face)===3?hair.slice(-3):hair.slice(0,age(l.face)===2?10:8)
   l.hair=pool[Math.floor((l.shape[7]+.85)/1.71*pool.length)]
   l.streetHat=true
  }
  const dyes=local[l.people]
  const vat=workday[l.people]
  if(vat){
   const worn=dyed.get(l.people)||[]
   let i=Math.floor((l.shape[3]+.85)/1.71*vat.length)
   while(worn.includes(vat[i]))i=(i+1)%vat.length
   l.top=vat[i]
   dyed.set(l.people,[l.top,...worn.slice(0,2)])
  }else if(dyes&&last?.top===l.top)l.top=dyes.top[(dyes.top.indexOf(l.top)+1)%dyes.top.length]
  group.push(l)
  if(group.length>6)group.shift()
  recent.set(key,group)
 }
}
// Only the outer layer changes with the weather. Keep the family colours,
// wings and local wraps. The two cuts also serve the distant crowd.
export function winterLook(kind,l){
 const clothes=l.wear||styleOf(kind,l)
 const wrap=clothes.find(n=>garments[n]?.kind==='wrap'&&n!=='cloak'&&n!=='hood')
 const heavy=(l.shape?.[3]??((l.style||0)%2-.5))<0
 const wear=['trousers',heavy?'furcoat':'gambeson',wrap||(heavy?'hood':'cloak')]
 if(l.people!=='krell')wear.push('furboots')
 return {...l,wear,glove:l.glove??0x4c3424}
}
// What one colour is the colour of: whatever shows most.
export function shows(kind,look){const l=look?.wear||styleOf(kind,look);return has(l,'gown')&&!l.includes('robe')||l.includes('skirt')?'bottom':'top'}
export const asLook=(kind,look)=>typeof look==='number'?{[shows(kind)]:look}:look||{}
const plain=new Map()
// Whoever nobody has said anything about.
export function usual(kind){let o=plain.get(kind);if(!o){let s=77;for(const c of kind)s=s*31+c.charCodeAt(0)>>>0;o=outfit(kind,()=>{s=s*48271%2147483647;return s/2147483647});delete o.face;delete o.shape;plain.set(kind,o)}return o}
export const complete=(kind,look)=>{const l=asLook(kind,look);return l.wear?l:{...usual(kind),...l}}
// Four numbers for a crowd: three vats and the hair, or less than nothing.
export function packed(kind,look){const l=complete(kind,look);return [l.top??-1,l.bottom??-1,l.second??-1,l.hair??-1]}
