import {Vector2} from 'three/webgpu'
import {If,vec2,vec3,mix,attribute,positionGeometry as p,positionView,positionViewDirection,normalView,
 uniform,atan,abs,step,smoothstep,max,cross,dot,normalize} from 'three/tsl'
import {fleck} from './imageNoise.js'

// A pulse travels over the metacarpals, past the wrist, and under the
// sleeve. Each surface uses its own coordinates, so it never slides.
export const healing=uniform(new Vector2())
function gold(c,s,v){
 const out=c.toVar()
 If(healing.x.greaterThan(.001),()=>{
  const phase=healing.y.mul(6).sub(s.mul(3.8))
  const reached=smoothstep(-.45,.12,phase)
  const wave=phase.sin().mul(.36).add(.64)
  // Warp across the wrist as well as along it. Each tributary opens
  // at a different point on the parent vein and narrows towards its end.
  const bend=v.mul(4.1).add(s.mul(1.7)).sin()
  const path=v.mul(8.7).add(bend.mul(.81),s.mul(7).add(v.mul(8)).sin().mul(.42),
   s.mul(23).add(bend.mul(3)).sin().mul(.106)).toVar()
  const thread=path.sin().abs()
  const forkAge=s.mul(2.8).add(v.mul(6).cos(),.25).fract()
  const branches=path.sub(forkAge.mul(1.4,bend)).sin().abs()
  const main=smoothstep(.014,.18,thread).oneMinus().mul(bend.mul(.23).add(.77))
  const fork=smoothstep(.008,.106,branches).oneMinus().mul(forkAge.oneMinus(),.84)
  const inner=thread.mul(-3.8).exp().mul(.7)
  const veins=vec3(3.9,1.84,.28).mul(main.add(fork,inner),wave,reached,healing.x)
  out.addAssign(veins)
 })
 return out
}
export function livingHand(){
 return {key:'fingers',output:({colour,uv})=>{
  const vein=gold(colour,uv.x,uv.y)
  const x=uv.x.sub(.73),d=uv.y.sub(.14).add(x.mul(.46),x.mul(47).sin().mul(.012))
  const wound=smoothstep(.004,.045,d.abs()).oneMinus().mul(smoothstep(.04,.19,x.abs()).oneMinus(),healing.x,smoothstep(.18,.64,healing.y).oneMinus())
  const pore=fleck(p.mul(72),true).mul(.18).add(.89)
  return mix(vein.mul(pore),vec3(.21,.011,.009),wound)
 }}
}
const wool=q=>fleck(q,true)
const clear=(w,a,b)=>smoothstep(a,b,max(w.x,w.y)).oneMinus()

export function weave(kind){
 const angle=atan(p.z,p.x),on=vec2(angle.mul(.7),p.y)
 let nap,dye
 if(kind==='shirt'){
  const grid=on.mul(150),see=clear(grid.fwidth(),.7,1.6)
  const t=grid.add(vec2(wool(p.mul(vec3(3,26,3))),wool(p.mul(vec3(26,3,26)))).mul(2.2))
  const stitch=t.mul(3.14159).sin().mul(.5).add(.5),odd=t.x.floor().add(t.y.floor()).mul(.5).fract()
  nap=mix(.5,max(stitch.x.mul(step(.5,odd.add(.01))),stitch.y.mul(.9)),see)
  const slub=wool(p.mul(vec3(5,60,5))).add(wool(p.mul(vec3(44,4,44)))).mul(.5)
  dye=c=>c.mul(nap.mul(.1).add(.93),slub.mul(.24).add(.88))
 }else if(kind==='knit'){
  const t=vec2(angle.mul(p.y.lessThan(.88).select(68/6.28318,33.1)),p.y.mul(20))
  const see=clear(vec2(on.x.mul(47.3),t.y).fwidth(),.35,.95)
  const c=abs(t.x.fract().sub(.5)),v=abs(t.y.add(c.mul(1.15)).fract().sub(.5)).mul(2)
  const leg=smoothstep(.36,.5,abs(c.sub(.24)).mul(2)).oneMinus()
  nap=mix(.55,v.mul(v).oneMinus().mul(leg),see)
  dye=hue=>hue.mul(wool(p.mul(31)).mul(.2).add(.9),nap.mul(.34).add(.74))
 }else{
  const f=mix(wool(p.mul(61)),wool(p.mul(vec3(131,117,131))),.5),g=mix(wool(p.mul(4.7)),wool(p.mul(15)),.4)
  const see=smoothstep(.5,1.5,on.y.mul(110).fwidth()).oneMinus()
  nap=mix(f,f.mul(.6).add(on.x.add(on.y).mul(345).sin().mul(.2),.2),see.mul(.6))
  dye=c=>c.mul(nap.mul(.26).add(.84),g.mul(.32).add(.84))
 }
 return {key:'own '+kind,
  output:({colour})=>gold(colour,p.y.add(1.24),angle.mul(.5)),
  colour:({colour})=>dye(colour).mul(attribute('shade','float')),
  bump({normal,relative}){
   const x=relative.dFdx(),y=relative.dFdy(),a=cross(y,normal),b=cross(normal,x),det=dot(x,a)
   const height=kind==='knit'?.0026:kind==='shirt'?.0004:.0006
   const bent=normal.mul(abs(det)).sub(a.mul(nap.dFdx()).add(b.mul(nap.dFdy())).mul(det.sign(),height))
   return dot(bent,bent).greaterThan(0).select(normalize(bent),normal)
  },
  // Loose fibres standing up along the edge of the arm.
  finish({reflectedLight}){
   const sheen=abs(dot(normalView,positionViewDirection)).oneMinus().pow(3).mul(kind==='shirt'?.1:.42).add(1)
   reflectedLight.directDiffuse.mulAssign(sheen)
   reflectedLight.indirectDiffuse.mulAssign(sheen)
  }}
}

export function wet(source,water){
 const swim=uniform(water)
 return {...source,key:'swim '+(source?.key||''),output(state){
  const p=positionView.mul(10),t=swim.x
  const a=p.x.mul(5.3).add(p.z.mul(3.6),t.mul(3.8)).sin(),b=p.z.mul(7.4).sub(p.x.mul(2.7)).sub(t.mul(3)).add(a).sin()
  const h=p.y.add(1.89,a.mul(.064),b.mul(.047)),water=mix(smoothstep(-.045,.035,h).oneMinus(),1,swim.y)
  const crest=smoothstep(.005,.029,abs(h)).oneMinus().mul(swim.y.oneMinus())
  const lens=smoothstep(0,.26,abs(a.add(b.mul(.69)))).oneMinus()
  const fresnel=dot(normalView,positionViewDirection).saturate().oneMinus().pow(3)
  const sky=vec3(.44,.84,1).mul(swim.z)
  const light=(source?.output?.(state)??state.colour).add(sky.mul(fresnel.mul(.09).add(crest.mul(.1))))
  const deep=smoothstep(0,1,h.negate()).mul(.62,swim.y.oneMinus())
  const under=mix(light.mul(vec3(.42,.66,.6)),vec3(.1,.2,.175).mul(swim.z),deep).mul(swim.w)
  return mix(light,under.add(sky.mul(vec3(.8,1,.8),lens.mul(.06,max(normalView.y,0)).add(.012))),water)
 }}
}
