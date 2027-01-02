import {watchWords} from '../shared/crewCalls.js'
import {specs} from '../shared/navy.js'
import {legendary} from '../shared/legendParts.js'
import {seasonAt} from '../shared/season.js'

// The first entry in the log is made once, including for pre-crew saves.
export function musterHands(s){
 if(!s||s.morale!=null)return
 s.crew=specs(s).hands
 s.morale=75
 s.watchHull=s.hull
}
export function signHands(world,p,settler){
 const s=p.ship,say=text=>world.msg(text,'',p.id)
 if(world.active.get(p.id)!==p)return false
 if(!s||s.id!==p.id||p.mate||p.shipless||p.down||p.hp<=0||s.hp<=0||s.board||s.eta){
  say('Bring your own ship safely to anchor first.');return false
 }
 const full=specs(s).hands,n=Math.min(settler?1:4,full-s.crew)
 if(n<1){say('Every hammock is taken.');return false}
 s.crew+=n
 if(settler)(s.signed??=[]).push(settler.n)
 if(p.jobs?.outing?.id==='sign-on'&&s.crew===full)p.jobs.outing.text='Open Crew in the pause menu. Bring rations aboard and speak to a hand on deck.'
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
  if(s.morale!=null)spirits(s,-4*loss)
 }
 return loss
}
export const strikingPower=s=>legendary(s,'weapons')?1.2:1
export function shareLoot(world,s,loot){
 if(!s||s.escort||s.morale==null||!world.active.has(s.id))return 0
 const cut=s.crew>1?Math.floor(loot/10):0
 spirits(s,3+(cut?4:0))
 return cut
}

// Count only time sailing with the owner aboard, never elapsed wall time.
const watches=new WeakMap()
export function mess(world,p,s,dt){
 if(p?.ship!==s||p.travel||s.hp<=0||s.morale==null||s.crew<2)return
 const elapsed=(watches.get(s)||0)+dt
 watches.set(s,elapsed<180?elapsed:0)
 if(elapsed<180)return
 const stores=k=>s.goods?.[k]>0||p.goods?.[k]>0
 const fed=stores('food')||p.fed>world.w.time
 const warm=seasonAt(world.w).cold<.5||stores('wood')
 const before=s.morale
 spirits(s,(fed?2:-5)+(warm?1:-5))
 const voice=s.signed?.[0]||s.officers?.bosun?.name||'The watch'
 if(s.morale!==before&&(s.morale<50||before<80&&s.morale>=80))
  world.msg(voice+' · “'+(!fed?watchWords.hungry:!warm?watchWords.cold:watchWords.fed)+'”','',p.id)
}
