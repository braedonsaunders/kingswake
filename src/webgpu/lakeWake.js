import * as T from 'three/webgpu'
import {instanceIndex,positionGeometry,smoothstep,mix,float,uniform,attribute,Fn,mat3,modelViewMatrix,varying,varyingProperty,vec2,vec3,vec4} from 'three/tsl'
import {seeded} from '../../shared/rules.js'
import {moving} from './land.js'
import {painted} from './water.js'
import {noise} from './lightField.js'
import {cloud} from './waterSpray.js'
import {plainly,vouched} from './lightPlain.js'

const {sin,cos,abs,min,max}=Math

// A rising face hitting the stem forces water up over the planks.
// Measure the closing speed along the actual course, so running with
// the same wave gives a much smaller splash than meeting it head on.
export function bowStrike(wave,x,z,yaw,speed,length,t){
 if(!wave||abs(speed)<.32)return 0
 const dx=sin(yaw),dz=-cos(yaw),stem=length*.44
 x+=dx*stem;z+=dz*stem
 const h=wave(x,z,t),ahead=wave(x+dx*speed*.18,z+dz*speed*.18,t+.18)
 return min(1,max(0,(ahead-h-.064)*3.1))*min(1,abs(speed)*.32)
}

// The tide mark stays on the timber as she rolls. A breaking wave
// darkens the foredeck for longer than the spray hangs in the air.
export function tideMark(p,half){
 const grain=p.z.mul(4.6).add(p.x.mul(3.3)).sin().mul(.032)
 return {spray:smoothstep(-.24,.69,p.z.div(half.negate()).add(grain)),
  tide:smoothstep(.06,.36,p.y.add(grain,p.z.mul(1.3).sin().mul(.037))).oneMinus()}
}
export function wetBoards(m,spray,half=1){
 const base=m.kw||{},mark=tideMark(positionGeometry,float(half)),known=vouched(base)
 const crest=spray?uniform(0).onFrameUpdate(()=>spray.wet).mul(mark.spray):mark.tide
 const band=base.tide?crest.mul(base.tide):crest
 m.kw={...base,key:(base.key||'wood')+(spray?' spray':' waterline'),
  colour:q=>(base.colour?.(q)??q.colour).mul(band.mul(-.38).add(1)),
  rough:q=>mix(base.rough?.(q)??q.rough,.23,band)}
 if(known)plainly(m.kw,{wet:{spray,half}},m.kw.colour,m.kw.rough)
 return m
}

export const scuppers=[-.683,-.525,-.351]

// A continuous skin over the lip, torn by the wind. The thin streams
// down the hull use the same skin and keep their centre until low down.
function spilling(k,clock,state){
 const pos=[],flow=[],index=[]
 function strip(side,t){
  const drain=t!==undefined,cols=drain?4:32,rows=16,start=pos.length/3
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const u=2*i/cols-1,s=drain?t+u*.107/k.half:-.89+.096*u
   pos.push(...k.outer(side,s,drain?.069:k.wall(s)-.042,drain?.137:.047))
   flow.push(u,j/rows,+drain,side)
   const v=start+j*(cols+1)+i
   if(i&&j)index.push(v-cols-2,v-cols-1,v,v,v-1,v-cols-2)
  }
 }
 for(const side of [-1,1]){
  strip(side)
  for(const t of scuppers)strip(side,t)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geometry.setAttribute('flow',new T.Float32BufferAttribute(flow,4))
 geometry.setIndex(index)
 const material=painted('Breaking water',{side:T.DoubleSide,forceSinglePass:true,transparent:true,depthWrite:false})
 const a=attribute('flow','vec4'),film=varyingProperty('vec4'),white=varyingProperty('float')
 material.positionNode=moving(clock,time=>{
  const base=positionGeometry,u=a.x,f=a.y,drain=a.z,e=a.w
  const gust=base.z.mul(4.1).add(base.x.mul(1.5),time.mul(Math.PI*440/256)).sin()
  const power=mix(state.x,state.y.mul(gust.mul(.45).add(.55)),drain)
  const crest=power.sqrt().mul(u.pow2().oneMinus(),gust.mul(.21).add(.84))
  const roll=f.mul(f).toVar(),rise=f.mul(f.mul(-1.72).add(2.64))
  const curl=vec3(roll.mul(e.negate(),.7).add(roll.mul(state.z,.29)),rise,f.mul(1.24)).mul(crest)
  const sluice=vec3(e.mul(f,.69,base.y.sqrt(),power.mul(.58).add(.52)),roll.mul(base.y.add(.21)).negate(),f.mul(.21).sub(u.mul(f,.051)))
  const p=base.add(mix(curl,sluice,drain)).toVar()
  const depth=modelViewMatrix.mul(vec4(p,1)).z.negate()
  const along=u.mul(mix(.68,.06,drain)).add(base.x.mul(.18),base.z.mul(.06))
  film.assign(vec4(along,f.mul(.54).sub(time.mul(115/256)),u,f))
  white.assign(power.mul(smoothstep(.4,1.9,depth)))
  return p
 })
 const drain=varying(a.z)
 material.outputNode=Fn(()=>{
  const t=film.w,u=film.z.abs(),uv=film.xy
  const thread=noise.sample(uv.mul(vec2(4,.65))).g.toVar()
  const ripple=noise.sample(uv.add(thread.mul(.048))).gb.toVar()
  const lace=thread.mul(.42).add(ripple.x.mul(.34),ripple.y.mul(.24))
  const need=mix(t.mul(.58).add(.16,u.pow2().mul(.22)),smoothstep(.4,.95,t).mul(.52).add(.11,u.pow2().mul(.14)),drain)
  const holes=smoothstep(need,need.add(.17),lace)
  const edge=smoothstep(.65,1,u).oneMinus().mul(smoothstep(.78,1,t).oneMinus())
  const tint=smoothstep(.38,.68,lace.add(thread.mul(.13)))
  const alpha=white.mul(edge,holes,tint.mul(.46).add(.34),mix(.69,.92,drain))
  alpha.lessThan(.004).discard()
  return vec4(mix(vec3(.076,.151,.153),vec3(.74,.85,.86),tint).mul(state.w),alpha)
 })()
 const sheet=new T.Mesh(geometry,material)
 sheet.name='Breaking water';sheet.frustumCulled=false;sheet.matrixAutoUpdate=false;sheet.renderOrder=-7
 return sheet
}

