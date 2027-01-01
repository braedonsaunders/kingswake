import {little} from './quayDucks.js'
import {Mason} from './portsMason.js'
import {dens,roosts,wildGround} from '../shared/greatBeasts.js'
import {shade} from './folk.js'
import {makePerson} from './people.js'
import {makeSkiff} from './boats.js'
import {posture} from './posture.js'
import {seats} from '../shared/skiffs.js'
import {dyed} from './figures.js'
import {lookOf} from '../shared/looks.js'
import {bodyOf} from './dress.js'

const {sin,cos,min,max,hypot,PI}=Math
const home=dens.borrower,clamp=k=>min(1,max(0,k))
function fork(palette,i){
 const m=new Mason()
 // A storm-broken limb carries the nests. Down and twigs caught in the fork.
 m.tube('oak',0x594130,[[0,-1.7,0],[.48,-.61,.07],[1.14,-.24,.1],[2.27,-.145,-.08],[3.12,-.13,-.04],[3.71,-.02,-.18]],u=>.23-.168*u,9)
 for(const b of [-1,1]){
  m.tube('oak',0x523522,[[1.01,-.29,0],[1.98,-.18,.42*b],[2.94,.04,.68*b]],u=>.11-.08*u,6)
  for(let j=0;j<4;j++)m.tube('plain',0xbe9563,[[2.91,.036,.64*b],[2.98+.045*j,.19-.033*j,.69*b]],u=>.023*(1-u),4)
 }
 for(let i=0;i<12;i++){
  const x=1.08+i*.209,k=sin(i*8.1)
  m.tube('plain',0x392a1e,[[x,-.155,0],[x+.29,-.22,k*.52],[x+.66,-.29+.21*k,k*.79]],u=>.044*(1-u)+.005,5)
 }
 for(let j=0;j<48;j++){
  const a=j*2.4,r=.23+.12*sin(j*3.8)+.08*cos(j*.2),twig=[]
  for(let l=0;l<6;l++){
   const w=a+l*.39
   twig.push([1.28+r*sin(w),r*.41+.048*sin(j+l*2),.34+r*cos(w)])
  }
  m.tube('plain',[0x654735,0x443123,0x957756,0x9c7743][(j+i)%4],twig,.014,4)
 }
 for(let j=0;j<8;j++){
  const x=1.2+.12*sin(j*3),z=.34+.12*cos(j*3),y=.136+.054*cos(j*4)
  m.round('plain',j%2?0xcab998:0x64563b,x,y,z,.051,.034,.086,6)
 }
 return m.finish(palette)
}
function missile(palette){
 const m=new Mason()
 // A torn heel, two crooked forks and the last needles at one tip.
 const spine=[[-1.33,.17,-.2],[-1.09,.07,-.12],[-.77,.09,-.09],[-.48,.013,-.03],[.17,.018,.09],[.52,-.046,.092],[.95,.09,.15],[1.28,.086,.196],[1.49,.161,.216]]
 m.tube('oak',0x654432,spine,u=>.142-.118*u,11)
 for(let i=0;i<9;i++){
  const a=i*2.4,y=.17+.1*sin(a),z=-.2+.1*cos(a),d=.04+.2*(.5+.5*sin(i*13))
  m.tube('plain',i%3?0xbe9664:0xe8c996,[[-1.26,y,z],[-1.37,y+.032,z-.011],[-1.35-d,y+.08+.02*cos(i),z-.046]],u=>.036*(1-u)+.001,4)
 }
 const tips=[
  [spine[2],[-.61,.26,-.18],[-.31,.37,-.39],[-.07,.39,-.46]],
  [spine[3],[-.31,-.12,-.03],[-.24,-.14,-.065]],
  [spine[4],[.57,.15,.32],[.76,.36,.42],[1.09,.54,.4],[1.25,.71,.47]],
  [spine[6],[1.09,.04,.033],[1.43,-.04,-.18],[1.61,-.08,-.33]],
  [[.76,.36,.42],[.74,.53,.38],[.86,.7,.4]]
 ]
 for(const [i,tip] of tips.entries())m.tube('oak',0x56382b,tip,u=>(i<3?.059:.027)*(1-u)+.006,6)
 for(let i=0;i<36;i++){
  const u=i/36,x=1.07+.2*u,y=.52+.19*u,z=.403+.06*u
  m.tube('plain',i%3?0x475034:0x827448,[[x,y,z],[x+.083+.038*sin(i),y+.013+.09*cos(i*2.4),z+.08*sin(i*2.4)]],u=>.008*(1-u),3)
 }
 return m.finish(palette)
}

