import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {dens,remembered,wildGround} from '../shared/greatBeasts.js'
import {hollowLogs,waveSpeed,swarming,hatchDay,shellTree,trailGap} from '../shared/wingHunts.js'
import {Mason} from './portsMason.js'
import {makeBeast,beast} from './beasts.js'
import {drops} from './webgpu/imageDrops.js'
import {swarmMaterial} from './webgpu/imageEcho.js'
import {warmLayout} from './webgpu/warmLayout.js'

const {sin,cos,abs,max,min,hypot,PI}=Math
const bird=dens.reddrummer,fly=dens.lasthatch
const range=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function timber(chart,palette){
 const m=new Mason(),r=seeded(1831)
 for(const [x,z,yaw] of hollowLogs){
  const b=m.at(x,0,z,yaw),h=v=>chart.height(bird.x+x+v*sin(yaw),bird.z+z+v*cos(yaw))
  const rings=[]
  for(let j=0;j<=20;j++){
   const a=j%20*PI/10,w=.53+.085*r(),end=2.55+.55*r()
   rings.push([-end-r()*.17,-1.46,0,1.51,end+r()*.27].map(u=>{
    const y=h(u)+.41
    return [[w*sin(a),y+w*cos(a),u],[.33*sin(a),y+.31*cos(a),u]]
   }))
  }
  for(let j=1;j<=20;j++){
   const a=rings[j-1],c=rings[j]
   for(let k=1;k<=4;k++){
    b.face('bark',j%4?0x69422e:0x493723,a[k-1][0],c[k-1][0],c[k][0],a[k][0],.83+.31*r())
    b.face('plain',0x24170f,a[k-1][1],a[k][1],c[k][1],c[k-1][1])
   }
   for(const k of [0,4]){
    const [p,q]=k?[a,c]:[c,a]
    b.face('oak',j%5?0xb28253:0x725131,p[k][0],q[k][0],q[k][1],p[k][1])
   }
   if(j%3===1)b.tube('oak',0x58402b,[a[2][0],a[2][0].map((v,i)=>v+[.32*sin(j*.314),.45*cos(j*.314),.6][i])],u=>.13-.077*u,7)
  }
 }
 const o=m.finish(palette)
 o.position.set(bird.x,0,bird.z)
 return o
}
// One clump of curled leaves or snow crust, carried along the lip.
function leaves(palette,snow){
 const m=new Mason(),r=seeded(246)
 for(let i=0;i<21;i++){
  const b=m.at(r()-.5,r()*.31,r()*.68-.34,r()*6.28)
  const c=snow?0xe3eff7:[0xef9638,0xba3921,0xf6c654,0x914b23][i%4]
  for(const s of [-1,1])b.face('plain',c,[0,0,-.14],[s*.084,.064,.01],[.014,r()*.21,.16],[0,.048,0])
 }
 return m.finish(palette)
}
// The same drop layout and motion as the mayflies over the history stones.
// Park the clouds by real quayside lamps, or by the two old lights on the bank.
function evening(root,g){
 const r=seeded(519),n=2500,at=new Float32Array(n*3),seed=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const a=r()*6.28,d=r()**1.6*6
  at.set([d*sin(a),r()*4.4,d*cos(a)],i*3)
  seed.set([r(),r(),r(),r()],i*4)
 }
 const u={k:{value:1},t:{value:0},power:{value:.21},haze:{value:.026},screen:{value:900},tint:{value:new T.Color(0xffbf69)}}
 const swarm=new T.Mesh(drops(at,seed),swarmMaterial(u,4.4,-.19,.48,.92))
 swarm.frustumCulled=false;swarm.renderOrder=904
 const sample=swarm.clone()
 sample.geometry=swarm.geometry.clone()
 warmLayout(root,sample)
 const clouds=Array.from({length:4},()=>{const c=swarm.clone();root.add(c);return c})
 return (q,t,bank)=>{
  const on=swarming(g.w)&&(!hatchDay(g.w)||remembered(g.p,'lasthatch'))
  const lamps=on&&(bank||g.hatchLamps)
  u.t.value=t
  for(let i=0;i<4;i++){
   const c=clouds[i],p=lamps?.[i%lamps.length]
   c.visible=!!p&&range(q,p)<94
   if(c.visible){
    c.position.set(p.x,p.y-2.2,p.z)
    c.rotation.y=i*2.33
   }
  }
 }
}
function wake(palette){
 const m=new Mason()
 for(let j=0;j<2;j++){
  const f=j?1:-1
  m.tube('lit',0x91f7fe,[[0,0,-.52],[.042*f,.036,.02],[0,0,.52]],.027,5)
  m.tube('glass',0x85f4d4,[[f*.91,0,-.55],[f*.94,.05,.55]],.024,4)
 }
 return m.finish(palette)
}
function shore(chart,palette){
 const m=new Mason(),lights=[]
 for(const x of [-8,7]){
  const z=x>0?15:18,y=chart.height(fly.x+x,fly.z+z)
  m.tube('oak',0x523628,[[x,y-.37,z],[x,y+1.4,z],[x+.12,y+2.44,z]],u=>.082-.04*u,7)
  m.tube('oak',0x9f7243,[[x-.11,y+2.27,z],[x+.75,y+2.38,z]],.044,6)
  m.lamp(x+.62,y+2.34,z,1.35)
  lights.push({x:fly.x+x+.62,z:fly.z+z,y:y+1.98})
 }
 const o=m.finish(palette)
 o.position.set(fly.x,0,fly.z)
 return {o,lights}
}
// Keep one draw per existing surface. Reuse the interleaved stock layout
// and bend just the positions as the wave travels across uneven ground.
function train(root,model,count){
 const parts=model.children.map(o=>{
  const source=o.geometry,vertices=source.attributes.position,n=vertices.count
  const stride=vertices.data.stride,base=vertices.data.array
  const data=new T.InterleavedBuffer(new Float32Array(count*base.length),stride)
  const geo=new T.BufferGeometry(),idx=source.index.array,list=new Uint16Array(count*idx.length)
  for(let j=0;j<count;j++){
   data.array.set(base,j*base.length)
   for(let i=0;i<idx.length;i++)list[j*idx.length+i]=idx[i]+n*j
  }
  geo.setIndex(new T.BufferAttribute(list,1))
  for(const [name,a] of Object.entries(source.attributes))geo.setAttribute(name,new T.InterleavedBufferAttribute(data,a.itemSize,a.offset))
  const mesh=new T.Mesh(geo,o.material)
  mesh.frustumCulled=false;mesh.visible=false;root.add(mesh)
  return {mesh,base,data,stride}
 })
 return {
  show(on){
   for(const {mesh,data} of parts){
    mesh.visible=!!on
    if(on)data.needsUpdate=true
   }
  },
  place(j,x,y,z,s,c,scale=1){
   for(const {base,data,stride} of parts){
    const a=data.array,b=j*base.length
    for(let i=0;i<base.length;i+=stride){
     a[b+i]=x+base[i]*c+base[i+2]*s
     a[b+i+1]=y+base[i+1]*scale
     a[b+i+2]=z-base[i]*s+base[i+2]*c
    }
   }
  }
 }
}
// Freeze the folded nymph on the ash. Open the seam over her shoulders
// and keep only the brittle, translucent skin after emergence.
function cast(palette){
 const body=makeBeast('lasthatch')
 body.update(0,0,0,{stage:0},150)
 body.group.updateMatrixWorld(true)
 const g=body.mesh.geometry,o=new T.BufferGeometry(),n=g.attributes.position.count
 const at=new T.Vector3(),xyz=[],rgb=[]
 for(let i=0;i<n;i++){
  body.mesh.getVertexPosition(i,at)
  if(at.y>1.83&&abs(at.z)<1.3)at.x+=Math.sign(at.x)*.22
  xyz.push(at.x,at.y,at.z)
  const f=.66+.18*sin(at.z*18)+.1*at.y
  rgb.push(.69*f,.33*f,.085*f)
 }
 o.setIndex(g.index.clone())
 o.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 o.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 o.computeVertexNormals()
 body.dispose()
 const mesh=new T.Mesh(o,palette.glass)
 mesh.scale.setScalar(.8)
 return mesh
}
export function wingSigns(root,chart,g,palette){
 const flies=evening(root,g),lips=[]
 let logs,bank,skin,answer,beat=0,knock=0,rows
 function add(o){root.add(o);o.visible=false;return o}
 return (q,v,t,snow)=>{
  const here=range(q,bird),near=range(q,fly)<155&&wildGround(v,fly)
  flies(q,t,near&&bank?.lights)
  const safe=here<295&&wildGround(v,bird)
  if(safe&&here<160&&!logs)logs=add(timber(chart,palette))
  if(logs)logs.visible=safe&&here<155
  const e=safe&&v.tracks?.['den:reddrummer/0']
  if(safe&&!e?.target&&!remembered(g.p,'reddrummer')&&!(v.taken?.['den:reddrummer/0']>t)&&t>knock){
   const a=1-here/300
   g.shake?.(.082*a)
   for(const delay of [0,.54,.78])g.sound?.emit('knock',{v:(.64+.55*a)*(delay?.68:1),rate:.38+delay*.14,delay})
   knock=t+7.4
  }
  if(e?.wind&&e.aim&&beat!==e.launch){
   beat=e.launch;answer=e.aim
   const delay=max(0,beat-t)
   for(const d of [0,.24,.48,.67,.84,1])g.sound?.emit('knock',{at:e.aim,v:.53+d,rate:.62-d*.24,delay:d*delay})
  }
  if(!safe||t>beat+2.5)answer=null
  const winter=snow>.45?1:0
  if(safe&&here<105&&!lips[winter])lips[winter]=train(root,leaves(palette,winter),80)
  for(let i=0;i<2;i++)lips[i]?.show(answer&&i===winter)
  if(answer&&lips[winter]){
   const r=max(.74,(t-beat)*waveSpeed)
   for(let i=0;i<80;i++){
    const a=i*PI/40,x=answer.x+r*sin(a),z=answer.z+r*cos(a)
    const turn=a+.49*sin(t*17+i),h=t<beat?.1:.53
    lips[winter].place(i,x,chart.height(x,z)+.04+h*abs(sin(i*7+t*13)),z,sin(turn),cos(turn),t<beat?.4:1)
   }
  }
  if(near&&!bank){
   bank=shore(chart,palette);add(bank.o)
   rows=train(root,wake(palette),78)
  }
  if(!bank)return
  bank.o.visible=near
  const f=near&&v.tracks?.['den:lasthatch/0'],a=f?.wind&&f.aim
  rows.show(a)
  if(a)for(let i=0;i<78;i++){
   const j=Math.floor(i/26)-1,k=i%26
   if(!f.stage&&(j||k>=14)){
    rows.place(i,0,0,0,0,0,0)
    continue
   }
   const b=f.stage?a:f.origin,u=j*trailGap,v=k-(f.stage?12.5:.5),s=sin(a.yaw),c=cos(a.yaw)
   const x=b.x+u*c+v*s,z=b.z+u*s-v*c
   const lift=max(0,1-(f.launch-t))
   rows.place(i,x,max(0,chart.height(x,z))+.24+.112*sin(v*1.56-t*8),z,-s,c,1+lift*3)
  }
  const husk=near&&!v.felled?.[shellTree.id]&&(f?.shell||remembered(g.p,'lasthatch'))
  if(husk&&!skin&&beast('lasthatch').ready){
   skin=add(cast(palette))
   skin.position.set(shellTree.x-.8,chart.height(shellTree.x,shellTree.z)+3.65,shellTree.z)
  }
  if(skin){
   skin.visible=!!husk
   if(husk)skin.rotation.set(1.28,.96,.09*sin(t*1.47))
  }
 }
}
