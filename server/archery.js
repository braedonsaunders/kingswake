import {learn} from '../shared/growth.js'
import {fightRates} from '../shared/fighting.js'
import {give as credit} from './goods.js'
import {butts,stand,marks,fly,push,rivals,attempt,shown,clear,rank,limit,eyes,quick,most} from '../shared/archery.js'
import {bowVelocity} from '../shared/combat.js'
import {newItem} from '../shared/kit.js'
import {tell} from './places.js'

// One shoot at a time. Anybody on the stand when the slate is wiped is in it.
const {hypot,max,min,random}=Math
const near=(q,r=27)=>q&&!q.swim&&hypot(q.x-butts.x,q.z-butts.z-stand.z)<r
const say=(world,m)=>world.emit({type:'butts',...m})
export function initArchery(world){
 world.w.province.butts??={best:[]}
 world.shoot=null
}
const card=c=>({id:c.id,name:c.name,npc:c.npc||undefined,scores:c.scores,total:c.total})
const state=s=>({phase:s.phase,mark:s.mark,until:s.until,from:s.from,list:s.list.map(card)})
export function enterShoot(world,p){
 const {w}=world,s=world.shoot
 if(s&&s.phase!=='gather')return 'They are in the middle of one'
 if(s?.list.some(c=>c.id===p.id))return 'You are on the slate already'
 if(!p.gear.bow){p.gear.bow=true;newItem(p,'bow')}
 const mine={id:p.id,name:p.name,scores:[],total:0,left:0}
 if(s){s.list.unshift(mine);s.until=max(s.until,w.time+5)}
 else world.shoot={phase:'gather',mark:-1,from:w.time,until:w.time+9,list:[mine,...rivals.map(r=>({id:r.id,name:r.name,npc:r,scores:[],total:0}))],air:[]}
 say(world,{op:'state',...state(world.shoot),joined:p.id})
 return true
}
function call(world,s){
 const now=world.w.time;s.mark++
 const m=marks[s.mark];Object.assign(s,{phase:'mark',from:now+2.6,until:now+2.6+limit(m)})
 for(const c of s.list){c.left=m.n;c.scores.push([])}
 // The others take their time, and never quite the same time.
 const plan=[]
 for(const [i,c] of s.list.filter(c=>c.npc).entries())for(let k=0;k<m.n;k++){
  let at=s.from+1.3+i*1.7+k*(6.2+i*.5)+random()*2.6
  if(m.many)for(let n=0;n<60&&!shown(at);n++)at+=.3
  if(m.id==='bell')for(let n=0;n<40&&!clear(at);n++)at+=.2
  const h=attempt(c.npc,m,at,random);h.local=h.at
  plan.push({...h,who:c.id,at,score:h.mark===m.id?h.score:0})
 }
 plan.sort((a,b)=>a.at-b.at);s.plan=plan;s.until=max(s.until,plan.at(-1).at+plan.at(-1).t+.6)
 s.air.push(...plan.map(h=>({c:s.list.find(c=>c.id===h.who),mark:s.mark,score:h.score,lands:h.at+h.t})))
 say(world,{op:'state',...state(s),plan:plan.map(({at,through,...h})=>({...h,when:at}))})
}
export function tickArchery(world){
 const s=world.shoot,now=world.w.time;if(!s)return
 for(const c of [...s.list]){
  if(c.npc)continue
  const p=world.active.get(c.id)
  if(!p||p.hp<=0||!near(p.travel,46)){s.list=s.list.filter(o=>o!==c);if(p)say(world,{op:'left',id:c.id});say(world,{op:'state',...state(s)})}
 }
 if(!s.list.some(c=>!c.npc)){world.shoot=null;return say(world,{op:'off'})}
 let landed=false
 s.air=s.air.filter(h=>{
  if(h.lands>now)return true
  h.c.scores[h.mark].push(h.score);h.c.total+=h.score;landed=true
  if(h.score>0&&!h.c.npc)learn(world,world.active.get(h.c.id),'marksman',fightRates.shot,'butt:'+h.mark)
  return false
 })
 if(landed)say(world,{op:'state',...state(s)})
 if(s.phase==='gather'){if(now>=s.until)call(world,s)}
 else if(s.phase==='mark'){
  const done=now>s.from&&!s.air.length&&s.list.every(c=>c.npc||!c.left)
  if(done||now>=s.until&&!s.air.some(h=>!h.c.npc)){
   if(s.mark===marks.length-1)return finish(world,s)
   Object.assign(s,{phase:'pull',from:now,until:now+2.4});say(world,{op:'state',...state(s)})
  }
 }else if(s.phase==='pull'&&now>=s.until)call(world,s)
}
function finish(world,s){
 const {w}=world,list=rank(s.list),book=w.province.butts
 world.shoot=null
 const prizes=[]
 for(const [i,c] of list.entries()){
  const p=!c.npc&&world.active.get(c.id);if(!p)continue
  const place=i+1,had=p.shoot?.best||0,first=place===1&&!p.keeps.includes('gilt')
  const gold=place===1?first?45:18:place===2?12:place===3?5:0
  p.shoot={best:max(had,c.total),won:(p.shoot?.won||0)+(place===1?1:0),shot:(p.shoot?.shot||0)+1}
  credit(p,{gold})
  if(first){p.keeps.push('gilt');p.honor='The Arrow'}
  if(c.split&&!p.keeps.includes('wand'))p.keeps.push('wand')
  const mine=book.best.find(o=>o.name===p.name);if(!mine)book.best.push({name:p.name,n:c.total});else mine.n=max(mine.n,c.total)
  prizes.push({id:p.id,place,total:c.total,had,gold,first,split:c.split})
  tell(world,p)
  if(place===1)world.msg(p.name+' has won the Long Shoot  ·  '+c.total+' of '+most,'success')
 }
 book.best.sort((a,b)=>b.n-a.n);book.best.length=min(book.best.length,6)
 say(world,{op:'end',list:list.map(card),prizes})
}
// An arrow let go from the stand. True if the butts have taken charge of it.
export function loose(world,q,aimAt){
 if(!near(q)||q.y<.9||q.z>butts.z+4)return false
 const p=world.active.get(q.id),s=world.shoot,now=world.w.time;if(!p)return false
 // The mark is where the archer saw it, not where it had got to by the time word came.
 const at=Number.isFinite(aimAt)&&aimAt<now+.12&&aimAt>now-.45?aimAt:now
 const v=bowVelocity(q.yaw,q.pitch,p.keeps.includes('gilt')?quick:undefined)
 if(v.z>-6)return false
 const from={x:q.x-butts.x,y:q.y+eyes,z:q.z-butts.z},a=push(at),h=fly(from,v,at,a,(x,z)=>world.atlas.height(x+butts.x,z+butts.z))
 const c=s?.list.find(c=>c.id===p.id),m=s?.phase==='mark'&&marks[s.mark],live=c&&m&&c.left>0&&now>=s.from-.1&&now<=s.until
 let score=h.score
 if(live){
  c.left--;if(h.mark!==m.id)score=0
  if(h.split&&h.mark===m.id)c.split=true
  s.air.push({c,mark:s.mark,score,lands:now+h.t})
 }
 say(world,{op:'shot',id:p.id,pos:from,v,a,t:h.t,x:h.x,y:h.y,z:h.z,hit:h.hit,mark:h.mark,part:h.part,local:h.at,score,live:!!live,left:c?.left,wrong:live&&h.mark&&h.mark!==m.id||undefined,through:h.through,split:h.split})
 if(!s&&h.split&&!p.keeps.includes('wand')){p.keeps.push('wand');tell(world,p)}
 return true
}