// A stretched pelt pressed against the actual slope. Only the locked mark
// needs projecting. The leading edge and the eyes move along it as he drops.
function longShadow(chart,palette){
 const m=new Mason(),skin=palette.shade.clone()
 skin.opacity=.82;skin.color.setHex(0x090614)
 for(let i=0;i<33;i++){
  const z=i/32,tail=z<.41,head=z>.81
  const x=tail?.38*sin(z*15)*(.41-z)*3:0
  const r=tail?.05+.15*sin(z*7):head?.087+.246*sin((z-.81)*15):.35+1.19*sin((z-.41)*PI*2.5)**2
  const v=5.3*z-3.48
  for(const side of [-1,1]){
   const paw=.45*max(0,1-Math.abs(z-(.75+.016*side))/.04)+.28*max(0,1-Math.abs(z-.47)/.044)
   const k=m.vertex('shade',0xffffff,[x+(r+paw)*side,0,v],[0,1,0],0,0,1)
   if(i&&side===1)m.link('shade',k-3,k,k-1,k-3,k-2,k)
  }
 }
 const o=m.finish({shade:skin}),mesh=o.children[0],pos=mesh.geometry.attributes.position
 mesh.castShadow=false;mesh.frustumCulled=false
 const points=Array.from({length:pos.count},(_,j)=>[pos.getX(j),pos.getZ(j)])
 let mark
 return {o,at(a,yaw,elapsed){
  mesh.geometry.setDrawRange(0,6*Math.ceil(32*clamp(.38+elapsed*1.34)))
  if(a.x===mark?.x&&a.z===mark.z&&yaw===mark.yaw)return
  mark={x:a.x,z:a.z,yaw};o.position.set(a.x,a.y,a.z)
  for(const [j,[x,z]] of points.entries()){
   const u=x*cos(yaw)+z*sin(yaw),v=x*sin(yaw)-z*cos(yaw)
   pos.setXYZ(j,u,chart.height(a.x+u,a.z+v)-a.y+.078,v)
  }
  pos.needsUpdate=true
 }}
}

