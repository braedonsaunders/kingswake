import {If,abs,add,clamp,dot,float,length,max,mix,mod,mul,positionView,property,smoothstep,sub,vec3} from 'three/tsl'
import {uniform,texture as scan} from 'three/tsl'
import {anchored} from './webgpu/land.js'
import {earthMaps,soilStart} from './earth.js'
import * as T from 'three'
import {directions,stones} from './rockMesh.js'
import {nextTask} from './landing.js'
import {geologyFields} from './geologyFields.js'

const side=512
function texture(bytes) {
  const map = new T.DataTexture(new Uint8Array(bytes.buffer), side, side)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = T.LinearFilter
  map.minFilter = T.LinearMipmapLinearFilter
  map.generateMipmaps = map.needsUpdate = true
  return map
}

// Two immutable fields, for the banks and for every loose stone. Bake
// during the title screen, outside the draw loop, and transfer ownership
// of the pixel buffers without copying. Headless mesh tests use the same
// generator synchronously if no Worker is available.
let maps,ready
function install([rock,grain]){
 if(maps)return
 maps={joints:{value:texture(rock)},minerals:{value:texture(grain)}}
}
export function warmStone(quality){
 if(maps||typeof Worker==='undefined')return
 return ready??=new Promise(resolve=>{
  let worker
  const done=()=>{worker?.terminate();resolve()}
  try{
   worker=new Worker(new URL('./geologyWorker.js',import.meta.url),{type:'module'})
   // Let the shaders use the fields immediately. If Play beats the
   // worker to a stone, the synchronous generator makes the same mesh.
   worker.onmessage=event=>{
    install(event.data)
    resolve()
    if(!quality)return done()
    worker.onmessage=e=>{stones(e.data);done()}
    nextTask().then(()=>worker.postMessage(directions(quality==='low'?8:14))).catch(done)
   }
   worker.onerror=done
  }catch{done()}
 })
}
export function stoneMaps(){
 if(!maps)install(geologyFields())
 return maps
}

function projectStone(map,p,w){
 return scan(map,p.zy).mul(w.x).add(scan(map,p.xz).mul(w.y),scan(map,p.xy).mul(w.z))
}
function stratum(q,w,gradient){
 const {joints}=stoneMaps(),map=joints.value
 const x=scan(map,q.zy),y=scan(map,q.xz),z=scan(map,q.xy)
 gradient.assign(vec3(0,x.b.sub(.502),x.r.sub(.502)).mul(w.x)
  .add(vec3(y.r.sub(.502),0,y.b.sub(.502)).mul(w.y),vec3(z.r.sub(.502),z.b.sub(.502),0).mul(w.z)))
 return x.mul(w.x).add(y.mul(w.y),z.mul(w.z))
}

