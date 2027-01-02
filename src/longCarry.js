import {dispose} from './boatwright.js'
import {newGround} from './newGround.js'
import {carryId,passage,painterRoot} from '../shared/longCarry.js'
import {dens,wildGround} from '../shared/greatBeasts.js'
import {Mason} from './portsMason.js'

const {hypot,sin,cos,max,min,atan2,PI}=Math
const home=dens.longcarry
// Two grooves in the needles. Broken ribs snagged on the way over.
// Keep the entire scar on the surface, even where the bank falls away.
function skid(chart,palette,i){
 const m=new Mason(),a=passage[i-1]||home,b=passage[i],angle=atan2(b.x-a.x,b.z-a.z)
 const at=(u,v,h)=>{
  const x=(b.x-a.x)*u+v*cos(angle),z=(b.z-a.z)*u-v*sin(angle)
  return [x,chart.height(a.x+x,a.z+z)+h,z]
 }
 for(const side of [-1,1]){
  for(let j=0;j<32;j++){
   const u=j/32,v=side*(1.46+.088*sin(9*u+i))
   if(j%7===i%6)continue
   m.tube('plain',j%3?0x382618:0x59402b,[at(u,v,.006),at(u+.027,v+.014*sin(j),.004)],.047+.023*sin(j*4),4)
   if(j%3===1)m.tube('oak',0xa37850,[at(u,v+.08,.02),at(u+.009,v+.16,.074),at(u+.01,v+.25,.021)],k=>.022*(1-k)+.003,4)
  }
 }
 if(i%3===0){
  for(let k=0;k<3;k++){
   const f=.41+.03*k
   m.tube('oak',k===1?0x68442a:0xad8052,[at(f,2.73,.36),at(f,2.51,.096),at(f,2.17,.04),at(f,1.86,.24)],.039,6)
  }
  m.tube('oak',0x50301e,[at(.28,2.73,.35),at(.62,2.73,.35)],.053,6)
  for(let j=0;j<5;j++)m.tube('plain',0x9c2215,[at(.4+j*.006,2.64,.39),at(.4+j*.006,2.76,.39),at(.4+j*.006,2.8,.26)],.022,5)
 }
 const o=m.finish(palette)
 o.position.set(a.x,0,a.z)
 return o
}

function painter(palette){
 const m=new Mason()
 for(let b=0;b<3;b++){
  const path=[]
  for(let i=0;i<=96;i++){
   const a=b*2*PI/3+i*.98
   path.push([.023*cos(a),.023*sin(a),i/96])
  }
  m.tube('plain',[0xb38651,0x714022,0xe5c48e][b],path,.024,5)
 }
 for(let j=1;j<6;j++){
  const u=j*.16
  m.tube('plain',0xa32a17,[[0,0,u],[0,0,u+.021]],.068,7)
  m.tube('plain',0x962016,[[0,0,u],[.06,-.21,u-.01],[.03,-.29,u-.02]],v=>.038-.029*v,4)
 }
 return m.finish(palette)
}
export function carrySigns(root,chart,g,palette){
 const came=newGround((chart.source||chart).country,180,700)
 const scars=[]
 let rope,clap,foot=0,loose
 function add(o){root.add(o);o.visible=false;return o}
 return (q,v,t)=>{
  if(came()?.(home.x-220,home.z-220,440))while(scars.length)dispose(scars.pop())
  const near=hypot(q.x-home.x,q.z-home.z)<220
  if(!near&&!rope)return
  const safe=near&&wildGround(v,home)
  if(safe&&!rope)rope=add(painter(palette))
  else if(safe&&scars.length<passage.length)scars.push(add(skid(chart,palette,scars.length)))
  for(const o of scars)o.visible=safe&&hypot(o.position.x-q.x,o.position.z-q.z)<84
  const e=safe&&v.tracks?.[carryId]
  if(!rope)return
  rope.visible=!!(e?.hp&&e.wind&&e.aim&&e.move==='painter')
  if(rope.visible){
   const a=e.aim,{x,y,z}=painterRoot(e)
   rope.position.set(x,y,z);rope.lookAt(a.x,a.y+.12,a.z)
   rope.scale.z=hypot(a.x-x,a.y+.12-y,a.z-z)*min(1,max(0,(t-e.wind+e.duration)*1.64))
  }
  if(!e?.hp||hypot(q.x-e.x,q.z-e.z)>40)return
  if(e.speed&&t>foot){
   foot=t+.82
   const wet=e.y<.28
   if(wet)g.ripple?.(e.x,e.z,3,{wet:1.3})
   g.sound?.near(wet?'slap':'stomp',e,q,.68)
   if(!wet)g.sound?.near('creak',e,q,.46)
  }
  const torn=e.secondBow||e.loose
  if(torn&&torn!==loose&&t-torn<1.5){
   loose=torn
   g.sound?.emit('snap',{at:e,v:1.1,rate:.82})
   g.sound?.emit('fall',{at:e,delay:1.13,v:.73,rate:1.34})
  }
  if(e.swung&&clap!==e.swung&&t-e.swung<.5&&e.swung!==torn){
   clap=e.swung
   const bite=e.move==='bill'
   g.sound?.emit(bite?'snap':'fall',{at:e,v:1.32,rate:bite?.64:.94})
   if(bite)g.sound?.emit('knock',{at:e,v:1.48,delay:.038,rate:.46})
   g.shake?.(.32*max(0,1-hypot(e.x-q.x,e.z-q.z)/14))
  }
 }
}
