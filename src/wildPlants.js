import {exposure,meadow} from './seasonView.js'
import * as T from 'three'
import {streetRandom} from '../shared/streets.js'
import {Fn,uniform,texture,mix,smoothstep,vec2,vec3,vec4,faceDirection} from 'three/tsl'
import {grassDye} from './foliage.js'
import {gust,parted,moving,matrix,localDrift,gone,whim,live} from './webgpu/land.js'

export const tau=Math.PI*2

export function paint(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function stroke(ctx,color,width,x,y,u,v){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}

// Each straw has its own foot and a bowed ear. The field cuts a
// different length out of this row for each of its staggered ranks.
let corn
export function stalks(){
 if(corn)return corn
 const random=streetRandom(127)
 corn=paint(384,512,c=>{
  c.lineCap='round'
  for(let i=0;i<19;i++){
   const x=14+(i+random()*.68)*18.8,y=45+random()*65
   const bend=(random()-.5)*47,light=random(),h=391-y
   const straw=light>.42?'#baaa61':'#908643'
   const ear=light>.78?'#f4dc93':light>.42?'#e4c979':light>.18?'#cbb162':'#b4aa5a'
   const at=t=>x+bend*t*t
   c.beginPath();c.moveTo(x,391);c.quadraticCurveTo(x,y+h*.5,at(1),y)
   c.strokeStyle=straw;c.lineWidth=2.2+random();c.stroke()
   for(let j=0;j<5;j++){
    const t=.09+j*.149+random()*.06,u=at(t),v=391-h*t
    const dx=(j%2?-1:1)*(14+random()*32),dy=34+random()*61
    c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+dx*.25,v-dy*.8,u+dx,v-dy*.73)
    c.quadraticCurveTo(u+dx*.3,v-dy*.62,u,v+12)
    c.fillStyle=j<2?'#756c37':j===4?straw:'#a1964a';c.fill()
   }
   const tilt=bend*.016
   c.save();c.translate(at(1),y);c.rotate(tilt)
   stroke(c,ear,2,0,3,0,-24)
   for(let j=0;j<11;j++){
    const d=j%2?1:-1,v=-j*2,w=d*(4.6-.22*j)
    stroke(c,j%2?ear:straw,3.2,0,v,w,v-5)
    stroke(c,'#f0d992',.85,w,v-5,w*1.63,v-12-random()*7)
   }
   c.restore()
  }
  // Below the growing crop, broken stalks and loose straw left by
  // the sickle. Leave gaps where a bundle has been gathered.
  for(let i=0;i<17;i++){
   const x=18+(i+random()*.85)*20,y=410+random()*65
   const tip=x+(random()-.5)*41,straw=random()<.45?'#938050':'#c4a860'
   stroke(c,straw,2.3+random()*1.7,x,515,tip,y)
   stroke(c,'#ead794',3,tip,y,tip,y+3)
   if(random()<.7)stroke(c,straw,2.6,x,505,x+(random()-.5)*118,470+random()*29)
  }
 })
 corn.name='Standing grain'
 return corn
}

// Walked grain stays bent after the walker has gone on. Paint only
// on footfalls, keeping the last few metres of everyone's path.
export function swath(){
 const n=80,mask=new Uint8Array(n*n),map=new T.DataTexture(mask,n,n,T.RedFormat)
 map.name='Bent stalks'
 map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true
 const centre=uniform(new T.Vector2()),feet=new Map(),steps=[]
 const sample=p=>texture(map,p.sub(centre).mul(4/n).add(.5)).level(0).r
 function update(g,x,z){
  let changed=false
  const walk=(id,p)=>{
   if(!p||p.swim||p.deck||p.ride||Math.abs(p.x-x)>8||Math.abs(p.z-z)>8)return
   const last=feet.get(id)
   if(last&&(last.x-p.x)**2+(last.z-p.z)**2<.057)return
   const q={x:p.x,z:p.z,t:g.clock,id}
   feet.set(id,q);steps.push(q);changed=true
  }
  if(!g.soar?.on&&!g.balloons?.riding)walk(g.p.id,g.walker)
  for(const p of g.players||[])if(p.id!==g.p.id&&!p.flight)walk(p.id,p.travel)
  while(steps.length&&(steps.length>80||g.clock-steps[0].t>24)){
   const q=steps.shift()
   if(feet.get(q.id)===q)feet.delete(q.id)
   changed=true
  }
  if(!changed)return
  centre.value.set(Math.round(x),Math.round(z));mask.fill(0)
  for(const p of steps){
   const a=(p.x-centre.value.x)*4+n/2-.5,b=(p.z-centre.value.y)*4+n/2-.5
   for(let j=Math.floor(b)-2;j<=b+3;j++)for(let i=Math.floor(a)-2;i<=a+3;i++){
    if(i<=0||j<=0||i>=n-1||j>=n-1)continue
    const k=i+j*n
    mask[k]=Math.max(mask[k],Math.min(255,314-46*((a-i)**2+(b-j)**2)))
   }
  }
  map.needsUpdate=true
 }
 return {sample,update,dispose:()=>map.dispose()}
}

// The real blades sink into the ground where each tuft's portrait comes up.
export function windy(material,clock){
 const eye=uniform(clock.contact.value),range=uniform(clock.grassRange.value).z
 const frost=uniform(exposure().value),dye=grassDye(live(meadow)),heading=uniform(clock.heading.value),walk=uniform(clock.walk.value)
 material.kw={key:'blades',colour:({colour})=>colour.mul(dye),bump:({normal})=>normal.mul(faceDirection),
  place:({position,matrix:pose})=>Fn(()=>{
   const m=pose??matrix(),root=m.element(3).xyz,at=m.mul(vec4(position,1)).xyz
   const tip=position.y.max(0),height=m.element(1).xyz.length(),off=root.sub(eye)
   const foot=smoothstep(1.85,2.5,off.y.abs()).oneMinus()
   const tread=clock.swath.sample(at.xz).mul(smoothstep(6,9,off.xz.length()).oneMinus())
   const crush=smoothstep(.015,.75,off.xz.dot(off.xz)).oneMinus().max(tread).mul(foot,tip,height.min(1))
   const fade=gone(whim(root.xz),range.mul(.38),range.mul(.94),range.mul(.18),off.xz.length())
   const push=parted(root.xz,tip.mul(height,2),eye,walk).mul(.42,foot)
   return moving(clock.time,t=>{
    const ripple=at.xz.dot(vec2(2.4,.92)).sub(t.mul(3.57)).add(at.y.mul(1.91)).sin()
    const wave=gust(root.xz,t).mul(.88).add(.12).mul(ripple.mul(.33).add(.73))
    const bend=heading.add(vec2(heading.y,heading.x.negate()).mul(.23,ripple)).mul(wave,tip,tip,.23,height).add(push)
    const buried=smoothstep(.08,.87,frost.z).mul(whim(root.xz).greaterThan(.88).select(.52,.96))
    const down=tip.mul(height,buried)
    const swept=bend.add(heading.mul(down,tip,.57))
    const drift=vec3(swept.x,wave.pow2().mul(-.02,tip,height).sub(down),swept.y)
    const flat=mix(off.xz.mul(1.82),heading.mul(.68),tread)
    const step=vec3(flat.x,-.67,flat.y).mul(crush).sub(vec3(0,tip.mul(height,fade),0))
    return position.add(localDrift(m,drift.add(step)))
   })
  })()
 }
 return material
}