// The breaking lip starts at the actual gunwale. Water which made it
// over the rail takes a moment to find the scuppers in the waist.
export function greenWater(k){
 const random=seeded(327),sites=[],paths=[],seeds=[]
 for(const side of [-1,1]){
  for(let i=0;i<780;i++){
   const t=-.977+.179*random(),h=k.wall(t),p=k.outer(side,t,h,.055)
   const mist=i%6===0,flight=.77+random()*.47
   sites.push(...p,h)
   paths.push(-p[0]*(.38+random())+1.3*(random()-.5),4.905*flight*flight,flight*(2.75+random()*2.76),Math.round(256/flight)/256)
   seeds.push(random(),mist?.21+random()*.48:.006+random()**3*.018,+mist,0)
  }
  for(let i=0;i<168;i++){
   const t=scuppers[i%3]+(random()-.5)*.20/k.half,p=k.outer(side,t,.072,.132)
   const flight=Math.sqrt((p[1]+.34)/4.905)
   sites.push(...p,p[1]+.34)
   paths.push(side*flight*(.42+random()**2*.57),p[1]+.34,flight*(.28+random()*.41),Math.round(256/flight)/256)
   seeds.push(random(),.007+random()*.014,0,1)
  }
 }
 const geo=cloud(sites.length/4)
 for(const [name,list] of [['site',sites],['path',paths],['seed',seeds]])geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(list),4))
 const material=painted('Green water',{transparent:true,depthWrite:false})
 const clock={value:0},state=uniform(new T.Vector4()),alpha=varyingProperty('float')
 const site=attribute('site','vec4'),path=attribute('path','vec4'),seed=attribute('seed','vec4')
 material.positionNode=moving(clock,time=>{
  const mist=seed.z,drain=seed.w,f=path.w.mul(time).add(seed.x).fract().toVar()
  const slosh=time.mul(Math.PI*440/256).add(site.z.mul(3.8),site.x.mul(1.4)).sin().mul(.43).add(.67)
  const power=mix(state.x,state.y.mul(slosh),drain)
  const arc=path.y.mul(f,f.oneMinus()),wind=state.z.mul(f,f,mist.add(.4),drain.oneMinus())
  const p=site.xyz.add(vec3(path.x.mul(f).add(wind),arc.sub(site.w.mul(f)),path.z.mul(f))).toVar()
  const view=mat3(modelViewMatrix)
  const speed=view.mul(vec3(path.x.add(state.z.mul(f,2,mist.add(.4),drain.oneMinus())),path.y.mul(f.mul(-2).add(1)).sub(site.w),path.z))
  const axis=speed.xy.add(.001).normalize()
  const span=seed.y.mul(f.mul(mist).add(1))
  const trail=span.mul(mist.mul(.67).add(1)).add(speed.xy.length().mul(.032,drain.mul(.54).add(1),mist.oneMinus()))
  const offset=axis.mul(positionGeometry.y,trail).add(vec2(axis.y,axis.x.negate()).mul(positionGeometry.x,span))
  const depth=modelViewMatrix.mul(vec4(p,1)).z.negate()
  const split=mix(smoothstep(.02,.21,f),smoothstep(.38,.71,f),drain)
  alpha.assign(power.mul(mix(.65,.024,mist),split,smoothstep(.84,1,f).oneMinus(),smoothstep(.6,2.4,depth)))
  return p.add(vec3(offset,0).mul(view))
 })
 const q=varying(positionGeometry.xy.mul(2))
 material.outputNode=Fn(()=>{
  const a=q.dot(q).oneMinus().max(0).pow2().mul(alpha)
  a.lessThan(.003).discard()
  return vec4(vec3(.67,.78,.79).mul(state.w),a)
 })()
 const mesh=new T.Mesh(geo,material),sheet=spilling(k,clock,state)
 mesh.add(sheet)
 mesh.name='Green water';mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;mesh.renderOrder=-6
 let pressure=0,drain=0
 function update(t,dt,hit,cross,day,near){
  pressure=max(hit,pressure*Math.exp(-dt*3.6))
  drain+=(pressure-drain)*(1-Math.exp(-dt*(pressure>drain?2.4:.83)))
  mesh.visible=near&&max(pressure,drain)>.032
  clock.value=t%256
  state.value.set(pressure,drain,cross*1.37,.044+day*.83)
 }
 return {mesh,sheet,update}
}