export function granite(damage){
 const maps=stoneMaps(),minerals=maps.minerals.value,joints=maps.joints.value
 const strikeDamage=uniform(damage),slope=property('vec3'),roughness=property('float')
 earthMaps()
 const colour=({at,normal:landN})=>{
  const {origin,near:p}=anchored(at)
  const sample=scale=>p.mul(scale).add(origin.mul(scale).fract())
  const weights=landN.mul(landN).toVar()
  weights.mulAssign(weights)
  weights.divAssign(max(dot(weights,vec3(1)),0.001))
  const turn=p=>vec3(p.x.sub(p.y.mul(.19)).add(p.z.mul(.17)),p.y.add(p.x.mul(.238)).sub(p.z.mul(.208)),p.z.add(p.y.mul(.26)).sub(p.x.mul(.22))).toVar()
  const strike=turn(p),base=turn(origin)
  const layers=scale=>strike.mul(scale).add(base.mul(scale).fract())
  const cloud=projectStone(minerals,layers(vec3(.034,.049,.034)),weights).toVar()
  strike.addAssign(vec3(mul(.78,cloud.r),mul(.68,cloud.r).add(mul(.19,cloud.a)),mul(.74,cloud.r)))
  const bedSlope=property('vec3')
  const fineSlope=property('vec3')
  const bed=stratum(layers(vec3(.046,.056,.046)),weights,bedSlope).toVar()
  const rock=stratum(layers(vec3(.17,.237,.17)).add(.63),weights,fineSlope).toVar()
  // Cross-cutting steep faults break the inclined bedding into stacks.
  const faultLine=(strike,p)=>vec3(strike.x.sub(mul(.36,p.y)),p.y.add(mul(.1,p.z)),strike.z.add(mul(.21,p.y))).mul(vec3(.071,.018,.071))
  const fault=projectStone(joints,faultLine(strike,p).add(faultLine(base,origin).fract(),.32),weights).toVar()
  const crack=sub(1,smoothstep(.12,.43,fault.g.add(mul(.12,rock.g.sub(.5))))).toVar()
  const stoneSlope=mul(.78,bedSlope).add(mul(.31,fineSlope)).toVar()
  const grit=projectStone(minerals,sample(.63),weights).toVar()
  const grain=grit.b.sub(.5).toVar()
  const coarse=grit.a.sub(.5).toVar()
  const oxide=smoothstep(.26,.76,mul(.52,cloud.r).add(mul(.33,bed.a)).add(mul(.15,rock.a))).toVar()
  const lamina=smoothstep(.25,.72,cloud.a.mul(.47).add(rock.a.mul(.34)).add(grit.a.mul(.19))).toVar()
  const mica=smoothstep(.51,.7,grit.g.mul(.61).add(grit.b.mul(.39))).toVar()
  const felsic=smoothstep(.53,.72,cloud.a.mul(.47).add(grit.a.mul(.3)).add(rock.a.mul(.23))).toVar()
  const seam=sub(1,smoothstep(.004,.031,abs(rock.a.sub(.626).add(mul(.045,grain))))).mul(smoothstep(.38,.66,cloud.r)).toVar()
  const granite=mix(vec3(.115,.132,.158),vec3(.323,.272,.227),oxide).toVar()
  granite.mulAssign(add(.69,mul(.5,lamina)).add(mul(.29,grain)).sub(mul(.24,mica)))
  granite.addAssign(vec3(.18,.152,.125).mul(seam.add(felsic).add(mul(.46,smoothstep(.77,.94,grit.b)))))
  const rockRelief=mul(.0045,grit.a).add(mul(.0015,grit.g)).add(mul(.00085,grain)).toVar()
  const faces=add(.13,mul(1.64,bed.g)).mul(add(.58,mul(.78,rock.g))).mul(add(.81,mul(.37,fault.g)).sub(mul(.42,crack).mul(smoothstep(.22,.74,bed.a)))).toVar()
  const wetLine=p.y.add(mul(.155,grit.r.sub(.5))).add(mul(.23,rock.a.sub(.5))).toVar()
  const film=sub(1,smoothstep(.025,.37,wetLine)).toVar()
  const seepage=smoothstep(.54,.71,fault.a.add(mul(.06,grain))).mul(smoothstep(.16,.55,sub(.86,bed.g))).mul(sub(1,smoothstep(.43,3.91,wetLine))).mul(sub(1,smoothstep(.23,.61,abs(landN.y)))).toVar()
  const damp=max(film,mul(.73,seepage)).toVar()
  const colony=float(1).mul(smoothstep(.25,.52,wetLine)).mul(smoothstep(.512,.69,mul(.33,cloud.r).add(mul(.36,rock.a)).add(mul(.31,bed.a)).add(landN.y.mul(.06)))).toVar()
  const lace=mul(.54,grit.r).add(mul(.33,grit.g)).add(mul(.13,grit.b)).toVar()
  const lichen=colony.mul(smoothstep(.511,.628,lace.add(mul(.12,grain)))).toVar()
  const patina=mix(vec3(.077,.12,.049),vec3(.391,.396,.209),smoothstep(.53,.734,lace)).toVar()
  patina.mulAssign(add(.94,mul(.42,grain)).add(mul(.64,coarse)))
  granite.assign(mix(granite,patina,mul(.86,lichen)))
  granite.mulAssign(faces)
  const relief=rockRelief.toVar()

  const chips=projectStone(joints,sample(vec3(.78,1.05,.78)).add(.71),weights).toVar()
  const crystal=projectStone(minerals,sample(2.51),weights).toVar()
  const vein=sub(1,smoothstep(.006,.057,abs(grit.a.sub(.57).add(mul(.08,crystal.a.sub(.5)))))).toVar()
  const quartz=smoothstep(.48,.78,crystal.b.mul(.4).add(crystal.g.mul(.42)).add(chips.a.mul(.18))).toVar()
  granite.addAssign(vec3(.164,.153,.132).mul(quartz.add(vein.mul(smoothstep(.42,.7,chips.a)))))
  granite.mulAssign(add(.32,mul(1.23,chips.g)).mul(add(.67,mul(.6,crystal.b))))
  relief.addAssign(mul(.0008,crystal.g).add(mul(.002,chips.g)))
  If(strikeDamage.greaterThan(0),()=>{
   const cleft=projectStone(joints,sample(vec3(.29,.36,.32)).add(.43),weights).toVar()
   const width=smoothstep(.03,.91,strikeDamage).toVar()
   const split=sub(1,smoothstep(add(.16,width.mul(.24)),add(.24,width.mul(.26)),cleft.g.add(mul(.21,rock.a.sub(.5))))).toVar()
   const broken=smoothstep(sub(.62,width.mul(.54)),sub(.75,width.mul(.54)),grit.r).toVar()
   const core=split.mul(broken).toVar()
   granite.mulAssign(sub(1,mul(.92,core)))
   granite.addAssign(vec3(.206,.121,.047).mul(smoothstep(.55,.76,cleft.g)).mul(broken))
   relief.subAssign(mul(.04,core))
  })
  // Colour and grain come from the scan. The procedural strata tint it
  // and carry the fractures.
  const worth=dot(granite,vec3(.2126,.7152,.0722)).toVar()
  const strain=clamp(granite.div(max(.02,worth)),.62,1.45).mul(add(.5,mul(2.2,smoothstep(.01,.42,worth)))).toVar()
  const q=p.add(mod(origin,48)).toVar()
  const {face,soilEnd,soilC,soilN,soilR}=soilStart(q.xz,length(positionView))
  const mossy=smoothstep(.45,.95,landN.y.add(mul(.5,cloud.r.sub(.5)))).mul(smoothstep(.4,.62,cloud.a)).toVar()
  face(8,q,landN,sub(1,mul(.8,mossy)),mix(vec3(.98,1.3,2.05),vec3(.78,1.17,2.1),smoothstep(.35,.65,cloud.b)).mul(strain))
  face(9,q,landN,mossy,vec3(.85,.95,.78).mul(strain))
  soilEnd()
  const tilt=stoneSlope.mul(.58),normal=landN.sub(tilt.sub(landN.mul(landN.dot(tilt)))).normalize()
  const dx=p.dFdx(),dy=p.dFdy(),r1=dy.cross(normal),r2=normal.cross(dx),det=dx.dot(r1)
  const grad=r1.mul(relief.dFdx()).add(r2.mul(relief.dFdy())).mul(det.sign())
  const b=normal.sub(grad.div(det.abs().max(grad.length().mul(3.8)).max(.0000001))).normalize()
  slope.assign(b.add(soilN.mul(1.1)).normalize())
  roughness.assign(mix(soilR.mul(1.15).clamp(.3,1),mix(.29,.18,film),damp))
  return soilC.mul(damp.mul(.5).oneMinus())
 }
 return {key:'granite',colour,bump:()=>slope,rough:()=>roughness}
}
