import {carried} from '../shared/goods.js'
import {craft} from '../shared/traffic.js'
import {boatPrices,barge,wareNames,boatVoice,boatName,lines} from '../shared/afloat.js'
import {holdVoice} from '../shared/holdTalk.js'
import {siteById} from '../shared/sites.js'
import {goods} from '../shared/rules.js'
import {women} from './throng.js'
import {behind,walled} from './sightline.js'
import {icon} from './icons.js'
import {races} from '../shared/races.js'
// Calling across the water, and what comes back: an insult, two walleye, the
// whereabouts of somewhere, or a deck full of things for sale.
const {hypot,floor,sin,cos}=Math
export function rows(prices,stock,attr){
 return `<div class="wares">${Object.entries(prices).map(([k,q])=>`<div><span>${icon(k)}<b>${wareNames[k]}</b><small>${floor(stock[k])} in pack</small></span><button class="secondary small" ${attr(k,1)} ${stock.gold<q.buy?'disabled':''}>Buy ${q.n}<i>${q.buy} ${icon('gold')}</i></button>${q.sell?`<button class="secondary small" ${attr(k,-1)} ${stock[k]<q.n?'disabled':''}>Sell ${q.n}<i>${q.sell} ${icon('gold')}</i></button>`:'<em></em>'}</div>`).join('')}</div>`
}
export function makeHail(g,{send,note,modal,resume,dialog}){
 let last=-9,cry=-9,deal=null
 const me=()=>g.walker||g.helm?.vessel,t=()=>g.traffic
 // The nearest boat within earshot. On foot it has to be one that is looked at.
 function near(){
  const q=me();if(!q||!t()||g.soar?.on)return null
  // A boat is hailed from the waterfront: not from the square, through the gate.
  const town=g.walker&&g.townAt?.();if(town&&town.local(q.x,q.z).z<.5)return null
  let best=null,d=g.walker?26:105
  for(const l of t().near){if(l.x==null)continue;const dx=l.x-q.x,dz=l.z-q.z,r=hypot(dx,dz)-craft[l.o.k].L*.3;if(r>d)continue;if(g.walker&&(dx*sin(q.yaw)-dz*cos(q.yaw))/hypot(dx,dz)<.86||g.walker&&(walled(g.townAt?.(),q,l)||behind(g.townAt?.(),q,l)))continue;d=r;best=l}
  return best
 }
 const verb=l=>l.o.line?'Hail '+(/^The /.test(l.o.line.name)?'':'the ')+l.o.line.name:(boatPrices(l.o,0)?'Trade with the ':'Hail the ')+craft[l.o.k].name
 function hail(l=near()){if(!l||g.clock-last<1.2)return false;last=g.clock;send('hail',{id:l.o.id});return true}
 function speaker(l){const c=l.crew?.[l.who=l.who??0]||l.crew?.[0];return {woman:c?women.has(c.as):!!(l.o.seed%2),at:{x:l.x,y:2,z:l.z}}}
 function say(l,key,o={}){const [k,n]=key.split('-'),s=speaker(l);return g.sound?.bark(l.crew?.[0]?.q?holdVoice(l.crew[0].q):boatVoice(s.woman,+n),'sea-'+k+'-'+n,{id:Math.abs(l.o.id),at:s.at,r:150,rank:2,wait:1,rest:2,...o})}
 function event(m){
  const l=t()?.live.get(m.id);if(!l)return
  l.wave=g.clock;l.who=l.o.line?0:l.o.seed%(l.crew?.length||1);say(l,m.line,{subtitle:true})
  if(m.got?.food)note('+'+m.got.food+' '+goods.food.toLowerCase()+'  ·  Fresh this morning','haul')
  if(m.news?.[0]==='~')setTimeout(()=>g.places?.hearsaid(m.news,'News from the '+craft[l.o.k].name),2600)
  else if(m.news){const s=siteById.get(m.news);if(s)setTimeout(()=>g.places?.say(s.talk,'“'+s.rumour+'”',{kind:'News from the '+craft[l.o.k].name,note:'J · Lake Book',time:9}),2600)}
  if(m.race){const q=me(),r=q&&[...races].sort((a,b)=>hypot(a.gates[0][0]-q.x,a.gates[0][1]-q.z)-hypot(b.gates[0][0]-q.x,b.gates[0][1]-q.z))[0];if(r)setTimeout(()=>note('The buoys are out  ·  '+r.name+'  ·  J'),2400)}
  if(m.trade)open(l,m.text)
 }
 function open(l,text){deal={l,text};const show=()=>{dialog('hail');paint()};if(g.mode==='nav'){g.navPaused=true;g.aside(show)}else show()}
 function paint(){
  const {l,text}=deal,p=boatPrices(l.o,barge(l.o));modal(craft[l.o.k].name[0].toUpperCase()+craft[l.o.k].name.slice(1),`<div class="letter talk">“${text}”</div>${rows(p,carried(g.p),(k,n)=>`data-ware="${k}/${n}"`)}<p class="lr-note"><span>${icon('gold')} <b>${floor(g.p.gold)}</b> crowns</span></p><button class="secondary" data-do="back">Cast off</button>`,'Over the side')
  deal.key=key();document.getElementById('dialog').querySelector('.wares').onclick=e=>{const b=e.target.closest('[data-ware]');if(!b||b.disabled)return;const [what,n]=b.dataset.ware.split('/');send('swap',{what,n:+n,at:'boat',id:l.o.id})}
 }
 const key=()=>['wood','stone','ore','food','gold'].map(k=>floor(carried(g.p)[k])).join()
 // Kept true while it is open.
 function update(isOpen){if(isOpen&&deal&&deal.key!==key())paint()}
 // What they shout without being asked.
 function watch(){
  if(!t()||!me()||g.clock-cry<7||g.mode==='dialog')return
  for(const l of t().near){
   if(!l.crew||l.d>70)continue
   const shout=(k,p=1)=>{const n=floor(Math.random()*lines[k].length);if(Math.random()<p&&say(l,k+'-'+n,{rank:1,wait:0})){cry=g.clock;return true}}
   if(l.bumped){l.bumped=false;l.wave=g.clock;if(shout('close')){g.sound?.play('wood',.5);return}}
   if(g.fight&&shout('fight',.02))return
   if(l.d<48&&!g.walker&&!l.greeted){l.greeted=true;if(g.fog?.inside>.6?shout('fog',.7):(g.day??1)<.35?shout('night',.35):false)return}
  }
 }
 return {near,verb,hail,event,update,watch,rows}
}
