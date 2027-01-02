import {beforeLines} from '../../shared/settle/shantyFolk.js'
import {roadsideReplies} from '../../shared/settle/roadTalk.js'
import {passingLine} from '../../shared/settle/kit.js'
// Whoever keeps a shop, sells an animal, is met on the road or lives in one of
// the small places. The cast lends each a voice by age and sex, and nobody
// shares one with their next-door neighbour if it can be helped.
import {shopTowns} from '../../shared/shops.js'
import {clerk} from '../../shared/shopTalk.js'
import {voices as yards} from '../../shared/yardTalk.js'
import {travellers} from '../../shared/wayfarers.js'
import {places} from '../../shared/settle/index.js'
import {isFrenchName,isPriest} from '../../shared/quebec.js'

const pool={
 child:['young-1','young-3','young-2'],
 qcM:['qc-felix','qc-pierre','qc-don','qc-darren','qc-louis','qc-old'],
 qcF:['qc-maude','qc-myriam','qc-kasandra','qc-julie'],
 m0:['Jon Brack','Lew Hart','folk-3','topman','folk-1','Per','Tom Little','Skeesh'],
 m1:['Rissek','Bram Tilt','Sim Senn','Dura Mudlark','Ames Drake','Lorn Rust','Hart Oxley','Will Tern','Bryn','clerk','watch-fort','watch-north','watch-quay','watch-pine','folk-2','captain-1','bosun','Albi Lamb','Odo Penn','Lord Alder','Giles Fir'],
 m2:['Moss Pellar','Rufus Clay','Hollis Row','Uruul','Pike Summer','Old Kitto','Ansel','Lord Thorn','captain-3'],
 f0:['Kit Gannet','Lark Hobnail','Ulgan Nineteeth','Ren Ash','Lissk','folk-4','Rue Moss','Iris Quill','Sola Vir','Ussha','gunner','Hroom'],
 f1:['Nell Hake','Sorrel Dellane','Silke Redhand','Jan Sedge','Nan Plumb','Els Catlow','Vanna Tin','Adel March','Mogra','Glaum','Clemency Vale','Myrtle Sael','Edra Flint','Maud Lye','baker','cook','folk-5','folk-6','watch-gate','watch-abbey','captain-2'],
 f2:['Tansy Wenlow','Mother Sesska','Tessik','Mother Linnet','Joy Bell','Lady Vey','glassblower']
}
const hash=s=>[...s].reduce((n,c)=>(n*31+c.codePointAt(0))%1000003,7)
const max0=n=>n<0?0:n

// Ordered preference across the 10 tested Québécois voices by sex, age, role and temper.
function qcOrder(o){
 const man=/^m/i.test(o.sex||'m'),age=o.age??40,t=(o.temper||'').toLowerCase()
 if(man){
  if(isPriest(o)||age>=68||/gentle|mild|reflective|calm|patient|polite/.test(t)&&age>=58)
   return ['qc-old','qc-pierre','qc-darren','qc-felix','qc-don','qc-louis']
  if(age<30)return ['qc-louis','qc-felix','qc-pierre','qc-darren','qc-don','qc-old']
  if(/cranky|grumpy|crusty|sardonic|cantankerous|fussy|smug|shrewd|exasperated/.test(t))
   return ['qc-don','qc-pierre','qc-darren','qc-felix','qc-old','qc-louis']
  if(/dry|wry|laconic|exact|methodical|quiet|blunt|wary|evasive/.test(t))
   return ['qc-pierre','qc-don','qc-darren','qc-felix','qc-old','qc-louis']
  if(age>=47)return ['qc-darren','qc-felix','qc-don','qc-pierre','qc-old','qc-louis']
  return ['qc-felix','qc-darren','qc-pierre','qc-louis','qc-don','qc-old']
 }
 if(age>=64)return ['qc-julie','qc-maude','qc-kasandra','qc-myriam']
 if(age<=30)return ['qc-myriam','qc-maude','qc-kasandra','qc-julie']
 if(/sharp|fierce|tart|feisty|sly|blunt|bold|spirited/.test(t))
  return ['qc-kasandra','qc-maude','qc-julie','qc-myriam']
 if(/warm|gentle|calm|hospitable|practical/.test(t)&&age>=45)
  return ['qc-julie','qc-maude','qc-kasandra','qc-myriam']
 return ['qc-maude','qc-kasandra','qc-julie','qc-myriam']
}

// Delivery note for Québécois speakers. It is paid by the letter, so a mood only where it changes the joke.
function qcDirect(o){
 if(!o||(o.age??30)<13||!isFrenchName(o.name))return ''
 const t=(o.temper||'').toLowerCase(),mood=isPriest(o)?'gentle, ':/cantankerous|cranky|grumpy|crusty/.test(t)?'grumpy, ':/booming|fiery/.test(t)?'booming, ':''
 return `[${mood}thick Québécois accent] `
}