function afterImage(root,p,palette){
 const look=lookOf(p),kind=bodyOf(look),actor=makePerson('player',kind)
 const {group}=actor,body=group.children[0]
 body.material=shade(dyed(kind,look))
 body.material.userData.borrowed=true
 body.renderOrder=3;body.castShadow=false;group.visible=false;root.add(group)
 const boats=new Map()
 let last=0,step=0,wash=0
 function prepare(canoe){
  if(boats.has(canoe))return boats.get(canoe)
  const boat=makeSkiff(canoe),mat=palette.shade.clone()
  mat.color.setHex(0x0c0a14);mat.opacity=.64
  const blade=mat.clone();blade.color.setHex(0x21212d);blade.opacity=.85
  boat.traverse(m=>{if(m.isMesh){m.castShadow=false;m.material=m.parent===boat?mat:blade}})
  boat.visible=false;root.add(boat);boats.set(canoe,boat)
  return boat
 }
 return {prepare,hide(){this.used=null;this.second?.hide();group.visible=false;for(const boat of boats.values())boat.visible=false},
  release(){
   group.removeFromParent();body.material.dispose();body.skeleton.dispose()
   for(const boat of boats.values()){boat.traverse(m=>{if(m.isMesh)m.material.dispose()});boat.removeFromParent()}
   this.second?.release()
  },
  show(g,f,t,dt,attack,q){
   const yaw=f.yaw||0,water=!!f.row,walk=clamp((f.pace||0)/4)
   const boat=water&&prepare(f.row.startsWith('own.'))
   const y=water?g.seaWave?.(f.x,f.z,t)||0:f.y
   const u=water?seats[0].u:0
   group.scale.y=clamp(.17+min(f.until-t,t-f.start)*3.8)
   const pos=group.position
   if(t-last>.21||hypot(pos.x-f.x,pos.z-f.z)>3)pos.set(f.x,y,f.z)
   const a=1-Math.exp(-dt*21)
   pos.x+=a*(f.x+u*sin(yaw)-pos.x);pos.z+=a*(f.z-u*cos(yaw)-pos.z);pos.y+=a*(y-(water?.09:0)-pos.y)
   group.rotation.y=-yaw;group.visible=true;last=t
   const beat=t*4.3
   if(boat){
    boat.visible=true;boat.rotation.y=-yaw;boat.position.set(pos.x-u*sin(yaw),y,pos.z+u*cos(yaw))
    boat.oars(walk,walk,beat,1,dt)
    // Dull the reflected sky under the keel. Leave a dark wake behind
    // each gunwale even when the water itself is nearly black.
    if(t>=wash){
     wash=t+.21
     for(const k of [-1.24,0,1.24])g.ripple?.(boat.position.x+k*sin(yaw),boat.position.z-k*cos(yaw),k?1.02:1.39,{shade:'borrowed'})
    }
   }
   actor.aboard=boat?{oars:{root:boat,l:walk,r:walk,beat}}:null
   const person={tool:attack?f.melee?f.tool||'hands':f.kind==='pierce'?'bow':'hands':'hands',aim:!!attack,travel:f}
   actor.update(t,water?0:walk,attack?clamp(1-(f.until-t)*2):0,false,person)
   if(boat)posture(actor,person,t,f)
   if(walk&&t>=step){
    step=t+(water?.63:.36)
    g.sound?.near(water?'plop':'step-forest',f,q,.88)
    if(water)g.ripple?.(f.x,f.z,.79,{shade:'borrowed'})
   }
  }}
}

