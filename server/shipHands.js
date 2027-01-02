import {hold,pack,pay} from './goods.js'
import {handStories,onWatch,canListen,worried,atBar,evening,tableMood,messDay} from '../shared/handStories.js'
import {shores} from '../shared/harbors.js'
import {watchWords} from '../shared/crewCalls.js'
import {specs} from '../shared/navy.js'
import {legendary} from '../shared/legendParts.js'
import {seasonAt} from '../shared/season.js'

export function signHands(world,p,settler){
 const s=p.ship,say=text=>world.msg(text,'',p.id)
 if(world.active.get(p.id)!==p)return false
 if(!s||s.id!==p.id||p.mate||p.shipless||p.down||p.hp<=0||s.hp<=0||s.board||s.eta){
  say('Bring your own ship safely to anchor first.');return false
 }
 const full=specs(s).hands,n=Math.min(settler?1:4,full-s.crew)
 if(n<1){say('Every hammock is taken.');return false}
 s.crew+=n
 let left=n
 for(const [key,story] of Object.entries(handStories)){
  if(!left)break
  if(s.handStories?.[key])continue
  const name=settler?settler.n:story.names[(s.id-1+(s.farewell?.count||0))%story.names.length]
  if(s.signed?.includes(name)||s.ashore?.includes(name))continue
  const names=s.signed??=[],stories=s.handStories??={}
  names.push(name)
  stories[key]={name,step:'ask',trust:2}
  left--
 }
 if(settler&&left)(s.signed??=[]).push(settler.n)
 if(p.jobs?.outing?.id==='sign-on'&&s.crew===full)p.jobs.outing.text='Board your ship. Open Crew to share supper at anchor and speak to a hand about a stop on the lake.'
 say((settler?settler.n:n===1?'One hand':n+' hands')+' signed for a share aboard '+s.name+' · '+s.crew+'/'+full)
 return true
}

function spirits(s,delta){
 if(delta<0&&legendary(s,'lantern'))delta/=2
 s.morale=Math.max(0,Math.min(100,s.morale+delta))
}
// A mate at the wheel can finish the fight while the owner is offline.
// The last hand stays to help the captain get home.
export function loseHands(world,s,n,boarding=false){
 const lead=s.id>0&&!s.escort
 if(s.id>0&&!world.active.has(s.escort||s.id))return 0
 n=Math.max(0,Math.min(n,s.crew-1))
 if(boarding&&legendary(s,'armour')){
  // Count the fifth hand saved even over several small clashes.
  const count=(s.guarded||0)+n
  s.guarded=count%5
  n-=Math.floor(count/5)
 }
 const loss=n
 s.crew-=loss
 if(lead&&loss){
  if(s.signed?.length>s.crew)s.signed.length=s.crew
  for(const [key,h] of Object.entries(s.handStories||{}))if(!onWatch(s,h)&&!s.ashore?.includes(h.name))delete s.handStories[key]
  spirits(s,-4*loss)
 }
 return loss
}
export const strikingPower=s=>legendary(s,'weapons')?1.2:1
export function shareLoot(world,s,loot){
 if(!s||s.escort||!world.active.has(s.id))return 0
 const cut=s.crew>1?Math.floor(loot/10):0
 spirits(s,3+(cut?4:0))
 return cut
}