function voiceFor(o,taken=new Set(),near=''){
 const {name,sex,age}=o,man=/^m/i.test(sex)
 if(age<13){
  const list=pool.child,at=hash(name+near)%list.length,free=list.findIndex((_,i)=>!taken.has(list[(at+i)%list.length]))
  const voice=list[(at+max0(free))%list.length];taken.add(voice);return voice
 }
 if(isFrenchName(name)){
  const order=qcOrder(o),pick=order.find(v=>!taken.has(v))||order[hash(name+near)%order.length]
  taken.add(pick);return pick
 }
 const list=pool[(man?'m':'f')+(age<33?0:age<56?1:2)]
 const at=hash(name+near)%list.length,free=list.findIndex((_,i)=>!taken.has(list[(at+i)%list.length]))
 const voice=list[(at+max0(free))%list.length];taken.add(voice);return voice
}

export function neighbours(add,lend){
 const known=new Map(),heardBy=new Map()
 const assign=(o,taken,near='')=>{
  let v=known.get(o.name)
  if(v){taken?.add(v);return v}
  v=voiceFor(o,taken,near)
  known.set(o.name,v)
  return v
 }
 for(const [k,o] of yards){
  if(/^hangar\.(west|tarn|crown)$/.test(k))continue
  const who=lend(o.name,assign(o)),how=qcDirect(o)
  for(const [when,text] of Object.entries(o.archived||o.lines))if(text)add('yard.'+k.replace('.','-')+'.'+when,text,who,who,'',how)
 }
 for(const o of travellers.values()){
  const who=lend(o.name,assign(o)),how=qcDirect(o)
  add('road.'+o.role+'.hello',o.hello,who,who,'',how)
  if(o.blocked)add('road.'+o.role+'.blocked',o.blocked,who,who,'',how)
 }
 // In the villages, hamlets and camps: how they greet somebody new, what they
 // call out in passing, and what they say to a face they know. A seasonal
 // visitor keeps the same voice and the same take at both ends of a journey.
 for(const p of places){
  const taken=new Set()
  // Reserve voices of seasonal recurring visitors first so nobody shares their voice in this place.
  for(const o of p.people||[])if(known.has(o.name))taken.add(known.get(o.name))
  for(const o of p.people||[]){
   if(o.voiceAfter)continue // held back from recording until after the marked date
   const who=lend(o.name,assign(o,taken,p.id)),how=qcDirect(o)
   for(const [key,text] of spokenHere(p,o,heardBy)){
    add('settle.'+p.id+'.'+o.id+'.'+key,text,who,who,'',how)
   }
  }
 }
 // What anybody of one temper would say is said once by each of two actors.
 shopTowns.forEach((id,town)=>{
  const taken=new Set()
  for(let i=0;i<5;i++){
   let o;try{o=clerk(id,i,town)}catch{continue}
   const how=qcDirect(o)
   let voice
   if(how){
    voice=assign(o,taken,id)
   }else{
    const man=o.sex==='m',band=o.age<33?0:o.age<56?1:2,list=pool[(man?'m':'f')+band],moods=['dry','kind','brisk','wary','cheerful','particular','quiet']
    voice=list[(moods.indexOf(o.temper)*2+town%2)%list.length];taken.add(voice)
   }
   const who=lend(o.name,voice)
   o.lines.forEach((text,n)=>add('shop.'+id+'-'+i+'.'+n,text,who,who,n?'shop/'+o.temper+'-'+voice.replace(/[^\w-]+/g,'_')+'/'+n:'',how))
  }
 })
}

// The recorder and the player read the same branches. Only these newly
// voiced pages go on the producer's list. Leave every old take accounted for.
function detailLines(p,o,local){
 const lines=Object.entries(local).map(([key,page])=>[key,page.line])
 const L=o.lines
 if(L.known?.[0])lines.push(['known',L.known[0]])
 for(const [i,text] of (L.about||[]).entries())lines.push(['about'+i,text])
 for(const j of p.jobs||[])if(j.giver===o.id)lines.push(['offer-'+j.id.split('.').at(-1),j.offer])
 return lines
}
function* spokenHere(p,o,heardBy){
 const L=o.lines||{},local=roadsideReplies(p,o)
 const heard=heardBy.get(o.name)||new Set()
 heardBy.set(o.name,heard)
 const greetings=[['hello',L.hello?.[0]],['again',L.again?.[0]],['pass',passingLine(o)]]
 if(p.id==='shanty-bay'){
  if(o.taken)greetings.push(['about0',L.about[0]])
  for(const [key,[text]] of Object.entries(beforeLines[o.id]||{}))greetings.push(['before-'+key,text])
 }
 if(p.id==='still-pool')for(const key of ['about','trouble'])greetings.push([key,L[key]?.[0]])
 if(p.id==='corkwater'){
  for(const [key,,lines] of L.questions||[])lines.forEach((text,i)=>greetings.push([key+i,text]))
  for(const key of ['evening','rain','about'])if(L[key])greetings.push([key,L[key][0]])
 }
 for(const [key,text] of greetings.concat(local?detailLines(p,o,local):[])){
  if(!text||heard.has(text))continue
  heard.add(text)
  yield [key,text]
 }
}
export function pendingReplies(){
 const pending={},heardBy=new Map()
 for(const p of places)for(const o of p.people||[]){
  if(o.voiceAfter)continue
  const keys=[]
  for(const [key] of spokenHere(p,o,heardBy))if(!['hello','again','pass'].includes(key))keys.push(key)
  if(keys.length)pending['near.settle.'+p.id+'.'+o.id]=keys.join(' ')
 }
 return pending
}
