// Dimensions are centimetres on the animation skeleton, looking towards -Z.
// Work directly into a single indexed mesh. Even the smallest studs, seams
// and piping share the same draw and the wearer's existing joint palette.
import * as T from 'three/webgpu'
import {attribute,vec3,texture,uv,time,uniform,modelWorldMatrix,normalWorldGeometry,normalViewGeometry,negateOnBackSide} from 'three/tsl'
import {sunDir,day,radiance} from './lightField.js'
import {rigOf} from '../tailorShop.js'

const {sin,cos,PI,abs}=Math,tau=2*PI
const v=new T.Vector3()
export const finish=(hex,metal=.72,rough=.32,heat=0)=>({c:new T.Color(hex),metal,rough,heat})
// The third channel already carries cloth motion below zero and fire up to 3.2.
// These finishes occupy whole, separate faces. No interpolation across a seam.
export const amber=5,glassEdge=6,inscription=7
export const hide=finish(0x542d1e,.02,.72),welt=finish(0xa36136,.04,.58),soot=finish(0x20191a,.26,.69)
export const thread=finish(0xd2af80,0,.9),ember=finish(0xe24a0a,.12,.44,1.2)
export function palette(make,g){
 if(make==='mail')return {g,steel:finish([0x626468,0x747880,0x898f94][g-1]),dark:soot,edge:finish(0xbec0bd)}
 if(make==='storm')return {g,storm:true,
  steel:finish([0x44474a,0x2f393f,0x232f39][g-1],.62+.05*g,.46-.05*g),
  cloth:finish([0x3a3a35,0x273332,0x15232a][g-1],.01,.91-.024*g),
  silver:finish([0x8d8071,0xafb3ae,0xe6eced][g-1],.81,.41-.063*g)}
 const pot=make==='stove'
 return {pot,g,
  steel:finish((pot?[0x514844,0x483f3e,0x35333a]:[0x50627a,0x36557a,0x24496a])[g-1],.63+.05*g,.47-.055*g),
  edge:finish((pot?[0x93624a,0xce7845,0xef995a]:[0xb4976c,0xd7a455,0xf8c66a])[g-1],.76,.4-.057*g),
  gleam:finish(pot?0xffcb89:0xffe8a0,.75,.24),
  dark:finish(pot?0x241e21:0x142535,.56,.42),
  cloth:finish(pot?0xb8622a:0x942437,.01,.81)}
}

