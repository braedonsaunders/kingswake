// Whoever keeps a shop, sells an animal, is met on the road or lives in one of
// the small places. The cast lends each a voice by age and sex, and nobody
// shares one with their next-door neighbour if it can be helped.
import {shopTowns} from '../../shared/shops.js'
import {clerk} from '../../shared/shopTalk.js'
import {voices as yards} from '../../shared/yardTalk.js'
import {travellers} from '../../shared/wayfarers.js'
import {places} from '../../shared/settle/index.js'

const pool={
 child:['young-1','young-3','young-2'],
 frenchM:['Zotique','Télesphore Cobb'],frenchF:['Philomène'],
 m0:['Jon Brack','Lew Hart','folk-3','topman','folk-1','Per','Tom Little','Bay Red'],
 m1:['Dar Willet','Bram Tilt','Sim Senn','Arthur Loam','Ames Drake','Colm Rust','Hart Oxley','Will Tern','Bryn','clerk','watch-fort','watch-north','watch-quay','watch-pine','folk-2','captain-1','bosun','Albi Lamb','Odo Penn','Lord Alder','Giles Fir'],
 m2:['Moss Pellar','Rufus Clay','Hollis Row','Orrin Chime','Pike Summer','Old Kitto','Ansel','Lord Thorn','captain-3'],
 f0:['Kit Gannet','Lark Cotton','Pip Cole','Ren Ash','Win Reed','folk-4','Rue Moss','Iris Quill','Sola Vir','Tamsin Gill','gunner','Rain Crow'],
 f1:['Nell Hake','Dory Pell','Silke Haw','Jan Sedge','Nan Plumb','Els Catlow','Vanna Tin','Adel March','Mag Crowle','May Dove','Clemency Vale','Dot Kett','Edra Flint','Maud Lye','baker','cook','folk-5','folk-6','watch-gate','watch-abbey','captain-2'],
 f2:['Hester Wick','Ulla Greyfen','Bess Flint','Mother Linnet','Joy Bell','Lady Vey','glassblower']
}
const hash=s=>[...s].reduce((n,c)=>(n*31+c.codePointAt(0))%1000003,7)
export function voiceFor({name,sex,age},taken=new Set(),near=''){
 const man=/^m/i.test(sex),french=/[éèêëçôîïâ]|Roy|Blais|Duval|Gauthier|Tremblay|Pelletier|Bouchard|Lavoie|Fortin/.test(name)
 const list=age<13?pool.child:french&&hash(name)%3?man?pool.frenchM:pool.frenchF:pool[(man?'m':'f')+(age<33?0:age<56?1:2)]
 const at=hash(name+near)%list.length,free=list.findIndex((_,i)=>!taken.has(list[(at+i)%list.length]))
 const voice=list[(at+max0(free))%list.length];taken.add(voice);return voice
}
const max0=n=>n<0?0:n
export function neighbours(add,lend){
 for(const [k,o] of yards){
  if(/^hangar\.(west|tarn|crown)$/.test(k))continue
  const who=lend(o.name,voiceFor(o))
  for(const [when,text] of Object.entries(o.lines))if(text)add('yard.'+k.replace('.','-')+'.'+when,text,who,who)
 }
 for(const o of travellers.values()){
  const who=lend(o.name,voiceFor(o));add('road.'+o.role+'.hello',o.hello,who,who);if(o.blocked)add('road.'+o.role+'.blocked',o.blocked,who,who)
 }
 // In the villages, hamlets and camps: how they greet somebody new, what they
 // call out in passing, and what they say to a face they know. The rest is read.
 for(const p of places){
  const taken=new Set()
  for(const o of p.people||[]){
   if(o.voiceAfter)continue // held back from recording until after the marked date
   const who=lend(o.name,voiceFor(o,taken,p.id)),L=o.lines||{}
   for(const [key,text] of [['hello',L.hello?.[0]],['pass',L.hello?.[1]],['again',L.again?.[0]]])if(text)add('settle.'+p.id+'.'+o.id+'.'+key,text,who,who)
  }
 }
 // What anybody of one temper would say is said once by each of two actors.
 shopTowns.forEach((id,town)=>{
  const taken=new Set()
  for(let i=0;i<5;i++){
   let o;try{o=clerk(id,i,town)}catch{continue}
   const man=o.sex==='m',band=o.age<33?0:o.age<56?1:2,list=pool[(man?'m':'f')+band],moods=['dry','kind','brisk','wary','cheerful','particular','quiet']
   const voice=list[(moods.indexOf(o.temper)*2+town%2)%list.length],who=lend(o.name,voice);taken.add(voice)
   o.lines.forEach((text,n)=>add('shop.'+id+'-'+i+'.'+n,text,who,who,n?'shop/'+o.temper+'-'+voice.replace(/[^\w-]+/g,'_')+'/'+n:''))
  }
 })
}
