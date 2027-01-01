import {Fn,If,vec3,vec4,ivec2,float,int,mix,smoothstep,max,attribute,positionWorld,positionGeometry,
 varying,uniform,reference,uv,textureLoad} from 'three/tsl'
import {lampBurns,lamplit} from '../lamplit.js'
import {frost} from './lightPlain.js'

const hideAt=Fn(([point])=>{
 const p=point.mul(vec3(.1031,.103,.0973)).fract()
 const q=p.add(p.dot(p.yxz.add(33.33)))
 return q.x.add(q.y).mul(q.z).fract()
})
const hide=Fn(([p])=>{
 const i=p.floor(),f=smoothstep(0,1,p.fract())
 const row=(y,z)=>mix(hideAt(i.add(vec3(0,y,z))),hideAt(i.add(vec3(1,y,z))),f.x)
 return mix(mix(row(0,0),row(1,0),f.y),mix(row(0,1),row(1,1),f.y),f.z)
})

// All items in a batch share one atlas. The fourth byte distinguishes
// street lanterns, which are lit one wick at a time on the evening round.
export function goods({colour,normal,colourHi,normalHi,hiMask},{flame,vat,stain,gloves}={}){
 const trait=attribute('goodsTrait','vec4'),sheet=int(trait.x.add(.5))
 const light=varying(Fn(({object})=>{
  const lit=trait.z.div(255).toVar()
  // A lantern in the hand is nobody's round. It asks all the same, so
  // that one thing and a hundred have the same surface.
  If(trait.w.greaterThan(0).and(lit.greaterThan(0)),()=>{
   const wick=lampBurns(positionWorld)
   lit.mulAssign(object.isBatchedMesh?wick:wick.mul(0).add(1))
  })
  return lit
 })())
 const status=textureLoad(hiMask,ivec2(sheet,0)).r,full=status.greaterThan(.75),ready=status.greaterThan(.25)
 const page=(lo,hi,bias)=>full.select(hi.sample(uv()).depth(sheet).bias(bias),lo.sample(uv()).depth(sheet).bias(bias))
 const sample=ready.select(page(colour,colourHi,-.4),vec4(.15,.1,.065,.85))
 const xy=page(normal,normalHi,-.3).ra.mul(2).sub(1)
 const p=varying(positionGeometry),skin=p.mul(100)
 const grain=hide(skin.mul(9)).add(hide(skin.mul(23))).mul(.5)
 const s=p.x.add(p.z),h=p.y
 const smear=stain&&smoothstep(.27,.63,h.add(s.mul(430).add(h.mul(21)).sin().mul(.11),s.mul(780).sub(h.mul(51)).sin().mul(.05))).mul(reference('value','float',stain))
 // Snow settles on a hat.
 const settles=uniform(0).onObjectUpdate(({material},self)=>{self.value=material.userData.hat?1:0})
 const fire=flame?light.mul(reference('value','float',flame)):light
 return {
  key:gloves?'buckskin':vat?'sleeve':stain?'blade':flame?'carried':'goods',
  glow:()=>fire.mul(vec3(2.6,1.25,.42),sample.rgb.add(.25),reference('value','float',lamplit)),
  metal:()=>gloves?float(0):trait.y.div(255).min(.55),
  rough:()=>gloves?grain.mul(-.14).add(.82):(stain?mix(sample.a,.23,smear):sample.a).clamp(.09,1),
  colour:({colour,normal:up})=>{
   const c=mix(colour.mul(sample.rgb),vec3(.74,.8,.88),smoothstep(.5,.93,up.y).mul(frost.z,.84,settles))
   if(stain)return mix(c,vec3(.135,.006,.003),smear)
   if(vat){
    const dye=reference('value','vec4',vat),l=sample.rgb.dot(vec3(.24,.68,.08))
    return mix(c,dye.rgb.mul(l,13).min(.8),dye.w.mul(smoothstep(.004,.03,sample.b.sub(sample.r))))
   }
   if(!gloves)return c
   const l=sample.rgb.dot(vec3(.2126,.7152,.0722))
   const worn=hide(skin.mul(.55)).mul(.6).add(hide(skin.mul(1.7)).mul(.4))
   const hideTint=mix(vec3(.13,.058,.024),vec3(.43,.255,.125),smoothstep(.01,.12,l.add(worn.sub(.5).mul(.05))))
   return colour.mul(hideTint,grain.mul(.24).add(.82),worn.mul(.42).add(.8))
  },
  bump:({relative,normal,uv})=>{
   const q0=relative.dFdx(),q1=relative.dFdy(),s0=uv.dFdx(),s1=uv.dFdy()
   const a=q1.cross(normal),b=normal.cross(q0)
   const u=a.mul(s0.x).add(b.mul(s1.x)),v=a.mul(s0.y).add(b.mul(s1.y))
   const m=max(u.dot(u),v.dot(v))
   // Sheets run down the page, so v grows downwards.
   const n=normal.mul(xy.dot(xy).oneMinus().max(.05).sqrt()).add(u.mul(xy.x).sub(v.mul(xy.y)).mul(m.max(1e-30).inverseSqrt())).normalize()
   const mapped=ready.and(m.greaterThan(0)).select(n,normal)
   if(!gloves)return mapped
   const r1=q1.cross(mapped),r2=mapped.cross(q0),det=q0.dot(r1)
   return mapped.mul(det.abs()).sub(r1.mul(grain.dFdx()).add(r2.mul(grain.dFdy())).mul(det.sign(),.0007)).normalize()
  }
 }
}