export function haddo(root,chart,g,palette){
 const forks=[],shades=new Map(),birds=[]
 // The empty nests have shadows of birds still wheeling below. On winning
 // their bodies come back, one after another, and settle above the fork.
 function homeward(o,i){
  const bird=little('chickadee',1.2,i),b=bird.group
  root.add(b)
  const coat=bird.mesh.material
  let back,start
  return (t,dt,d,win)=>{
   b.visible=o.visible&&d<45
   if(!b.visible)return
   if(back!==win){
    back=win;start=t+.61*i
    b.traverse(n=>{if(n.isMesh)n.material=win?coat:palette.shade})
   }
   const k=win?clamp((t-start)/2.8):0,a=i*2+t*1.27
   const x=o.position.x+(1-k)*3.3*sin(a)+k*(1.28*cos(o.rotation.y)+.34*sin(o.rotation.y))
   const z=o.position.z+(1-k)*3.3*cos(a)+k*(.34*cos(o.rotation.y)-1.28*sin(o.rotation.y))
   const y=chart.height(x,z)+.07
   b.position.set(x,y+(o.position.y+.2-y)*k+sin(k*PI)*1.2,z)
   b.rotation.y=k<1?a-PI/2:sin(t*1.4+i)*.32+i
   b.scale.y=win?.53:.018
   bird.update(t+i,dt,0,{beat:clamp(8-8*k)},d)
  }
 }
 let shadow,branch,bolt,eyes,bird=0
 const add=o=>{root.add(o);o.visible=false;return o}
 return (q,v,t,dt)=>{
  const d=hypot(home.x-q.x,home.z-q.z),safe=d<385&&wildGround(v,home)
  const e=safe&&v.tracks?.['den:borrower/0'],live=e?.hp>0
  const returned=!!g.p?.gifts?.borrowedstep&&!live
  if(safe&&forks.length<roosts.length){
   const i=forks.length,r=roosts[i],o=add(fork(palette,i))
   o.rotation.y=r.yaw
   o.position.set(r.x,chart.height(r.x,r.z)+r.h,r.z);forks.push(o)
   if(i<3)birds.push(homeward(o,i))
  }else if(safe&&!shadow){
   shadow=longShadow(chart,palette);add(shadow.o)
   branch=add(missile(palette))
   const m=new Mason(),j=new Mason()
   for(const b of [-1,1])m.round('stained',0xe09a4a,b*.115,0,0,.031,.009,.027,7)
   eyes=add(m.finish(palette))
   j.tube('stained',0xbbe6ed,[[0,0,0],[0,0,.98]],.024,6)
   bolt=add(j.finish(palette))
  }
  for(const [i,o] of forks.entries())o.visible=safe&&d<107&&!v.felled?.[roosts[i].id]
  for(const fly of birds)fly(t,dt,d,returned)
  if(returned&&safe&&d<42&&t>bird){
   g.sound?.near('songbird',forks[0].position,q,.87);bird=t+14
  }
  for(const [id,image] of shades){
   image.hide()
   if(id!==g.p?.id&&!g.players?.some(p=>p.id===id)){
    image.release();shades.delete(id)
   }
  }
  function take(p,echo=false){
   const id=p.id
   let image=shades.get(id)
   if(!image)shades.set(id,image=afterImage(root,p,palette))
   if(echo&&image.used===t)return image.second??(image.second=afterImage(root,p,palette))
   image.used=t
   return image
  }
  if(g.p&&(safe||g.p.gifts?.borrowedstep)&&!shades.has(g.p.id))take(g.p)
  if(g.p?.travel?.row)shades.get(g.p.id)?.prepare(g.p.travel.row.startsWith('own.'))
  for(const f of v.fields||[])if(f.k==='borrowedstep'&&f.until>t&&hypot(f.x-q.x,f.z-q.z)<65){
   const p=g.players?.find(p=>p.id===f.by)||g.p
   if(p)take(p).show(g,f,t,dt,false,q)
  }
  if(!shadow)return
  shadow.o.visible=eyes.visible=branch.visible=bolt.visible=false
  if(!live||d>68||!e.wind||!e.aim)return
  const a=e.aim,left=e.wind-t
  shadow.at(a,e.yaw,e.duration-left);shadow.o.visible=true;eyes.visible=e.duration-left>.34
  const r=1.22+.08*cos(t*4)
  const x=a.x+sin(e.yaw)*r,z=a.z-cos(e.yaw)*r
  eyes.position.set(x,chart.height(x,z)+.12,z);eyes.rotation.y=-e.yaw
  if(e.echo){
   const p=g.players?.find(p=>p.id===e.target)||g.p
   if(p)take(p,true).show(g,{...e.echo,until:e.wind,start:e.wind-e.duration},t,dt,true,q)
  }
  if(e.move==='castbranch'||e.echo&&!e.echo.melee){
   const start=e.echo||e,o=e.echo?bolt:branch,k=clamp(1-left/(e.echo?.58:1.12))
   o.visible=!e.echo||k>0
   o.position.set(start.x+(a.x-start.x)*k,start.y+1.36+(a.y-start.y-.61)*k+(e.echo?0:sin(PI*k)*1.72),start.z+(a.z-start.z)*k)
   if(e.echo)o.lookAt(a.x,a.y+.72,a.z)
   else o.rotation.set(PI*4*k,-e.yaw,.48*sin(k*10),'YXZ')
  }
 }
}