// Write the plunge into both wake maps. The lake carries this foam on
// the displaced surface, with the same ripples and bubbles as a wake.
export function wreckWash(scene,frame){
 const count=16,geo=new T.InstancedBufferGeometry(),indices=[]
 const site=new T.BufferAttribute(new Float32Array(count*16),4).setUsage(T.DynamicDrawUsage)
 const fall=new T.BufferAttribute(new Float32Array(count*8),2).setUsage(T.DynamicDrawUsage)
 for(let i=0;i<count*4;i+=4)indices.push(i,i+1,i+2,i+2,i+1,i+3)
 geo.setAttribute('site',site);geo.setAttribute('fall',fall);geo.setIndex(indices);geo.instanceCount=2
 const m=painted('Wreck wash',{depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor})
 const a=attribute('site','vec4'),data=varying(attribute('fall','vec2')),point=varying(a.zw)
 const tile=frame.element(instanceIndex),uv=a.xy.sub(tile.xy).mul(tile.z),row=varying(uv.y)
 m.vertexNode=vec4(uv.x.mul(2),uv.y.negate().add(.5).sub(instanceIndex.toFloat()),0,1)
 m.outputNode=Fn(()=>{
  row.abs().greaterThan(.5).discard()
  const age=data.x,late=smoothstep(17,23,age),seed=data.y
  const drift=point.mul(.48).add(seed,vec2(age.mul(.016),age.mul(-.026)))
  const curl=noise.sample(drift.mul(.44)).level(0).gb.sub(.5).toVar()
  const rough=noise.sample(drift.add(curl.mul(.13))).level(0).gb.toVar()
  // The side that went under first churns longer. Break the lip up
  // before it reaches the rim of the patch in the wake atlas.
  const p=point.add(curl.mul(.52)),r=p.length()
  const bias=point.x.mul(.43).add(point.y.mul(.22))
  const broken=smoothstep(.26,.69,rough.x.add(curl.y.mul(.57),bias))
  const fade=smoothstep(.86,1,point.x.abs().max(point.y.abs())).oneMinus()
  const ring=age.sub(20).mul(.133).add(.21).clamp(.2,.78)
  const lip=smoothstep(.015,.28,r.sub(ring).abs()).oneMinus()
  const churn=smoothstep(.2,.91,r).oneMinus().mul(late)
  const pressure=smoothstep(2,19,age).mul(smoothstep(24,40,age).oneMinus())
  const foam=lip.mul(.51).add(churn.mul(.66)).mul(rough.y.add(.42),broken.mul(.89).add(.18),pressure,fade)
  return vec4(foam,curl.mul(foam,.39),0)
 })()
 const mesh=new T.Mesh(geo,m)
 mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh)
 let n=0
 function pass(q,age,h){
  if(n>=count*4||age<=2||age>=40)return
  const late=T.MathUtils.smoothstep(age,14,24),b=h.B*(.85+.82*late),l=h.L*(.71-.29*late)
  const u=sin(q.yaw),v=cos(q.yaw)
  for(const i of [-1,1])for(const j of [-1,1]){
   site.setXYZW(n,q.x+v*i*b-u*j*l,q.z+u*i*b+v*j*l,i,j)
   fall.setXY(n++,age,(abs(q.id)%137)*.17)
  }
 }
 function flush(ox,oz){
  mesh.visible=!!n
  if(!n)return false
  for(let i=0;i<n;i++){site.array[i*4]-=ox;site.array[i*4+1]-=oz}
  for(const a of [site,fall]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
  geo.setDrawRange(0,n/4*6);n=0
  return true
 }
 return {pass,flush}
}
