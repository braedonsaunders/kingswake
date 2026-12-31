import * as T from 'three/webgpu'
import {Fn,If,uniform,uniformArray,varyingProperty,positionWorld,cameraPosition,uv,vec2,vec3,int,mix,smoothstep,texture} from 'three/tsl'
import {exposure} from './seasonView.js'
import {plate} from './foliage.js'
import {winterDye,distantDye,distantLeaf,treeDye,greenForm,fill,sunlight} from './woodlandColour.js'
import {crownLean,crownWidth} from './crowns.js'
import {surveyCut,moving,stipple,sway} from './webgpu/land.js'
import {sunDir,haze,cloudLight,day} from './webgpu/lightField.js'

// Each column holds the first live limb, the radius of the crown, the
// lean of the leader and the thickness of the bole at fifteen metres.
const forms=uniformArray([1.6,3,3,2.6,3.6,3,3,1.5,4,5,3,.7,3.5,3,3,2].map((y,i)=>
 new T.Vector4(y,crownWidth[i],crownLean[i],i===8?.26:[.15,.2,.33,.25][i%4])))

// A tapered bole with whorls of sprays. Store directions in the horizontal
// plane and the height within the live crown. They never turn with the eye.
function whorls(n){
 const pos=[],tex=[],idx=[]
 for(let j=0;j<=3;j++){
  const a=j*Math.PI*2/3
  for(const y of [-1,14]){
   pos.push(Math.cos(a),y,Math.sin(a))
   tex.push(-1,0)
  }
  const i=j*2
  if(j)idx.push(i-2,i-1,i,i,i-1,i+1)
 }
 for(let j=0;j<n;j++){
  const i=pos.length/3,a=j*2.39996,t=(j+.5)/n
  for(const v of [0,1])for(const edge of [-1,1]){
   const u=.5+edge*(v?.46:.5)
   const side=(u-.5)*(1.09+.25*Math.cos(a*3)),out=v*.82-.06
   pos.push(Math.cos(a)*out-Math.sin(a)*side,t,Math.sin(a)*out+Math.cos(a)*side)
   tex.push(u,v)
  }
  idx.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 const g=new T.BufferGeometry().setIndex(idx)
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 return g
}

// The same patch as the portraits supplies the trees at middle distance.
// Felling a tree or raising the ground edits just one copy of its pose.
export function middleTrees(clock,patches,reach,end,air,count){
 const material=new T.MeshBasicMaterial({name:'Middle distance boughs',side:T.DoubleSide,fog:false})
 const frost=uniform(exposure().value),aloft=uniform(air),heading=uniform(clock.bend.value)
 const eye=uniform(clock.contact.value),survey=uniform(clock.survey.value),map=plate('sprays')
 const sample=varyingProperty('vec2'),pigment=varyingProperty('vec3'),mask=varyingProperty('vec3')
 const place=args=>Fn(()=>{
  const {stem,spray,local}=patches.read(args),p=args.position,root=stem.xyz,form=spray.x,angle=spray.z
  const range=root.xz.distance(cameraPosition.xz).add(angle.mul(2).sin().mul(3))
  const point=vec3(0).toVar()
  If(range.greaterThan(reach-5.5).and(range.lessThan(end)).and(stem.w.greaterThan(0)).and(aloft.x.lessThan(1)),()=>{
   const profile=forms.element(int(form)),kind=form.mod(4),hard=kind.equal(1).or(kind.equal(2)).and(form.notEqual(13))
   const wood=uv().x.lessThan(0),t=p.y,v=uv().y,side=uv().x.sub(.5)
   const taper=kind.equal(3).select(t.mul(-.85).add(.99),kind.equal(0).select(t.sub(.34).pow2().mul(-1.44).add(.97),t.pow2().mul(-.57).add(.94)))
   const lift=hard.select(3.5,2.1),lean=side.mul(t.mul(47).sin(),1.7)
   const rise=mix(profile.x,lift.negate().add(15),t).add(v.mul(lift),lean)
   const h=wood.select(t,rise),size=stem.w.div(17.1)
   const r=wood.select(profile.w.mul(t.mul(-.058).add(1)),profile.y.mul(taper,spray.y.abs().div(stem.w.mul(.84).div(1.14))))
   const axis=vec2(angle.cos(),angle.sin().negate()),across=vec2(axis.y.negate(),axis.x)
   const dir=axis.mul(p.x).add(across.mul(p.z))
   const offset=dir.mul(r).add(axis.mul(h.div(15).pow2(),profile.z))
   const f=greenForm(form)
   sample.assign(vec2(f.mod(4),f.div(4).floor()).add(uv().clamp(.008,.992)).mul(.25))
   const normal=vec3(dir.x,wood.select(.12,.8),dir.y).normalize()
   // Let the same patch of sunlight cross the last real boughs and
   // the first portraits. A steep sun only catches the outer tips.
   const wrap=normal.dot(sunDir).mul(.48).add(.27).max(0)
   const light=fill(.8).mul(mix(1.3,1.04,day)).add(sunlight.mul(wrap,cloudLight(root.xz)))
   const season=distantDye(form,hard,frost,spray.w)
   const dye=treeDye(form,angle,spray.w).mul(season,h.mul(.037).add(.5),v.mul(.34).add(.69))
   // A whole bough on one card has no needles to shade each other.
   pigment.assign(light.mul(vec3(.62,.53,.39),.3183,spray.w,wood.select(vec3(.64),winterDye(dye,hard,frost))))
   const seed=root.xz.dot(vec2(.5271,.3263)).fract(),bare=hard.and(wood.not()).select(frost.y.mul(.87).oneMinus(),1)
   const life=aloft.x.oneMinus().mul(surveyCut(root.xz,survey,eye).oneMinus(),bare)
   mask.assign(vec3(seed,smoothstep(end-19,end,range),smoothstep(reach-5.5,reach-1.25,range).mul(life)))
   point.assign(moving(clock.time,time=>{
    const d=offset.mul(size).add(heading.mul(sway(root.xz,h.mul(size),time)))
    return local(root.add(vec3(d.x,h.mul(size),d.y)))
   }))
  })
  return point
 })()
 const output=()=>Fn(()=>{
  const wood=uv().x.lessThan(0),bough=texture(map,sample).bias(clock.flight.mul(.74).sub(.32)),d=stipple(mask.x)
  d.lessThan(mask.y.mul(mask.z)).or(d.greaterThanEqual(mask.z)).or(wood.not().and(bough.a.lessThan(.32))).discard()
  const leaves=distantLeaf(bough.rgb,frost)
  const tone=mix(leaves,vec3(leaves.dot(vec3(.39,.52,.09))),day.mul(.19))
  return haze(wood.select(vec3(.22,.177,.139),tone).mul(pigment),positionWorld)
 })()
 material.kw={key:material.name,order:7,place,output}
 return {geometry:whorls(count),material}
}
