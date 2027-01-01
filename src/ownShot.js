// One's own shot, worked out here on the frame the trigger is pulled and by the
// same rule the server goes by. The ball is seen to land at once. What it was
// worth, and whether anybody died of it, is for the server to say, and whatever
// has been shown by then is not shown twice.
import {volley,shape,tally} from '../shared/shot.js'
import {guns} from '../shared/arms.js'
import {nearbyGrove} from '../shared/grove.js'
import {damageAgainst} from '../shared/heavy.js'
import {conditionFactor} from '../shared/weapons.js'
import {ballImpact} from '../shared/ballImpact.js'
const {hypot,sin,cos,floor,max}=Math
export const patience=3
export function ownShot(game,grove=nearbyGrove){
 const waiting=[],wood={cell:'',nodes:[]}
 let told=null
 // The server knows the trees round about each of us, and no further.
 function trees(q){
  const cell=floor(q.x/10)+','+floor(q.z/10)
  if(cell!==wood.cell){wood.cell=cell;wood.nodes=grove(game.t.source,q.x,q.z,49).map(n=>n.type==='tree'?{...n,type:'pine'}:n)}
  return wood.nodes
 }
 // Who a set of bones belongs to. A child is nobody's target.
 function whose(row){
  const [id,beast,x,y,z]=row
  if(typeof id==='number'){
   const fighter=game.w.enemies.find(e=>e.id===id&&e.hp>0)||game.w.justice?.guards?.find(e=>e.id===id&&e.hp>0)
   if(fighter)return fighter
   const wagon=game.w.traffic?.find(v=>v.id===id)
   if(wagon)return {id,x,y,z,hp:wagon.hp??57,angle:-wagon.yaw}
   return
  }
  if(typeof id!=='string'||beast&&!row.as)return
  return {id,hp:1,x,y,z,beast:!!beast,...row.as}
 }
 function fire({k,seed,sight,steady,skill}){
  if(!sight?.eye||!guns[k])return null
  const {eye,yaw,pitch}=sight,at={x:eye.x,y:eye.y,z:eye.z},g=guns[k],targets=[],hits=new Map()
  for(const row of sight.poses){const e=whose(row),bones=e&&shape(row,e);if(bones)targets.push({e,bones,at:e})}
  const balls=volley(game,{gun:k,origin:at,yaw,pitch,steady,seed,skill,sighted:true},targets,{nodes:trees(at)})
  for(const {e,hit} of balls){
   if(!e)continue
   const prev=hits.get(e),head=hit.part==='head'
   hits.set(e,{hit:prev?.head?prev.hit:hit,head:head||!!prev?.head,n:(prev?.n||0)+g.damage*conditionFactor(game.p,k)*(1-g.fall*hit.u)*(head?1.6:1)})
  }
  const report={kind:'report',gun:k,id:game.p.id,at,yaw,pitch,seed,steady,skill,sighted:true,...tally(balls)}
  const events=[...hits].map(([e,{hit,head,n}])=>{
   const d=hypot(e.x-at.x,e.z-at.z)||1,front=((e.x-game.p.x)*sin(e.angle||0)+(e.z-game.p.z)*cos(e.angle||0))/max(.001,hypot(e.x-game.p.x,e.z-game.p.z))
   const worth=e.danger?damageAgainst({...e},Math.round(n),front,head,game.w.time,'pierce',k):Math.round(n)
   const turned=!worth,force=head&&!e.danger&&hypot(e.x-game.p.x,e.z-game.p.z)<9?max(154,worth):worth
   return {type:'combat',kind:turned?'deflect':'pierce',early:true,id:game.p.id,enemy:e.id,at:hit,gun:k,head:!turned&&head||undefined,
    wound:turned?undefined:e.beast?{x:(e.x-at.x)/d,z:(e.z-at.z)/d,part:hit.part,hard:head||n>=12}:ballImpact(e,at,hit,force,hit.part,k)}
  })
  waiting.push({time:game.clock,seed,report,left:events.slice()})
  if(waiting.length>12)waiting.shift()
  return {report,events}
 }
 // The server's word on a shot of ours: what was shown for it, if anything was.
 function answer(m){
  while(waiting.length&&game.clock-waiting[0].time>patience)waiting.shift()
  const i=waiting.findIndex(q=>q.seed===m.seed)
  told=i<0?null:waiting.splice(i,1)[0]
  return told
 }
 // And on whoever was hit by it.
 function shown(m){
  if(!m.gun||!told||game.clock-told.time>patience)return null
  let i=told.left.findIndex(q=>q.enemy===m.enemy)
  if(i<0)i=told.left.findIndex(q=>hypot(q.at.x-m.at.x,q.at.y-m.at.y,q.at.z-m.at.z)<1.3)
  return i<0?null:told.left.splice(i,1)[0]
 }
 return {fire,answer,shown}
}
