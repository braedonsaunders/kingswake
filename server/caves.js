import {caveById} from '../shared/caves/index.js'
import {give} from './goods.js'
import {holdTool} from '../shared/kit.js'
const {hypot,abs}=Math
import {DAY} from '../shared/skies.js'

export const caveState=(world,id)=>{
 const book=world.w.province.caves??={}
 return book[id]??={lamps:{},taken:{},doors:{},pumps:{},lifts:{},carts:{}}
}
export function caveLampLit(l,st,now){
 const v=st?.lamps?.[l.id]
 if(v===0)return false
 if(v>0)return v>now
 return l.lit!==false
}
const near=(c,q,at,r=3.4)=>{
 const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
 return hypot(lx-at[0],lz-at[2])<r&&abs(ly-at[1])<2.6
}
export function caveAction(world,p,a){
 const q=p.travel
 if(!q||p.hp<=0||p.down||p.flight)return
 const c=caveById.get(a.cave||q.cave)
 if(!c)return
 const st=caveState(world,c.id),now=world.w.time
 const notify=(text,sound='')=>world.msg(text,sound,p.id)
 if(a.op==='lamp'){
  const l=(c.lamps||[]).find(o=>o.id===a.id&&o.kind!=='crystal'&&o.kind!=='foxfire')
  if(!l||!near(c,q,l.at,3.6))return
  if(l.take&&(a.take||p.tool!=='lantern'&&!p.belt?.includes('lantern'))){
   p.belt??=['axe','pick','shovel','sword','hammer',null,null,'lantern']
   if(!p.belt.includes('lantern')){
    const slot=p.belt.indexOf(null)
    p.belt[slot>=0?slot:p.belt.length-1]='lantern'
   }
   holdTool(p,'lantern')
   p.lamp=Math.max(p.lamp||0,now+240)
   st.lamps[l.id]=now+DAY
   return notify('Took a spare storm lantern from the cairn.','lantern')
  }
  const lit=caveLampLit(l,st,now)
  st.lamps[l.id]=lit?0:now+DAY
  return notify(lit?'Snuffed the lantern.':'Lit the lantern. It will burn through the day.','lantern')
 }
 if(a.op==='thing'){
  const th=(c.things||[]).find(o=>o.id===a.id)
  if(!th||!near(c,q,th.at,3.6))return
  const key=c.id+'.'+th.id
  p.caveFinds??={}
  const already=th.once==='world'?!!st.taken[th.id]:th.once==='player'?!!p.caveFinds[key]:false
  if(!already&&th.give){
   give(p,th.give)
   if(th.once==='world')st.taken[th.id]=now
   else if(th.once==='player')p.caveFinds[key]=now
   world.emit({type:'cave',op:'thing',cave:c.id,id:th.id,by:p.id,only:p.id,text:th.text,give:th.give})
   const bonus=th.give.gold?` (+${th.give.gold} crowns)`:''
   return notify((th.text||th.label)+bonus,'chest')
  }
  return notify(th.text||'Nothing left inside.','page')
 }
 if(a.op==='text'){
  const tx=(c.texts||[]).find(o=>o.id===a.id)
  if(!tx||!near(c,q,tx.at,4.0))return
  return notify(tx.text||'','page')
 }
}
export function tickCaves(world){
 const book=world.w.province.caves
 if(!book)return
 const now=world.w.time
 // Expire lit cave lanterns after 1 game day.
 if(Math.floor(now)%15)return
 for(const id in book){
  const st=book[id]
  if(!st?.lamps)continue
  for(const k in st.lamps)if(st.lamps[k]>0&&st.lamps[k]<=now)delete st.lamps[k]
 }
}