// Count only time sailing with the owner aboard, never elapsed wall time.
const watches=new WeakMap()
export function mess(world,p,s,dt){
 if(p?.ship!==s||p.travel||s.hp<=0||s.crew<2||world.active.get(s.id)!==p||s.escort||p.down||p.hp<=0)return
 const elapsed=(watches.get(s)||0)+dt
 watches.set(s,elapsed<180?elapsed:0)
 if(elapsed<180)return
 const stores=k=>s.goods?.[k]>0||p.goods?.[k]>0
 const fed=stores('food')||p.fed>world.w.time||s.supperUntil>world.w.time
 const warm=seasonAt(world.w).cold<.5||stores('wood')
 const before=s.morale
 spirits(s,(fed?2:-5)+(warm?1:-5))
 // Only one hand speaks up at a time. No departure at sea, even
 // after repeated poor meals. Good watches can earn the trust back.
 if(s.handStories){
  const h=worried(s)
  if(fed&&warm){
   if(h){h.trust++;if(h.trust===2)sayAboard(world,s,h.name+' · “'+watchWords.stay+'”')}
  }else if(s.morale<40){
   const hand=h||Object.values(s.handStories).filter(o=>onWatch(s,o)).sort((a,b)=>a.trust-b.trust)[0]
   if(hand?.trust>0){
    hand.trust--
    if(hand.trust<2){
     sayAboard(world,s,hand.name+' · “'+watchWords[hand.trust?'mutter':'ashore']+'”')
     return
    }
   }
  }
 }
 const voice=s.signed?.[0]||s.officers?.bosun?.name||'The watch'
 if(s.morale!==before&&(s.morale<50||before<80&&s.morale>=80))
  world.msg(voice+' · “'+(!fed?watchWords.hungry:!warm?watchWords.cold:watchWords.fed)+'”','',p.id)
}

function sayAboard(world,s,text){
 for(const q of world.active.values())if(q.ship===s)world.msg(text,'canvas',q.id)
}
export function handCall(world,s,port){
 if(!s.handStories||world.active.get(s.id)?.ship!==s)return
 for(const [key,h] of Object.entries(s.handStories)){
  const story=handStories[key]
  if(h.step!=='bound'||story.port!==port.id||!onWatch(s,h))continue
  h.step='back';h.trust=3
  sayAboard(world,s,h.name+' is back from '+port.name+'. Open Crew aboard to hear what happened.')
 }
}
export function hearHand(world,p,a){
 const s=p.ship
 if(!canListen(p)||world.active.get(p.id)!==p||s.uid!==a.uid)return
 if(!Object.hasOwn(handStories,a.key))return
 const story=handStories[a.key],h=s.handStories?.[a.key]
 if(!onWatch(s,h)||a.name!==h.name||h.step!==a.step)return
 if(h.step==='ask'){
  h.step='bound'
  sayAboard(world,s,h.name+' · “'+story.bound+'”  ·  Dock at '+shores[story.port].name)
 }else if(h.step==='back'&&Number.isInteger(a.choice)&&story.choices[a.choice]&&story.ready(s)){
  h.step='done';h.choice=a.choice
  sayAboard(world,s,h.name+' · “'+story.choices[a.choice][1]+'”  ·  '+story.effect)
 }
}

// Once per evening at anchor. The hands take one extra ration to share.
export function supper(world,p,a){
 const s=p.ship,t=world.w.time,day=messDay(t)
 if(!canListen(p)||world.active.get(p.id)!==p||s.uid!==a.uid||s.crew<2||!s.anchor||!evening(t)||s.supperDay===day)return
 if(!pay([hold(s),pack(p)],{food:1}))return world.msg('Bring a ration to share.','',p.id)
 s.supperDay=day;s.supperUntil=t+180
 const h=worried(s),line=watchWords[tableMood(s)]
 for(const o of Object.values(s.handStories||{}))if(onWatch(s,o))o.trust=Math.min(3,o.trust+2)
 spirits(s,8)
 sayAboard(world,s,(h?.name||s.signed?.[0]||'The watch')+' · “'+(h?watchWords.stay:line)+'”')
}

// The keeper checks the counter and the captain's standing before this.
export function partCompany(world,p,a,port){
 const s=p.ship,h=atBar(p,port)
 if(!h||world.active.get(p.id)!==p||a.uid!==s.uid||a.name!==h.name)return
 const key=Object.keys(s.handStories).find(k=>s.handStories[k]===h)
 s.signed.splice(s.signed.indexOf(h.name),1)
 s.crew--
 s.farewell={name:h.name,port,count:(s.farewell?.count||0)+1}
 delete s.handStories[key]
 const line=h.step==='done'?watchWords[key+'Bye']:watchWords.goodbye
 sayAboard(world,s,h.name+' · “'+line+'”  ·  One empty hammock')
}