// Fine directional scratches and mottled oxides in the plate's own frame.
// Per-vertex alloy, polish and emission let the same graph shade a wool welt,
// a gilt edge and the hot bars of a grate.
let grain
export function smithMaterial(drape=false){
 if(!grain){
  const a=new Uint8Array(256*256)
  let seed=37
  const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let y=0;y<256;y++){
   const line=roll()
   for(let x=0;x<256;x++)a[y*256+x]=Math.min(255,roll()*138+line*58+30)
  }
  for(let j=0;j<240;j++){
   const i=roll()*65536|0,n=4+roll()*50,s=roll()-.5
   for(let x=0;x<n;x++)a[(i+x+(x*s|0)*256)&65535]=j%4?185:240
  }
  grain=new T.DataTexture(a,256,256,T.RedFormat)
  grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.generateMipmaps=true
  grain.magFilter=T.LinearFilter;grain.minFilter=T.LinearMipmapLinearFilter;grain.needsUpdate=true
 }
 const m=new T.MeshStandardMaterial({name:'Chased armour',vertexColors:true,side:T.DoubleSide})
 const alloy=attribute('alloy','vec3'),scratches=texture(grain,uv()).r
 m.kw={key:'armour',shared:true,metal:()=>alloy.x,
  rough:()=>alloy.y.add(scratches.sub(.5).mul(.29)).clamp(.16,.96),
  tint:({colour})=>colour.mul(scratches.mul(.67).add(.67)).add(scratches.sub(.72).max(0).mul(alloy.x,.62)),
  glow:()=>{
   const flicker=time.mul(16).add(uv().x.mul(3)).sin().mul(.28).add(time.mul(29).sin().mul(.17),1)
   const heat=alloy.z,fire=vec3(1,.18,.012).mul(heat.max(0),flicker)
   const back=negateOnBackSide(normalWorldGeometry).dot(sunDir).negate().max(0)
   const thin=normalViewGeometry.z.abs().oneMinus().pow(2)
   const light=radiance.mul(back.mul(.67).add(thin.mul(.19)))
   const edge=heat.lessThan(glassEdge-.5).select(vec3(.21,.081,.016),vec3(.098,.068,.147))
   const script=vec3(.35,.72,.64).mul(day.oneMinus().mul(.28).add(.018))
   return heat.lessThan(amber-.5).select(fire,heat.greaterThan(inscription-.5).select(script,edge.mul(light)))
  }}
 if(drape){
  m.kw.key='Oilskin in wind'
  const calm=new T.Vector2()
  const breeze=uniform(new T.Vector2()).onRenderUpdate(({camera})=>camera?.userData.hairWind||calm)
  m.kw.place=({position})=>{
   const hem=alloy.z.negate().max(0),ripple=position.x.mul(13).add(time.mul(3.4),hem.mul(4)).sin()
   // Project the lake wind on the wearer's shoulders. The fixed end of
   // each panel has zero displacement. Keep the hem behind the leg.
   const cross=breeze.dot(modelWorldMatrix[0].xz).mul(.008).clamp(-.09,.09)
   const lift=time.mul(2).add(hem.mul(4)).cos().mul(.024).add(.035)
   return position.add(vec3(ripple.mul(.027).add(cross),ripple.mul(.01),lift.add(cross.abs().mul(.55))).mul(hem,hem))
  }
 }
 return m
}
export function smith(cut,far=false){
 const pos=[],rgb=[],alloy=[],joint=[],weight=[],tex=[],idx=[]
 const rig=cut&&Object.keys(rigOf(cut.sex)),mat=new T.Matrix4(),hinges=[]
 let bone=0,scale=1,dx=0,dy=0,dz=0,sx=1,sy=1,sz=1
 function bind(name,x=0,y=0,z=0,w=1,h=1,d=w){
  dx=x;dy=y;dz=z;sx=w;sy=h;sz=d
  if(!cut){scale=.1;return}
  bone=rig.indexOf(name)
  // The crowd ledger and the actor skeleton both include this rest matrix.
  mat.fromArray(cut.rest[name]).invert()
 }
 function hinge(x,y,z,r=0){
  const joint=rig[bone],[,a,b,c]=rigOf(cut.sex)[joint]
  hinges.push({joint,x:(dx+x*sx-a)/100,y:(dy+y*sy-b)/100,z:(dz+z*sz-c)/100,r:r/100})
 }
 function point(m,x,y,z,shade=1,hem=0){
  const {c,metal,rough,heat}=m
  // Lay the long scratches along the grain in the stave and fore-end.
  if(m.grain==='y')tex.push(y*.019,(z+.13*x+.04*sin(y*.7))*.15)
  else if(m.grain==='z')tex.push(z*.019,(y+.13*x+.04*sin(z*.7))*.15)
  else tex.push((x+.43*z+y*.17)*.083,(y-.51*z+x*.12)*.083)
  v.set((dx+x*sx)*.01,(dy+y*sy)*.01,(dz+z*sz)*.01)
  if(cut){v.applyMatrix4(mat);joint.push(bone,0,0,0);weight.push(1,0,0,0)}
  else v.multiplyScalar(scale*100)
  pos.push(v.x,v.y,v.z);rgb.push(c.r*shade,c.g*shade,c.b*shade);alloy.push(metal,rough,hem?-hem:heat)
 }
 function grid(m,n,rows,at,closed=true,flip=false){
  const start=pos.length/3,stride=n+Number(!closed)
  for(let j=0;j<rows;j++)for(let i=0;i<stride;i++){
   point(m,...at(i/n,j,i))
   if(!j||i===n)continue
   const a=start+(j-1)*stride+i,b=i+1===stride?a-i:a+1
   if(flip)idx.push(a,b,a+stride,b,b+stride,a+stride)
   else idx.push(a,a+stride,b,b,a+stride,b+stride)
  }
 }
 // An oval beaten out over a series of templates. The two return folds
 // give a plate a real inner surface at its free edges.
 function shell(m,rows,{lo=-PI,hi=PI,n=far?10:36,warp,thick=.45}={}){
  const lip=([y,x,z=x,at=0])=>[y,x-thick,z-thick,at,.39]
  const all=far||!thick?rows:[lip(rows[0]),...rows,lip(rows.at(-1))]
  grid(m,n,all.length,(u,j)=>{
   const [y,x,z=x,at=0,k=1]=all[j],a=lo+(hi-lo)*u
   const r=warp?warp(a,y,x,z):null
   const d=r?.[1]||0
   return [sin(a)*(x+d),y+(r?.[0]||0),at-cos(a)*(z+d),k*(r?.[2]??1)]
  },hi-lo>=tau-.0001)
 }
 function ball(m,x,y,z,w,h=w,d=w,n=far?6:10){
  const l=Math.ceil(n*.55)
  grid(m,n,l+1,(u,j)=>{
   const a=tau*u,b=PI*(j/l-.5),k=cos(b)
   return [x+w*sin(a)*k,y+h*sin(b),z-d*cos(a)*k,.87+.13*sin(b)]
  })
 }
 function wire(m,points,r=.3,n=far?4:7){
  const a=new T.Vector3(),b=new T.Vector3(),dir=new T.Vector3(),ref=new T.Vector3(0,0,1)
  grid(m,n,points.length,(u,j,i)=>{
   if(!i){
    dir.fromArray(points[Math.min(j+1,points.length-1)]).sub(v.fromArray(points[Math.max(0,j-1)])).normalize()
    if(abs(ref.dot(dir))>.985)ref.set(1,0,0)
    a.crossVectors(dir,ref).normalize();b.crossVectors(a,dir);ref.copy(b)
   }
   const [x,y,z,w=r,hem]=points[j],p=cos(u*tau)*w,q=sin(u*tau)*w
   return [x+a.x*p+b.x*q,y+a.y*p+b.y*q,z+a.z*p+b.z*q,1,hem]
  })
 }
 const line=(m,a,b,r,n)=>wire(m,[a,b],r,n)
 function oval(m,y,x,z,at,r,lo=-PI,hi=PI,warp){
  const count=far?10:Math.ceil(5*(hi-lo))
  wire(m,Array.from({length:count+1},(_,i)=>{
   const a=lo+(hi-lo)*i/count
   return [sin(a)*x,y+(warp?warp(a):0),at-cos(a)*z]
  }),r)
 }
 function band(m,y,x,z,at,h,opts={}){
  shell(m,[[y-h/2,x,z,at,.76],[y+h/2,x,z,at]],opts)
 }
 function disc(m,x,y,z,r,depth=.35,n=far?10:32){
  grid(m,n,4,(u,j)=>{
   const a=u*tau,w=r*[1,1,.93,.001][j]
   return [x+sin(a)*w,y+cos(a)*w,z-depth*[0,.7,1,1][j],j===0?.56:1]
  },true,true)
 }
 function studs(m,y,x,z,at,r=.55,n=14,lo=-PI,hi=PI){
  if(far)return
  for(let i=0;i<n;i++){
   const a=lo+(hi-lo)*(i+.5)/n
   ball(m,sin(a)*x,y,at-cos(a)*z,r,r,r,5)
  }
 }
 function done(){
  const g=new T.BufferGeometry(),attr=(k,data,n,Type=T.Float32BufferAttribute)=>g.setAttribute(k,new Type(data,n))
  attr('position',pos,3);attr('color',rgb,3);attr('alloy',alloy,3);attr('uv',tex,2)
  if(cut){attr('skinIndex',joint,4,T.Uint16BufferAttribute);attr('skinWeight',weight,4)}
  g.setIndex(idx);g.computeVertexNormals();g.userData.shared=true
  return g
 }
 return {far,bind,grid,hinges,hinge,wire,line,oval,ball,disc,band,studs,shell,done}
}
