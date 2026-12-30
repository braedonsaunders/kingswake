import * as T from 'three/webgpu'
import {cameraPosition,positionGeometry,cameraProjectionMatrix,cameraViewMatrix,modelWorldMatrix,screenCoordinate,screenSize,uniform,varying,attribute,varyingProperty,vec2,Fn,Loop,Break,uniformArray,vec4,mat3,If,length,step,max,smoothstep,add,mul,sub,dot,fract,abs,mix,normalize,vec3,reflect,saturate,pow,sin,clamp,exp} from 'three/tsl'
import {cloudSun,cloudBand,cloudAt} from './light.js'
import {projectCloud as cloudPoint} from './cloudShade.js'
import {inputs,painted} from './webgpu/water.js'
import {advect,course,obstacles} from './webgpu/lakeCurrent.js'
import {frothAt,reflections} from './webgpu/waterFoam.js'
import {skyLight} from './webgpu/waterSky.js'
import {warmLayout} from './webgpu/warmLayout.js'

// Water that is not the lake: ponds and lakes among the hills, rivers on
// their way down, and brooks. The bed is the ground itself, stained darker
// the deeper it lies, so this surface only has to be a mirror with a skin of
// foam where it runs fast.
function pondMaterial(u,quality,nearby){
 const detailed=nearby&&quality!=='low'
 const {time,energy,wind,pattern,driftUV,ripples,turbulence,clouds,gold,storm,day,lightDir,radiance,visibility,air}=inputs(u,'time energy wind pattern driftUV ripples turbulence clouds gold storm day lightDir radiance visibility air')
 // Shingle is placed with the ground cover. Only the nearest few
 // stones can show a standing wave or split the stream.
 if(detailed)u.riffles={value:Array.from({length:8},()=>new T.Vector4(0,0,0,0))}
 const stones=detailed&&uniformArray(u.riffles.value)
 const brookReach=uniform(quality==='low'?480:quality==='high'?1050:760)
 const {whitewater,suds}=frothAt(u),foot=obstacles(u)
 const {vault,weatherAt,densityFloor,cloudShade,cloudLight}=skyLight(u)
 const echoTrace=detailed&&reflections(u,quality==='high'?18:12)
 const run=varying(attribute('flow','vec4')),relative=varyingProperty('vec3')
 const pixel=vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
 const m=painted('Ponds and brooks',{transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 m.vertexNode=Fn(()=>{
  // Vertices are already relative to the tile. Subtract its origin
  // once so derivatives on the Mattawa keep the small ripples.
  relative.assign(positionGeometry.add(modelWorldMatrix.element(3).xyz.sub(cameraPosition)))
  const clip=cameraProjectionMatrix.mul(vec4(mat3(cameraViewMatrix).mul(relative),1)).toVar()
  // Bring the river in front of the coarser distant bank, never over a hill.
  const w=clip.w,near=w.sub(w.sub(50).max(0).mul(.022).min(46))
  If(w.greaterThan(1),()=>{clip.z.assign(cameraProjectionMatrix[3][2].div(near).sub(cameraProjectionMatrix[2][2]).mul(w))})
  return clip
 })()
 const brook=Fn(()=>{
  const p=relative.xz.toVar(),uv=p.add(pattern).toVar()
  const range=length(relative).toVar(),wide=run.w.toVar(),brook=step(wide,14).toVar()
  const eye=relative.negate().div(max(range,.001)).toVar()
  // A pond among trees hardly feels the wind. A big one does.
  const open=smoothstep(90,900,wide).toVar(),rough=add(.1,mul(.42,open)).mul(add(.45,mul(.55,energy))).mul(sub(1,brook.mul(.6))).toVar()
  // The wind turns the slope, never the sampling grid about the eye.
  const cross_=vec2(wind.y.negate(),wind.x).toVar(),q=uv.sub(driftUV).toVar()
  const a=ripples.sample(q.div(16).sub(vec2(.00390625,.07421875).mul(time))).rg.sub(.502).toVar(),b=ripples.sample(q.div(8).add(vec2(.02734375,-.08984375).mul(time))).ba.sub(.502).toVar()
  const s=a.mul(.34).add(b.mul(.2)).mul(rough).toVar()
  const patches=turbulence.sample(uv.div(64)).toVar()
  s.mulAssign(add(.35,mul(1.3,smoothstep(.35,.7,patches.r))))
  const slope=s.x.mul(cross_).add(s.y.mul(wind)).toVar()
  const race=foot(p).toVar(),torn=whitewater(p).toVar()
  const steep=max(run.z,torn.mul(.082)).toVar(),quick=length(run.xy).toVar()
  const speed=run.xy.mul(steep.mul(19).add(.64).min(3.7)).add(race.xy.mul(3)).toVar()
  const creek=brook.mul(smoothstep(.08,.52,quick)).toVar()
  const crest=vec2(0).toVar()
  if(detailed)If(creek.greaterThan(.1).and(range.lessThan(12)),()=>{
   const across=vec2(run.y.negate(),run.x)
   Loop(8,({i})=>{
    const rock=stones.element(i).toVar()
    If(rock.w.lessThanEqual(0),()=>{Break()})
    const v=p.sub(rock.xy.sub(cameraPosition.xz)).div(rock.w)
    const along=dot(v,run.xy),side=dot(v,across)
    const distance=length(vec2(along.mul(.6),side)).sub(.62)
    const curl=smoothstep(.02,.52,distance.abs()).oneMinus()
    crest.x.assign(max(crest.x,curl))
    crest.y.assign(max(crest.y,smoothstep(.1,.69,side.abs().sub(along.mul(.29)).abs()).oneMinus().mul(smoothstep(0,.72,along),smoothstep(1,3.3,along).oneMinus())))
   })
   crest.mulAssign(smoothstep(6.7,10,range).oneMinus())
  })
  const breakage=smoothstep(.009,.087,steep).mul(mix(1,.17,creek)).max(crest.x.mul(.71).add(crest.y.mul(.4))).toVar()
  const fine=vec4(0).toVar()
  const lod=p.fwidth().length().mul(96).max(1).log2().toVar()
  If(quick.greaterThan(.01).and(range.lessThan(150)).or(breakage.greaterThan(0)).or(race.w.greaterThan(0)),()=>{
   const fade=smoothstep(32,150,range).oneMinus()
   fine.assign(advect(turbulence,uv,speed,time,.5,lod))
   slope.addAssign(fine.rg.sub(.5).mul(breakage.mul(.61).add(.23,race.w.mul(.78))).add(race.xy).mul(fade))
  })
  // Keep the glints moving downstream even in a sheltered cut.
  slope.addAssign(run.xy.mul(fine.b.sub(.5),creek,.096))
  const n=normalize(vec3(slope.x,1,slope.y)).toVar(),way=reflect(eye.negate(),n).toVar()
  way.y.assign(abs(way.y).add(.004))
  const facing=saturate(dot(eye,n)).toVar(),fresnel=add(.02,mul(.98,pow(facing.oneMinus(),5))).toVar()
  const mirror=vault(way).toVar()
  const heaven=cloudPoint(way).toVar()
  const weather=weatherAt(heaven).toVar(),mass=turbulence.sample(heaven.add(clouds)).level(1.6).r.sub(densityFloor(weather)).toVar()
  mirror.assign(mix(mirror,mix(cloudShade(),cloudLight(gold.mul(.79)),.7).mul(sub(.91,mul(.63,weather))),smoothstep(-.13,.24,mass).mul(.7).mul(smoothstep(.04,.238,way.y))))
  mirror.mulAssign(sub(1,storm.mul(.35)))
  // The wood on the far bank, upside down.
  const bearing=normalize(way.xz.add(vec2(.0001))).toVar()
  const spires=turbulence.sample(bearing.mul(2.3).add(.1)).r.mul(.6).add(turbulence.sample(bearing.mul(9)).g.mul(.4)).toVar()
  const height=add(7,mul(13,spires)).div(max(10,wide.mul(.42))).toVar(),lift=way.y.div(length(way.xz)).toVar()
  const wood=sub(1,smoothstep(height.mul(.82),height.mul(1.06).add(.02),lift)).toVar()
  mirror.assign(mix(mirror,mix(vec3(.034,.058,.03),vec3(.1,.07,.022),smoothstep(.45,.62,spires)).mul(add(.2,mul(.8,day))),wood.mul(.9)))
  if(detailed){
   If(range.lessThan(240),()=>{
    const seen=echoTrace(relative,way,fract(sin(dot(pixel,vec2(12.9898,78.233))).mul(43758.5453))).toVar()
    mirror.assign(mix(mirror,seen.rgb,seen.a.mul(sub(1,smoothstep(150,240,range)))))
   })
  }
  const sun=cloudSun(p,length(p),cloudAt.z).mul(mix(1,.35,brook)).mul(sub(1,mul(.7,storm))).toVar()
  // Tea-coloured with bark and peat, clearer and bluer where it is wide.
  // Looking straight down there is still a whole sky in every ripple.
  fresnel.addAssign(mul(.055,smoothstep(40,260,relative.y.negate())))
  const body=mix(vec3(.027,.0185,.0078),vec3(.0052,.0205,.0245),smoothstep(160,1500,wide)).toVar()
  body.mulAssign(mix(vec3(.084,.183,.291),vec3(1),day).mul(add(.5,mul(.6,sun))))
  const far=max(smoothstep(34,190,range),smoothstep(30,120,relative.y.negate()).mul(.92)).toVar()
  const clear=creek.mul(far.oneMinus())
  fresnel.assign(mix(fresnel,fresnel.mul(.7).add(.082),clear))
  const alpha=mix(clamp(fresnel.mul(1.02).add(.16,brook.mul(.15),clear.mul(-.19)),0,1),1,far).toVar()
  const colour=mirror.mul(vec3(.93,.96,1)).mul(fresnel).add(body.mul(max(0,alpha.sub(fresnel)))).div(alpha).toVar()
  const gloss=saturate(dot(n,normalize(eye.add(lightDir)))).toVar(),blur=smoothstep(12,160,range).toVar()
  sun.mulAssign(cloudBand.z)
  colour.addAssign(radiance.mul(pow(gloss,mix(1970,253,blur)).mul(mix(4,.5,blur)).add(pow(gloss,108).mul(.1))).mul(sun))
  If(breakage.greaterThan(.001).or(race.w.greaterThan(0)),()=>{
   // The hump is stationary. Flecks leave its lip and travel with
   // the two faster streams curling round either side of a pier.
   const phase=fract(time.mul(.5)),other=fract(phase.add(.5))
   const strands=smoothstep(.25,.71,fine.g.mul(.65).add(fine.b.mul(.35)))
   const amount=strands.mul(.73).add(patches.r.mul(.38)).mul(breakage).add(race.w.mul(.84),crest.x.mul(.14),crest.y.mul(.17))
   const lace=t=>suds(uv.sub(speed.mul(t,2)).add(fine.rg.mul(.22)).mul(5),vec2(0),amount)
   const foam=mix(lace(phase),lace(other),abs(phase.mul(2).sub(1))).mul(add(.44,mul(.71,fine.r)),smoothstep(150,550,range).mul(.5).oneMinus()).saturate().toVar()
   foam.mulAssign(mix(1,.54,creek))
   const white=vec3(.45,.51,.5).mul(day.mul(.87).add(.13),n.y.mul(.73).add(.27)).add(radiance.mul(sun,.12))
   colour.assign(mix(colour,white,foam))
   alpha.assign(max(alpha,foam))
  })
  // The last few centimetres merge into the surface already drawn
  // below this reach. Keep the white water where the current enters.
  alpha.mulAssign(mix(.19,1,smoothstep(.01,.35,relative.y.add(cameraPosition.y).abs())))
  // A brook is lost among its own alders long before the hills are.
  alpha.mulAssign(sub(1,brook.mul(smoothstep(brookReach.mul(.45),brookReach,range))))
  const fog=range.mul(visibility).toVar()
  colour.assign(mix(colour,air,sub(1,exp(fog.negate().mul(fog)))))
  return vec4(colour,alpha)
 })
 m.outputNode=brook()
 return m
}
function mesh(geometry,material,x,z){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,0,z);m.updateMatrix();m.matrixAutoUpdate=false
 m.renderOrder=-9
 return m
}
function pack(points,flow,index){
 if(!index.length)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('flow',new T.Float32BufferAttribute(flow,4))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}

export function stillWater(scene,chart,uniforms,quality='balanced'){
 const country=(chart.source||chart).country
 if(!country)return Object.assign(()=>{},{stats:()=>({})})
 const material=pondMaterial(uniforms,quality,true)
 const distant=quality==='low'?material:pondMaterial(uniforms,quality,false)
 // Past 240 m only the sky and the wooded bank can show. Leave the
 // changing colour and depth out of those tiles' bindings entirely.
 if(distant!==material){
  const sample=pack([0,0,0],[0,0,0,0],[0,0,0])
  warmLayout(scene,mesh(sample,material,0,0))
  warmLayout(scene,mesh(sample.clone(),distant,0,0))
 }
 const root=new T.Group();root.name='Inland waters';root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false;scene.add(root);root.updateMatrixWorld(true)
 const span=3072,reach=quality==='low'?5200:quality==='high'?11000:8000,near=quality==='low'?520:quality==='high'?1100:800
 const tiles=new Map(),big=[]
 const tile=(x,z)=>{
  const i=Math.floor(x/span),j=Math.floor(z/span),k=i+4096*j
  let t=tiles.get(k)
  if(!t)tiles.set(k,t={x:(i+.5)*span,z:(j+.5)*span,ponds:[],brooks:[],mesh:null,runs:null})
  return t
 }
 for(const w of country.waters){
  if(w.gone)continue
  const cx=(w.box[0]+w.box[2])/2,cz=(w.box[1]+w.box[3])/2,r=Math.hypot(w.box[2]-w.box[0],w.box[3]-w.box[1])/2
  if(r>1100)big.push({x:cx,z:cz,r,ponds:[w],brooks:[],mesh:null})
  else tile(cx,cz).ponds.push(w)
 }
 for(const s of country.streams){
  const p=s.points
  let from=0
  for(let i=1;i<s.levels.length;i++){
   const t=tile(p[2*i-2],p[2*i-1])
   if(i===s.levels.length-1||tile(p[2*i],p[2*i+1])!==t){t.brooks.push([s,from,i]);from=i}
  }
 }
 const all=[...tiles.values(),...big]
 function* ponds(t){
  const points=[],flow=[],index=[]
  for(const w of t.ponds){
   const base=points.length/3,flat=w.rings.map(p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push(new T.Vector2(p[i]-t.x,p[i+1]-t.z));return a})
   const wide=Math.sqrt(w.area)
   w.rings.forEach((p,r)=>{
    const L=w.levels?.[r],n=p.length/2
    for(let i=0;i<n;i++){
     let dx=0,dz=0,steep=0
     if(L){
      const a=(i+n-2)%n,b=(i+2)%n,l=Math.hypot(p[2*b]-p[2*a],p[2*b+1]-p[2*a+1])||1,fall=(L[a]-L[b])/l
      steep=Math.min(1,Math.abs(fall));dx=(p[2*b]-p[2*a])/l*Math.sign(fall);dz=(p[2*b+1]-p[2*a+1])/l*Math.sign(fall)
     }
     // Both banks of a flat reach must run the same way. In
     // particular the Mattawa has no level change in the survey.
     if(!steep&&(L||w.kind==='River'))[dx,dz]=course(p[2*i],p[2*i+1])
     points.push(p[2*i]-t.x,L?L[i]:w.level,p[2*i+1]-t.z);flow.push(dx,dz,steep,wide)
    }
   })
   for(const f of T.ShapeUtils.triangulateShape(flat[0],flat.slice(1)))index.push(base+f[0],base+f[1],base+f[2])
   yield
  }
  return pack(points,flow,index)
 }
 function* brooks(t){
  const points=[],flow=[],index=[]
  let n=0
  for(const [s,a,b] of t.brooks){
   const p=s.points
   for(let i=a;i<=b;i++){
    const u=Math.max(a,i-1),v=Math.min(b,i+1),l=Math.hypot(p[2*v]-p[2*u],p[2*v+1]-p[2*u+1])||1,dx=(p[2*v]-p[2*u])/l,dz=(p[2*v+1]-p[2*u+1])/l
    const steep=Math.min(1,Math.abs(s.levels[u]-s.levels[v])/l),sign=s.levels[0]<s.levels.at(-1)?-1:1,k=points.length/3,w=s.half*1.04+.12
    for(const e of [-1,1]){points.push(p[2*i]-t.x-dz*e*w,s.levels[i],p[2*i+1]-t.z+dx*e*w);flow.push(dx*sign,dz*sign,steep,2+s.half*2)}
    if(i>a)index.push(k-2,k,k-1,k-1,k,k+1)
   }
   if(++n%12===0)yield
  }
  return pack(points,flow,index)
 }
 const work=[]
 let px=Infinity,pz=Infinity,first=true
 function dress(m){
  if(distant===material)return
  const {center,radius}=m.geometry.boundingSphere
  // The next distance check can be 60 m away. Change the material
  // outside that margin in both directions to avoid a visible seam.
  const d=Math.hypot(m.position.x+center.x-px,m.position.z+center.z-pz)-radius
  m.material=d>300?distant:material
 }
 function drop(t,key){const m=t[key];if(m){root.remove(m);m.geometry.dispose()}t[key]=null}
 function update(camera){
  const {x,z}=camera.position
  if(Math.abs(x-px)+Math.abs(z-pz)>60){
   px=x;pz=z
   for(const m of root.children)dress(m)
   for(const t of all){
    const d=Math.hypot(t.x-x,t.z-z)-(t.r||span*.71)
    if(d<reach){if(!t.mesh&&!t.busy&&t.ponds.length){t.busy=true;work.push({t,key:'mesh',d,run:ponds(t)})}}
    else if(d>reach*1.15)drop(t,'mesh')
    if(d<near){if(!t.runs&&!t.on&&t.brooks.length){t.on=true;work.push({t,key:'runs',d:d-400,run:brooks(t)})}}
    else if(d>near*1.6)drop(t,'runs')
   }
   work.sort((a,b)=>b.d-a.d)
  }
  const until=performance.now()+(first?60:.7)
  first=false
  while(work.length&&performance.now()<until){
   const job=work[work.length-1],step=job.run.next()
   if(!step.done)continue
   work.pop()
   job.t[job.key==='mesh'?'busy':'on']=false
   if(!step.value||job.t[job.key])continue
   const m=mesh(step.value,material,job.t.x,job.t.z)
   dress(m)
   job.t[job.key]=m;root.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  }
 }
 update.stats=()=>({waiting:work.length,drawn:root.children.length})
 update.material=material
 return update
}
