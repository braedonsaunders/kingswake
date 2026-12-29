import {caveById,caveNear} from '../../shared/caves/index.js'
const {hypot,abs}=Math

export function caveLampLit(l,st,now){
 const v=st?.lamps?.[l.id]
 if(v===0)return false
 if(v>0)return v>now
 return l.lit!==false
}

// Nearest interactive cave object (lamp, find, sign, or mine fixture) for the E prompt.
export function caveOffer(g,send){
 const q=g.walker
 if(!q||q.row||q.rung||q.ride)return null
 const c=(q.cave&&caveById.get(q.cave))||caveNear(q.x,q.z)
 if(!c)return null
 const lx=q.x-c.x,ly=q.y-c.y,lz=q.z-c.z
 const st=g.w?.province?.caves?.[c.id],now=g.w?.time||0
 let best=null,bestD=3.2
 const check=(at,dist,item)=>{
  if(dist<bestD&&abs(ly-at[1])<2.2){bestD=dist;best={...item,x:c.x+at[0],y:c.y+at[1]+.6,z:c.z+at[2]}}
 }
 for(const th of c.things||[]){
  const d=hypot(lx-th.at[0],lz-th.at[2])
  check(th.at,d,{text:th.label||'Inspect',go:()=>send('cave',{op:'thing',cave:c.id,id:th.id})})
 }
 for(const l of c.lamps||[]){
  if(l.kind==='crystal'||l.kind==='foxfire')continue
  const d=hypot(lx-l.at[0],lz-l.at[2])
  const needLantern=l.take&&g.p?.tool!=='lantern'&&!g.p?.belt?.includes('lantern')
  const lit=caveLampLit(l,st,now)
  const text=needLantern?'Take spare storm lantern':lit?'Snuff lantern':'Light lantern'
  check(l.at,d,{text,go:()=>send('cave',{op:'lamp',cave:c.id,id:l.id,take:needLantern})})
 }
 for(const tx of c.texts||[]){
  const d=hypot(lx-tx.at[0],lz-tx.at[2])
  check(tx.at,d,{text:'Read '+(tx.title||'sign'),go:()=>send('cave',{op:'text',cave:c.id,id:tx.id})})
 }
 return best
}
