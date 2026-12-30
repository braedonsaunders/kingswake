import {warmLayout} from './webgpu/warmLayout.js'
import * as T from 'three/webgpu'
import {Fn,vec2,vec4,attribute,positionGeometry,positionPrevious,uniform,uv,mix,smoothstep,varying,cameraPosition,cameraWorldMatrix} from 'three/tsl'

function hash(p){
 const h=p.mul(vec2(.1031,.113)).fract(),q=h.add(h.dot(h.yx.add(33.33)))
 return q.x.add(q.y).mul(q.x).fract()
}
function noise(p){
 const i=p.floor(),f=p.fract(),w=f.mul(f,f.mul(-2).add(3))
 return mix(mix(hash(i),hash(i.add(vec2(1,0))),w.x),mix(hash(i.add(vec2(0,1))),hash(i.add(1)),w.x),w.y)
}

// What wheels and hooves throw up: dust off a dry road, snow, or spray from a
// puddle. One batch of soft puffs for everything that drives, each of them left
// in the air where it was thrown.
const {min,max,random}=Math,room=160
export function rideDust(scene){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage),hue=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('hue',hue);g.instanceCount=0
 const last=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('last',last)
 const day=uniform(1),m=new T.MeshBasicNodeMaterial({name:'Ride dust',transparent:true,depthWrite:false,fog:false})
 const at=attribute('site','vec4'),k=attribute('hue','vec4'),a=k.a.mul(41),point=uv().mul(2).sub(1)
 const p=varying(vec2(point.x.mul(a.cos()).sub(point.y.mul(a.sin())),point.x.mul(a.sin()).add(point.y.mul(a.cos()))))
 const corner=cameraWorldMatrix.mul(vec4(positionGeometry.xy,0,0)).xyz
 const centre=v=>v.xyz.add(corner.mul(v.w,2))
 m.positionNode=Fn(()=>{
  positionPrevious.assign(centre(attribute('last','vec4')))
  return centre(at)
 })()
 m.outputNode=Fn(()=>{
  const r=p.dot(p),s=k.a.mul(17).fract()
  const b=noise(p.mul(1.9).add(s.mul(37))).mul(.6).add(noise(p.mul(4.3).add(s.mul(11))).mul(.4))
  const a=smoothstep(0,1,r.add(b.sub(.5).mul(.9))).oneMinus()
   .mul(smoothstep(.5,1,r).oneMinus(),k.a.fract(),smoothstep(.7,2.6,at.xyz.distance(cameraPosition)))
  a.lessThan(.004).discard()
  return vec4(k.rgb.mul(b.mul(.4).add(.78),mix(.035,1,day)),a)
 })()
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='Ride dust';scene.add(mesh)
 warmLayout(scene,new T.Mesh(g.clone(),m))
 const puffs=[]
 return {
  // tone: linear colour. a: how thick, 0 to 1. r: how big it gets.
  puff(x,y,z,vx,vz,tone,a,r=.8,rise=.5,spray=false){if(puffs.length>=room)puffs.shift();puffs.push({x,y,z,vx,vz,vy:rise*(.6+.8*random()),tone,a,r:r*(.7+.6*random()),s:Math.floor(random()*97),t:0,spray,life:spray?.36+.27*random():.9+.9*random()})},
  update(dt,light){
   day.value=min(1,max(0,light));let n=0
   for(const o of puffs){
    o.t+=dt/o.life;if(o.t>=1)continue
    const slow=Math.exp(-dt*2.4);o.vx*=slow;o.vz*=slow;o.vy=o.spray?o.vy-9.8*dt:o.vy*slow;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt
    const width=.12+o.r*Math.sqrt(o.t)
    if(o.index===undefined)last.setXYZW(n,o.x,o.y+.1,o.z,width)
    else last.copyAt(n,site,o.index)
    puffs[n]=o;o.index=n
    site.setXYZW(n,o.x,o.y+.1,o.z,width);hue.setXYZW(n,...o.tone,o.s+min(.98,o.a*min(1,o.t*9)*(1-o.t)**1.4));n++
   }
   puffs.length=n;g.instanceCount=n;mesh.visible=n>0;last.needsUpdate=site.needsUpdate=hue.needsUpdate=n>0
  }}
}
