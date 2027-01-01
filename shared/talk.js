import {crowns} from './purse.js'
import {tradeRate,speaker} from './regard.js'
import {purse} from './stores.js'
// People at the landmarks. A conversation is a handful of pages with choices.
// Everything a choice changes is written on the choice, so the server can
// check it and the page can show it without either knowing the story.
export const loreKeys=['places','sights','keeps','heard','tales','maps','beasts','cards','deck','beat','odd','skies','echoes','marbles','noses','hauled','returned','ways','oddDays']
export const lore=p=>Object.fromEntries(loreKeys.map(k=>[k,p[k]]))
const all=v=>v===undefined?[]:Array.isArray(v)?v:[v]
export function allowed(o,p,w,site,night){
 const book=w.province?.sites||{open:{},found:{}},has=k=>k.includes('.')?!!(book.open[k]||book.found[k]):!!(book.open[site.id+'.'+k]||book.found[site.id+'.'+k])
 const n=o.need
 if(o.when&&!o.when(p,w))return false
 if(!n)return true
 return all(n.flag).every(k=>p.tales?.includes(k))&&!all(n.not).some(k=>p.tales?.includes(k)||has(k)&&k.includes('.'))&&
  all(n.keep).every(k=>p.keeps?.includes(k))&&!all(n.lacks).some(k=>p.keeps?.includes(k))&&
  all(n.open).every(has)&&!all(n.shut).some(has)&&
  (n.places===undefined||(p.places?.length||0)>=n.places)&&(n.sights===undefined||(p.sights?.length||0)>=n.sights)&&
  (n.night===undefined||n.night===night)
}
export const affords=(o,p)=>Object.entries(o.cost||{}).every(([k,n])=>(purse(p,k)||0)>=n)
export const spent=(site,mark,node,i)=>site.id+'/'+mark.id+'/'+node+'/'+i
// The page a person opens with: the first whose conditions hold, or else the
// one they keep for strangers.
export function opening(talk,p,w,site,night){
 for(const [id,n] of Object.entries(talk.nodes))if(n.opens&&allowed(n,p,w,site,night))return id
 return talk.nodes.first?'first':Object.keys(talk.nodes)[0]
}
// Quote both sides of a hamlet deal from the same terms on client and server.
export function deal(site,mark,c,p){
 if(!mark.personId||!site.settle||!c?.give||!c.cost)return c
 const rate=tradeRate(p,speaker(site,mark))
 const price=(n,by)=>Math.max(1,Math.round(n*(1+by)))
 if(c.cost.gold)return {...c,cost:{...c.cost,gold:price(c.cost.gold,-rate)}}
 if(c.give.gold)return {...c,give:{...c.give,gold:price(c.give.gold,rate)}}
 return c
}
export function choices(site,mark,node,p,w,night){
 return (mark.talk.nodes[node]?.choices||[]).map((raw,i)=>{
  const c=deal(site,mark,raw,p)
  return {...c,i,...c.give?.gold&&mark.personId&&{extra:'Receive '+crowns(c.give.gold)}}
 }).filter(c=>allowed(c,p,w,site,night)&&!(c.once&&p.tales?.includes(spent(site,mark,node,c.i))))
}
// Choices still open from the opening page after an answer with no replies of its own.
export function followUp(site,mark,hub,at,gone,p,w,night){
 return choices(site,mark,hub,p,w,night).filter(c=>(c.to||c.act)&&c.to!==at&&!c.leave&&!gone.has(c.i))
}
// Night by the same clock the sky is drawn with. 40 minutes make a day.
export const isNight=time=>{const t=((time%2400)+2400)%2400;return t>1440&&t<2280}
