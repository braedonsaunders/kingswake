import {dispose} from './boatwright.js'
import {newGround} from './newGround.js'
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {dens,remembered,wildGround} from '../shared/greatBeasts.js'
import {hollowLogs,waveSpeed,hatchTime,swarming,hatchDay,shellTree,threadYaw,trailGap} from '../shared/wingHunts.js'
import {Mason} from './portsMason.js'
import {makeBeast,beast} from './beasts.js'
import {single} from './props.js'
import {glowball} from './beacons.js'
import {drops} from './webgpu/imageDrops.js'
import {lampSwarm} from './webgpu/imageEcho.js'
import {warmLayout} from './webgpu/warmLayout.js'

const {sin,cos,abs,max,hypot,PI}=Math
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
 for(let i=0;i<14;i++){
  const b=m.at(r()-.5,r()*.19,r()*.68-.34,r()*6.28)
  const c=snow?0xe3eff7:[0xef9638,0xba3921,0xf6c654,0x914b23][i%4]
  for(const s of [-1,1])b.face('plain',c,[0,0,-.081],[s*.056,.041,.01],[.014,r()*.13,.117],[0,.048,0])
 }
 return m.finish(palette)
}
// Tangled bodies and pairs of folded wings. Each clump shares one draw.
// Keep the banks on the surveyed slope and the quay drifts on the paving.
function drift(palette){
 const m=new Mason(),r=seeded(317)
 for(let i=0;i<1350;i++){
  const a=r()*6.28,d=r()**.68,h=r()*(1-d)**2
  const x=.123+d*cos(a)*(.73+.2*sin(3*a)),z=.04+d*sin(a)*.49
  const b=m.at(x,.008+h*.195,z,6.28*r())
  const w=.02+.019*r(),k=.25+r()*.82
  b.face('plain',0x65412b,[-.004,0,-w*.44],[-.002,.002,w],[.002,.003,w],[.004,0,-w*.44])
  for(const s of [-1,1]){
   // Narrow at the hinge and swept back. The two wings fold together
   // over the abdomen as the fly settles.
   const span=s*w*(1.1-.51*k)
   const hinge=[0,.003,-.25*w],tip=[span,k*w,.68*w]
   const edge=[span*.55,k*w*.56,.67*w],front=[span*.72,k*w*.73,.08*w]
   const c=[0xffeec3,0xe4bc84,0xc7b7a0,0x967355][i%4]
   if(s>0)b.face('plain',c,hinge,edge,tip,front)
   else b.face('plain',c,hinge,front,tip,edge)
   if(i%2===0)b.face('plain',0x947142,[.0014,0,w*.89],[s*w*.31,.007,w*2.65],[-.0014,0,w*.89])
  }
 }
 const o=m.finish(palette)
 o.children[0].castShadow=false
 return o
}
function evening(root,g,palette){
 const r=seeded(519),n=2500,at=new Float32Array(n*3),seed=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const a=r()*6.28,d=r()**1.52*(i%9?1.69:4.9)
  at.set([d*sin(a),r(),d*cos(a)],i*3)
  seed.set([r(),r(),r(),r()],i*4)
 }
 const u={t:{value:0},screen:{value:900},tint:{value:new T.Color(0xffca7b)}}
 const swarm=new T.Mesh(drops(at,seed),lampSwarm(u))
 swarm.frustumCulled=false;swarm.renderOrder=904
 const sample=swarm.clone()
 sample.geometry=swarm.geometry.clone()
 warmLayout(root,sample)
 const pile=drift(palette)
 const clouds=Array.from({length:4},()=>{
  const c=swarm.clone(),drift=pile.clone()
  root.add(c,drift)
  return {c,drift}
 })
 return (q,t,bank)=>{
  const on=swarming(g.w)&&(!hatchDay(g.w)||remembered(g.p,'lasthatch'))
  const lamps=on&&(bank||g.hatchLamps)
  u.t.value=t
  let near=Infinity
  for(let i=0;i<4;i++){
   const {c,drift}=clouds[i],p=lamps?.length&&lamps[i%lamps.length]
   const d=p?range(q,p):Infinity
   near=Math.min(near,d)
   c.visible=d<110
   drift.visible=d<23&&i<lamps.length
   if(drift.visible){
    drift.position.copy(p.foot)
    drift.rotation.set(p.pitch||0,0,p.roll||0)
   }
   if(c.visible){
    c.position.set(p.x,p.y,p.z)
    c.rotation.y=i*2.33
   }
  }
  g.shadflies=near<3.8
 }
}
// Five fine strands per tail. The loose ones show the width of the
// cut. Both ends of every section share a point, even on steep banks.
function threads(root,palette,chart){
 const m=new Mason(),n=104
 for(let row=0;row<3;row++)for(let line=-2;line<=2;line++){
  const colour=!line?0xcafff7:abs(line)===1?0x61b7bf:0x579690
  for(let i=0;i<=n;i++){
   for(let side=0;side<4;side++){
    const k=m.vertex('fire',colour,[0,0,0],[0,1,0],0,0,1)
    if(i){
     const j=k+(side===3?-3:1)
     m.link('fire',k-4,j-4,k,j-4,j,k)
    }
   }
  }
 }
 const mesh=m.finish(palette).children[0]
 mesh.frustumCulled=false;mesh.visible=false;mesh.castShadow=false
 root.add(mesh)
 const pos=mesh.geometry.attributes.position,heights=new Float32Array(n+1)
 return (e,t)=>{
  const a=e?.wind&&e.aim
  mesh.visible=!!a
  if(!a)return
  const b=e.stage?a:e.origin,yaw=threadYaw(a,t),dx=sin(yaw),dz=-cos(yaw)
  const count=e.stage?3:1
  mesh.geometry.setDrawRange(0,count*5*n*24)
  let k=0
  for(let row=0;row<count;row++){
   const across=e.stage?(row-1)*trailGap:0,span=e.stage?26:14,start=e.stage?-13:-1
   const x=b.x-across*dz,z=b.z+across*dx
   for(let i=0;i<=n;i+=4){
    const u=start+i*span/n
    heights[i]=max(0,chart.height(x+dx*u,z+dz*u))
    if(i)for(let j=1;j<4;j++)heights[i-j]=heights[i]+(heights[i-4]-heights[i])*j/4
   }
   for(let line=-2;line<=2;line++)for(let i=0;i<=n;i++){
    const u=start+i*span/n,p=u*.84-t*4+row*1.61+line*.4
    const wave=sin(p*1.22)+.43*sin(3*p+t)
    const d=line*(e.stage?.395:.668)+.12*wave
    const h=heights[i]+.35+.113*sin(p+line)+.074*wave+.38*max(0,1-(e.launch-t)*2)
    const r=(line?.008:.031)*(a.still>t?1.5:1)*(.8+.38*sin(p*2.4))*(1+.58*sin(p*.67+line))
    const X=x+dx*u-d*dz,Z=z+dz*u+d*dx
    pos.setXYZ(k++,X+r*dz,h,Z-r*dx)
    pos.setXYZ(k++,X,h+r,Z)
    pos.setXYZ(k++,X-r*dz,h,Z+r*dx)
    pos.setXYZ(k++,X,h-r,Z)
   }
  }
  pos.data.needsUpdate=true
 }
}
function shore(chart,palette){
 const o=new T.Group(),lights=[]
 o.position.set(fly.x,0,fly.z)
 for(const dx of [-8,7]){
  const m=new Mason(),dz=dx>0?15:18,x=fly.x+dx,z=fly.z+dz
  m.tube('oak',0x523628,[[0,-.37,0],[0,1.4,0],[.12,2.44,0]],u=>.082-.04*u,7)
  m.tube('oak',0x9f7243,[[-.11,2.27,0],[.75,2.38,0]],.044,6)
  const post=m.finish(palette),lamp=single('shiplamp',{close:true})
  post.position.set(dx,0,dz)
  lamp.position.set(.62,1.665,0)
  lamp.scale.setScalar(1.35)
  const halo=glowball(0xffad43,2.8)
  halo.position.set(.62,1.98,0)
  halo.material.uniforms.power.value=.81
  post.add(lamp,halo)
  o.add(post)
  lights.push({x:x+.62,z,foot:{x,z},post})
 }
 // The shore can arrive before its survey. Seat each post and its drift
 // together again as soon as that patch of ground changes.
 function seat(){
  for(const p of lights){
   const {x,z}=p.foot,y=chart.height(x,z)
   if(y===p.post.position.y&&p.y!=null)continue
   p.post.position.y=y
   p.y=y+1.98
   p.foot.y=y+.013
   p.pitch=chart.height(x,z-.5)-chart.height(x,z+.5)
   p.roll=chart.height(x+.5,z)-chart.height(x-.5,z)
  }
 }
 return {o,lights,seat}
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
 body.update(0,0,0,{stage:0},90)
 body.group.updateMatrixWorld(true)
 // Use the already prepared wing film layout, including its UVs and
 // interleaved colours. The cast needs no skeleton after this one pose.
 const g=body.mesh.geometry,m=new Mason(),at=new T.Vector3()
 for(let i=0;i<g.attributes.position.count;i++){
  body.mesh.getVertexPosition(i,at)
  if(at.y>1.83&&abs(at.z)<1.3)at.x+=Math.sign(at.x)*.22
  const f=.88+.25*sin(at.z*18)+.13*at.y
  m.vertex('glass',0xffe9bc,at.toArray(),[0,1,0],0,0,f)
 }
 const index=g.index.array
 for(let i=0;i<index.length;i+=3)m.link('glass',index[i],index[i+1],index[i+2])
 body.dispose()
 const mesh=m.finish(palette).children[0]
 mesh.geometry.computeVertexNormals()
 // The sun catches the outer ridges. Keep the shadowed folds and
 // splits thin enough to see through, even in the last light.
 mesh.material=mesh.material.clone()
 mesh.material.opacity=.41
 mesh.material.roughness=.32
 const {normal,color}=mesh.geometry.attributes
 for(let i=0;i<normal.count;i++){
  const r=1+.96*abs(normal.getX(i))+.46*normal.getY(i)
  color.setXYZ(i,color.getX(i)*r,color.getY(i)*r,color.getZ(i)*r)
 }
 mesh.matrixAutoUpdate=true
 mesh.scale.setScalar(.8)
 return mesh
}
export function wingSigns(root,chart,g,palette){
 const came=newGround((chart.source||chart).country,120,500)
 const flies=evening(root,g,palette),lips=[]
 let logs,bank,skin,answer,beat=0,knock=0,rows,felt
 function add(o){root.add(o);o.visible=false;return o}
 return (q,v,t,snow)=>{
  const under=came()
  if(under){
   if(logs&&under(bird.x-64,bird.z-64,128)){dispose(logs);logs=null}
   if(skin&&under(shellTree.x,shellTree.z,0))skin.position.y=chart.height(shellTree.x,shellTree.z)+4.36
  }
  const here=range(q,bird),near=range(q,fly)<155&&wildGround(v,fly)
  const safe=here<295&&wildGround(v,bird)
  if(safe&&here<160&&!logs)logs=add(timber(chart,palette))
  if(logs)logs.visible=safe&&here<155
  const e=safe&&v.tracks?.['den:reddrummer/0']
  if(safe&&!e?.target&&!remembered(g.p,'reddrummer')&&!(v.taken?.['den:reddrummer/0']>t)&&t>knock){
   const a=1-here/300
   g.shake?.(.082*a)
   for(const delay of [0,.54,1.08,1.32])g.sound?.emit('knock',{v:(.64+.55*a)*(delay?.68:1),rate:.38+delay*.14,delay})
   knock=t+7.4
  }
  if(e?.wind&&e.aim&&beat!==e.launch){
   beat=e.launch;answer=e.aim
   const delay=max(0,beat-t)
   for(const d of [0,.24,.48,.67,.84,1])g.sound?.emit('knock',{at:e.aim,v:.53+d,rate:.62-d*.24,delay:d*delay})
  }
  if(!safe||t>beat+2.5||!e?.hp)answer=null
  if(answer&&beat!==felt&&t>=beat+range(q,answer)/waveSpeed){
   felt=beat
   g.shake?.(.27*max(0,1-range(q,answer)/26))
  }
  const winter=snow>.45?1:0
  if(safe&&here<105&&!lips[winter])lips[winter]=train(root,leaves(palette,winter),80)
  for(let i=0;i<2;i++)lips[i]?.show(answer&&i===winter)
  if(answer&&lips[winter]){
   const r=max(1.42,(t-beat)*waveSpeed)
   for(let i=0;i<80;i++){
    const a=i*PI/40,x=answer.x+r*sin(a),z=answer.z+r*cos(a)
    const turn=a+.49*sin(t*17+i),h=t<beat?.1:.53
    lips[winter].place(i,x,chart.height(x,z)+.04+h*abs(sin(i*7+t*13)),z,sin(turn),cos(turn),t<beat?.4:1)
   }
  }
  if(near&&!bank){
   bank=shore(chart,palette);add(bank.o)
   rows=threads(root,palette,chart)
  }
  if(near)bank.seat()
  flies(q,t,near&&bank?.lights)
  if(!bank)return
  bank.o.visible=near
  const f=near&&v.tracks?.['den:lasthatch/0']
  rows(f,t)
  const husk=near&&!v.felled?.[shellTree.id]&&(f?.shell||remembered(g.p,'lasthatch'))
  if(near&&!skin&&beast('lasthatch').ready){
   skin=add(cast(palette))
   skin.position.set(shellTree.x-.32,chart.height(shellTree.x,shellTree.z)+4.36,shellTree.z)
  }
  if(skin){
   skin.visible=!!husk
   if(husk){
    skin.rotation.set(1.38,-PI/2,.09*sin(t*1.47),'YXZ')
    const dusk=max(0,1-abs(hatchTime(g.w))/202)
    skin.material.emissive.setRGB(.16,.094,.032).multiplyScalar(dusk)
    skin.material.color.setRGB(1+dusk*.86,1+dusk*.67,1+dusk*.45)
   }
  }
 }
}
