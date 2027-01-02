import {stories} from '../shared/icebound.js'
import {helmRange} from './helmUse.js'
import {carried} from '../shared/goods.js'
import {craftOf,frozen} from '../shared/traffic.js'
import {boatPrices,barge,wareNames,boatVoice,lines} from '../shared/afloat.js'
import {holdVoice} from '../shared/holdTalk.js'
import {siteById} from '../shared/sites.js'
import {goods} from '../shared/rules.js'
import {women} from './throng.js'
import {behind,walled} from '../shared/sightline.js'
import {races} from '../shared/races.js'
// Calling across the water, and what comes back: an insult, two walleye, the
// whereabouts of somewhere, or a deck full of things for sale.
const {hypot,floor,sin,cos}=Math
export function makeHail(g,{send,note,resume}){
 let last=-9,cry=-9
 const me=()=>g.walker||g.helm?.vessel,t=()=>g.traffic
 function near(look){
  const q=me();if(!q||!t()||g.soar?.on)return null
  const town=g.walker&&g.townAt?.();if(town&&town.local(q.x,q.z).z<.5)return null
  let best=null,score=Infinity
  for(const l of t().near){
   if(l.o.tow||l.s.winterCamp||frozen(l.s)||l.x==null||l.damage?.sunk!=null)continue
   if(g.walker){
    const dx=l.x-q.x,dz=l.z-q.z,d=hypot(dx,dz),r=d-craftOf(l.o).L*.3
    if(r>26||r>=score||(dx*sin(q.yaw)-dz*cos(q.yaw))<d*.86||walled(town,q,l)||behind(town,q,l))continue
    score=r;best=l
   }else if(look){
    const r=look(l,helmRange.hail,1.35,21)
    if(r<score){score=r;best=l}
   }
  }
  return best
 }
 const verb=l=>l.o.line?'Hail '+(/^The /.test(l.o.line.name)?'':'the ')+l.o.line.name:(boatPrices(l.o,0)?'Trade with the ':'Hail the ')+craftOf(l.o).name
 function hail(l=near()){if(!l||g.clock-last<1.2)return false;last=g.clock;send('hail',{id:l.o.id});return true}
 function speaker(l){const c=l.crew?.[l.who=l.who??0]||l.crew?.[0];return {woman:c?women.has(c.as):!!(l.o.seed%2),at:{x:l.x,y:2,z:l.z}}}
 function say(l,key,o={}){const [k,n]=key.split('-'),s=speaker(l);return g.sound?.bark(l.crew?.[0]?.q?holdVoice(l.crew[0].q):boatVoice(s.woman,+n),'sea-'+k+'-'+n,{id:Math.abs(l.o.id),at:s.at,r:150,rank:2,wait:1,rest:2,...o})}
 function event(m){
  const l=t()?.live.get(m.id);if(!l)return
  if(m.ice)return open(l,m.text,false,m.ice)
  l.wave=g.clock;l.who=l.o.line?0:l.o.seed%(l.crew?.length||1);say(l,m.line,{subtitle:true})
  if(m.got?.food)note('+'+m.got.food+' '+goods.food.toLowerCase()+'  ·  Fresh this morning','haul')
  if(m.news?.[0]==='~')setTimeout(()=>g.places?.hearsaid(m.news,'News from the '+craftOf(l.o).name),2600)
  else if(m.news){const s=siteById.get(m.news);if(s)setTimeout(()=>g.places?.say(s.talk,'“'+s.rumour+'”',{kind:'News from the '+craftOf(l.o).name,note:'J · Lake Book',time:9}),2600)}
  if(m.race){const q=me(),r=q&&[...races].sort((a,b)=>hypot(a.gates[0][0]-q.x,a.gates[0][1]-q.z)-hypot(b.gates[0][0]-q.x,b.gates[0][1]-q.z))[0];if(r)setTimeout(()=>note('The buoys are out  ·  '+r.name+'  ·  J'),2400)}
  if(m.trade||m.merchant)open(l,m.text,m.merchant)
 }
 function open(l,text,merchant,ice){
  const name=stories[ice]?.name||craftOf(l.o).name,prices=boatPrices(l.o,barge(l.o),l.s.winterCamp)||{}
  const swap=(i,n)=>send('swap',{what:i.id,n,at:'boat',id:l.o.id})
  const take=()=>{resume();send('navy',{op:'seize',id:l.o.id,rev:g.p.ship.rev})}
  const show=()=>g.counter.open(()=>{
   const stock=carried(g.p)
   const items=Object.entries(prices).map(([id,q])=>({id,name:wareNames[id],lot:q.n,price:q.buy,sell:q.sell,have:floor(stock[id]),want:1}))
   return {title:name[0].toUpperCase()+name.slice(1),line:text,purse:g.p.gold,sections:[{name:'Cargo',items}],
    controls:merchant?[{label:'Stop and board · Piracy',key:'L3',run:take}]:[],
    note:merchant?'The crew will resist. You will be fined and lose standing.':'',on:{buy:i=>swap(i,1),sell:i=>swap(i,-1)}}
  })
  if(g.mode==='nav'){g.navPaused=true;g.aside(show)}else show()
 }
 // What they shout without being asked.
 function watch(){
  if(!t()||!me()||g.clock-cry<7||g.mode==='dialog')return
  for(const l of t().near){
   if(!l.crew||l.d>70||frozen(l.s))continue
   const shout=(k,p=1)=>{const n=floor(Math.random()*lines[k].length);if(Math.random()<p&&say(l,k+'-'+n,{rank:1,wait:0})){cry=g.clock;return true}}
   if(l.bumped){l.bumped=false;l.wave=g.clock;if(shout('close')){g.sound?.play('wood',.5);return}}
   if(g.fight&&shout('fight',.02))return
   if(l.d<48&&!g.walker&&!l.greeted){l.greeted=true;if(g.fog?.inside>.6?shout('fog',.7):(g.day??1)<.35?shout('night',.35):false)return}
  }
 }
 return {near,verb,hail,event,watch}
}
