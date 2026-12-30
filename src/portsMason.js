import {snowOn} from './seasonView.js'
import {seated} from './seats.js'
import * as T from 'three'
import {skin} from './surfaces.js'
import {glazing} from './glazing.js'
import {prints} from './prints.js'
import {streetRandom} from '../shared/streets.js'
import {piece,stock,has} from './props.js'
import {blaze} from './flames.js'
import {hemp,sweep,lay} from './cordage.js'
import {plate,bloom,leafy} from './foliage.js'

const {PI,sin,cos,hypot,abs,min,max}=Math
const shades=new Map()
export const tau=2*PI
export const sides=[-1,1]
export const soot=0x322421,oak=0x805438,honey=0xab7745,iron=0x373333,brass=0xe1a54d
export const lime=0xf5e5c7,granite=0x948875,gilt=0xffce73,navy=0x334157

// What each batch is made of, how many metres one unit of its uv covers and
// how bright white paint comes out on it.
const scans={
 stone:['ashlar',{unit:4.7,tone:[.62,.56,.46],bump:1.25}],
 marble:['ashlar',{unit:4.7,tone:[.9,.885,.85],own:.12,bump:.8}],
 oak:['timber',{unit:[1.5,1.3],tone:[.6,.5,.38],own:.25,bump:1.1}],
 slate:['slate',{unit:3.7,tone:[.52,.5,.5],bump:1.2}],
 canvas:['hessian',{unit:.9,tone:[.72,.69,.6],own:0,bump:.7}],
 flag:['hessian',{unit:.9,tone:[.74,.68,.55],own:0,bump:.5}],
 pave:['cobble',{unit:4.3,tone:[.5,.47,.42],bump:1.3}],
 lime:['plaster',{unit:4,tone:[.86,.84,.8],own:.1,bump:1.1}],
 brick:['brick',{unit:[2.6,2.6],tone:[.78,.68,.6],own:.2,bump:1.3}],
 bark:['pine',{unit:[1,1],tone:[.36,.31,.26],own:.4,bump:1.3}],
 rock:['cliff',{unit:4,tone:[.52,.5,.47],own:.3,bump:1.5}],
 moss:['cliff',{unit:4,tone:[.52,.5,.47],own:.3,bump:1.5}],
}
let shared
export function pigments(){
 if(shared)return {palette:{...shared.palette},clock:shared.clock}
 const palette={}
 const clock={value:0}
 for(const [key,r,g,b,bump] of [
  ['stone',1.9,2.1,2.3,.065],['marble',1.9,2.1,2.3,.065],['oak',3.65,4.65,5.4,.026],['slate',5.7,5.3,5,.043],
  ['canvas',1.56,1.8,2,.015],['pave',1.92,1.99,2.15,.062],['lime',1.41,1.5,1.6,.017],
  ['plain',1,1,1],['brass',1.2,.9,.62],['flag',1.6,1.81,2],['fire',5,3.3,1.9],
  ['spring',1.08,1.26,1.43]
 ]){
  const options={vertexColors:true,color:new T.Color(r,g,b),name:'Port · '+key}
  const m=key==='fire'?new T.MeshBasicMaterial(options)
    :new T.MeshStandardMaterial({...options,roughness:key==='brass'?.38:key==='spring'?.15:.85,
      metalness:key==='brass'?.6:0})
  if(scans[key])skin(m,...scans[key])
  if(key==='flag'){
   m.side=T.DoubleSide
   m.customProgramCacheKey=()=>'port flag'
   m.onBeforeCompile=shader=>{
    shader.uniforms.portTime=clock
    shader.vertexShader='uniform float portTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed = position;
     float w = uv.x;
     float f = 4.1*portTime+position.z+position.y*.78-w*6.;
     transformed.z += w*(.22*sin(f)+.085*sin(2.13*f+.2*position.y));
     transformed.y += .082*w*sin(f*1.31);
    `)
   }
  }else if(key==='spring'){
   // One material for the pool and for what falls into it. A pool is dark and
   // shows the sky; a jet is clear glass with white threads running down it.
   Object.assign(m,{transparent:true,depthWrite:false,roughness:.07,envMapIntensity:1.2})
   m.color.setRGB(1,1,1)
   m.customProgramCacheKey=()=>key
   m.onBeforeCompile=shader=>{
    shader.uniforms.portTime=clock
    shader.vertexShader='varying vec3 vSpring;varying float vLie;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSpring=position;vLie=abs(normal.y);')
    shader.fragmentShader='uniform float portTime;varying vec3 vSpring;varying float vLie;\n'+shader.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      float pond=smoothstep(.6,.85,vLie),foam=0.;
      {float turn=atan(vSpring.x,vSpring.z)*37.;
       float thread=sin(turn+2.*sin(vSpring.y*5.+portTime*7.))*.5+.5,bead=sin(vSpring.y*31.+portTime*27.+3.*sin(turn))*.5+.5;
       foam=mix(.16+.5*thread*bead+.34*bead*bead*bead,smoothstep(.55,1.,dot(diffuseColor.rgb,vec3(.333))),pond);
       diffuseColor.rgb=mix(mix(vec3(.42,.52,.53),vec3(.93,.97,.96),foam),diffuseColor.rgb*(.42+.9*foam),pond);
       diffuseColor.a=mix(.2+.62*foam,.9,pond);}`)
     .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
      {vec2 q=vSpring.xz*7.;float t=portTime*2.1;
       vec2 g=vec2(cos(q.x*1.7+t*1.3+sin(q.y*1.1-t))+.6*cos(q.x*3.1-q.y*2.3+t*2.),cos(q.y*1.9-t*1.1+sin(q.x*1.3+t*.8))+.6*cos(q.y*3.3+q.x*1.7-t*1.7));
       normal=normalize(normal+mat3(viewMatrix)*vec3(g.x,0.,g.y)*mix(.05,.075,pond));}`)
     // Seen edge on, water in the air is all sky.
     .replace('#include <opaque_fragment>','diffuseColor.a=max(diffuseColor.a,.85*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.));\n#include <opaque_fragment>')
   }
  }
  palette[key]=m
 }
 // A dome over a cup, a lamp's chimney, a scrap of coloured window.
 palette.glass=new T.MeshStandardMaterial({name:'Port · glass',vertexColors:true,transparent:true,opacity:.3,roughness:.04,metalness:.1,envMapIntensity:1.6,depthWrite:false,side:T.DoubleSide})
 palette.print=prints()
 // Coloured windows seen from inside, as bright as the day behind them, and
 // the light they let fall across the room.
 palette.stained=new T.MeshBasicMaterial({name:'Port · stained',vertexColors:true})
 palette.shaft=new T.MeshBasicMaterial({name:'Port · shaft',vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false})
 palette.shade=new T.MeshBasicMaterial({name:'Port · shade',color:0x140d07,transparent:true,opacity:.17,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 palette.clearPane=glazing({name:'Port · inn casements',clear:true})
 palette.pane=glazing({name:'Port · pane'})
 palette.lit=glazing({name:'Port · lit',color:0x6a675c})
 palette.brick=skin(new T.MeshStandardMaterial({vertexColors:true,name:'Port · brick'}),...scans.brick)
 palette.bark=skin(new T.MeshStandardMaterial({vertexColors:true,name:'Port · bark'}),...scans.bark)
 for(const k of ['rock','moss'])palette[k]=skin(new T.MeshStandardMaterial({vertexColors:true,name:'Port · '+k}),...scans[k])
 // Moss lies on the flat of a rock and in its hollows, and thins out down the sides.
 palette.moss.customProgramCacheKey=()=>'port moss'
 palette.moss.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vRock;varying float vFlat;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvFlat=normal.y;vRock=position;')
  s.fragmentShader='varying vec3 vRock;varying float vFlat;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {float l=dot(diffuseColor.rgb,vec3(.3,.6,.1)),w=.5+.25*sin(vRock.x*1.3+sin(vRock.z*1.9)*1.4)+.25*sin(vRock.z*2.3+vRock.y*1.7+sin(vRock.x*3.1));
   float green=smoothstep(.5,.95,vFlat+.55*(w-.62)-1.1*(l-.12));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.082,.098,.026)*(.55+2.6*l),green*.9);}`)
 }
 palette.hemp=hemp({name:'Port · hemp'})
 // Fir boughs, for a tree in a pot.
 palette.bough=leafy(new T.MeshLambertMaterial({name:'Port · bough',map:plate('sprays'),vertexColors:true,side:T.DoubleSide,alphaTest:.42}))
 // Leaves and flowers cut from pictures. They stir more towards their tips.
 const green=palette.green=leafy(new T.MeshLambertMaterial({name:'Port · green',map:plate('garden'),vertexColors:true,side:T.DoubleSide,alphaTest:.42}))
 green.customProgramCacheKey=()=>'port green'
 green.onBeforeCompile=shader=>{
  shader.uniforms.portTime=clock
  shader.vertexShader='uniform float portTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float tip=fract(uv.y*4.);
   float puff=.55+.45*sin(dot(position.xz,vec2(.31,-.17))-portTime*.9);
   float stir=sin(dot(position,vec3(2.1,1.7,2.6))-portTime*2.9);
   transformed+=vec3(.05,.012*stir,-.024)*tip*tip*puff*(.6+.6*stir);
  `)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif')
 }
 // Linen on a line: held at the pegs, and freer the further it hangs from them.
 const linen=palette.washing=palette.canvas.clone(),woven=palette.canvas.onBeforeCompile
 linen.name='Port · washing'
 linen.customProgramCacheKey=()=>'port washing'
 linen.onBeforeCompile=(shader,...rest)=>{
  woven?.call(linen,shader,...rest);shader.uniforms.portTime=clock
  shader.vertexShader='uniform float portTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float hang=clamp(uv.y*.9,0.,1.1);hang*=hang;
    float gust=.55+.45*sin(dot(position.xz,vec2(.23,-.31))-portTime*.7);
    float beat=sin(dot(position,vec3(1.9,1.1,2.3))-portTime*2.6)+.4*sin(dot(position,vec3(4.7,3.,-5.1))-portTime*5.3);
    transformed+=vec3(.075,.018,-.045)*hang*gust*(.45+.7*beat);}`)
 }
 palette.boardwood=palette.oak.clone()
 palette.boardwood.name='Port · dock boards'
 palette.boardwood.onBeforeCompile=palette.oak.onBeforeCompile
 for(const key of ['slate','pave','boardwood'])snowOn(palette[key],false,key)
 shared={palette,clock}
 return {palette:{...palette},clock}
}

// Compact indexed batches per material and ward. Vertices remain in the
// harbour's coordinate frame to keep millimetre-scale trim stable at 39 km.
class Batch{
 constructor(){
  this.count=0;this.used=0
  this.vertices=new Float32Array(512*11)
  this.indices=new Uint32Array(512*2)
  this.minX=this.minY=this.minZ=Infinity
  this.maxX=this.maxY=this.maxZ=-Infinity
 }
 reserve(){
  if((this.count+4)*11<=this.vertices.length&&this.used+6<=this.indices.length)return
  const a=new Float32Array(this.vertices.length*2),i=new Uint32Array(this.indices.length*2)
  a.set(this.vertices);i.set(this.indices)
  this.vertices=a;this.indices=i
 }
 geometry(){
  const g=new T.BufferGeometry()
  const a=new T.InterleavedBuffer(this.vertices.subarray(0,this.count*11),11)
  for(const [attr,offset,size]of [['position',0,3],['normal',3,3],['uv',6,2],['color',8,3]])
   g.setAttribute(attr,new T.InterleavedBufferAttribute(a,size,offset))
  if(this.heat)g.setAttribute('snowCoord',new T.Float32BufferAttribute(this.heat,2))
  const indices=this.indices.subarray(0,this.used)
  g.setIndex(new T.BufferAttribute(this.count<65535?new Uint16Array(indices):indices,1))
  g.boundingBox=new T.Box3(new T.Vector3(this.minX,this.minY,this.minZ),new T.Vector3(this.maxX,this.maxY,this.maxZ))
  g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere())
  return g
 }
}
const tile={brick:2.6,stone:4.7,marble:4.7,oak:2.8,boardwood:2.8,bark:1,slate:3.7,pave:4.3,canvas:2.5,washing:2.5,lime:4,pane:1,lit:1}
export class Mason{
 constructor(batches={},fx={},x=0,y=0,z=0,a=0,goods=[]){
  Object.assign(this,{batches,fx,x,y,z,a,goods,c:cos(a),s:sin(a)})
 }
 at(x,y,z,a=0){
  return new Mason(this.batches,this.fx,this.x+this.c*x+this.s*z,this.y+y,this.z-this.s*x+this.c*z,this.a+a,this.goods)
 }
 // A model from the prop library, in this frame.
 put(name,x,y,z,a=0,s=1,tint=null,pitch=0,roll=0){
  this.goods.push(piece(name,...this.point(x,y,z),this.a+a,s,tint,pitch,roll))
 }
 // Somewhere to sit down, facing the way this frame's z does.
 seat(x,y,z,a=0,w=0,kind='log'){(this.goods.seats??=[]).push([...this.point(x,y,z),this.a+a,w,kind])}
 point(x,y,z){return [this.x+this.c*x+this.s*z,this.y+y,this.z-this.s*x+this.c*z]}
 effect(type,x,y,z,r,h){
  ;(this.fx[type]??=[]).push([...this.point(x,y,z),r,h])
 }
 // A wood fire on a bed w across, reaching h, and the light it throws.
 fire(x,y,z,w,h,o){
  for(const [kind,...at] of blaze(x,y,z,w,h,o))this.effect(kind,...at)
 }
 // A ship's lantern hung from its ring at x,y,z, about .45 m tall at size 1.
 lamp(x,y,z,s=1,{a=0,glow=4,tint=0xffb759}={}){
  if(has('shiplamp'))this.put('shiplamp',x,y-.5*s,z,a,s)
  else{
   this.round('brass',brass,x,y-.44*s,z,.12*s,.06*s,.11*s,8)
   this.round('fire',tint,x,y-.37*s,z,.07*s,.2*s,.08*s,8)
   this.round('brass',brass,x,y-.17*s,z,.13*s,.1*s,.04*s,8)
   for(let i=0;i<4;i++)this.at(x,y,z,i*PI/2).box('plain',iron,0,-.39*s,.1*s,.012*s,.23*s,.012*s)
  }
  this.effect('wick',x,y-.4*s,z,.05*s,.1*s)
  if(glow)this.effect('halo',x,y-.25*s,z,glow)
 }
 finish(palette){
  const root=new T.Group()
  for(const [name,b] of Object.entries(this.batches)){
   const m=new T.Mesh(b.geometry(),palette[name])
   m.name=palette[name].name
   m.castShadow=!['flag','lit','fire','pane','clearPane','spring','glass','stained','shaft','hemp'].includes(name)
   m.receiveShadow=true
   m.matrixAutoUpdate=false
   root.add(m)
  }
  if(this.goods.length)root.add(stock(this.goods))
  seated(root,this.goods.seats)
  return root
 }
 face(m,color,a,b,c,d,shade=1,uv){
  const g=this.batches[m]??=new Batch()
  g.reserve()
  const start=g.count,data=g.vertices
  let j=start*11
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2]
  const ex=c[0]-a[0],ey=c[1]-a[1],ez=c[2]-a[2]
  const nx=dy*ez-dz*ey,ny=dz*ex-dx*ez,nz=dx*ey-dy*ex
  const inv=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1)
  const X=(nx*this.c+nz*this.s)*inv,Y=ny*inv,Z=(nz*this.c-nx*this.s)*inv
  const t=tile[m]||1,end=d||c
  const w=Math.sqrt(dx*dx+dy*dy+dz*dz)/t
  const h=Math.sqrt((end[0]-a[0])**2+(end[1]-a[1])**2+(end[2]-a[2])**2)/t
  // Saw along the board. Vertical posts and diagonal members would
  // otherwise repeat end grain all the way up their long axis.
  if(!uv&&m==='oak'&&d&&h>w*1.42)uv=[0,0,0,w,h,w,h,0]
  let col=shades.get(color)
  if(!col){col=new T.Color(color);shades.set(color,col)}
  for(let i=0;i<(d?4:3);i++){
   const p=i===0?a:i===1?b:i===2?c:d
   const x=this.x+p[0]*this.c+p[2]*this.s,y=this.y+p[1],z=this.z+p[2]*this.c-p[0]*this.s
   if(x<g.minX)g.minX=x
   if(y<g.minY)g.minY=y
   if(z<g.minZ)g.minZ=z
   if(x>g.maxX)g.maxX=x
   if(y>g.maxY)g.maxY=y
   if(z>g.maxZ)g.maxZ=z
   data[j++]=x;data[j++]=y;data[j++]=z
   data[j++]=X;data[j++]=Y;data[j++]=Z
   data[j++]=uv?uv[i*2]:i===0||i===3?0:!d&&i===2?w/2:w
   data[j++]=uv?uv[i*2+1]:i<2?0:h
   if(m==='slate'||m==='boardwood'){
    const points=g.heat??=[]
    if(m==='boardwood')points.push(p[0],p[2])
    else if(this.flue)points.push(p[0]-this.flue[0],p[2]-this.flue[1])
    else points.push(12,12)
   }
   const v=i<2?shade:1
   data[j++]=col.r*v;data[j++]=col.g*v;data[j++]=col.b*v
  }
  g.count+=d?4:3
  g.indices[g.used++]=start;g.indices[g.used++]=start+1;g.indices[g.used++]=start+2
  if(d){
   g.indices[g.used++]=start;g.indices[g.used++]=start+2;g.indices[g.used++]=start+3
  }
 }
 // Positive Z faces the viewer. Vertical dimensions are measured from sill.
 panel(m,c,x,y,z,w,h,shade=1){
  this.face(m,c,[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z],shade)
 }
 box(m,color,x,y,z,w,h,d,shade=.82,topUV){
  const l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2,t=y+h
  const a=[l,y,f],b=[r,y,f],c=[r,t,f],e=[l,t,f],i=[l,y,k],j=[r,y,k],n=[r,t,k],o=[l,t,k]
  this.face(m,color,a,b,c,e,shade);this.face(m,color,j,i,o,n,shade)
  this.face(m,color,b,j,n,c,shade);this.face(m,color,i,a,e,o,shade)
  this.face(m,color,e,c,n,o,1,topUV);this.face(m,color,i,j,b,a)
 }
 beam(m,c,a,b,w,d=w){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],h=hypot(x,y,z)
  if(h<.0001)return
  const l=hypot(x,y)
  const u=l?y/l:1,v=l?-x/l:0
  const i=-v*z/h,j=z*u/h,k=(x*v-y*u)/h
  const pt=(p,r,s)=>[p[0]+r*u*w/2+s*i*d/2,p[1]+r*v*w/2+s*j*d/2,p[2]+s*k*d/2]
  const A=pt(a,1,1),B=pt(a,-1,1),C=pt(a,-1,-1),D=pt(a,1,-1)
  const E=pt(b,1,1),F=pt(b,-1,1),G=pt(b,-1,-1),H=pt(b,1,-1)
  this.face(m,c,B,F,E,A);this.face(m,c,C,G,F,B)
  this.face(m,c,D,H,G,C);this.face(m,c,A,E,H,D)
  this.face(m,c,E,F,G,H);this.face(m,c,A,D,C,B)
 }
 // One corner with its own normal, for anything that is not flat. Returns its
 // number within the batch, to hand to link().
 vertex(m,color,p,n,u,v,shade=1){
  const g=this.batches[m]??=new Batch()
  g.reserve()
  const data=g.vertices,j=g.count*11
  let col=shades.get(color)
  if(!col){col=new T.Color(color);shades.set(color,col)}
  const x=this.x+p[0]*this.c+p[2]*this.s,y=this.y+p[1],z=this.z+p[2]*this.c-p[0]*this.s
  g.minX=min(g.minX,x);g.minY=min(g.minY,y);g.minZ=min(g.minZ,z)
  g.maxX=max(g.maxX,x);g.maxY=max(g.maxY,y);g.maxZ=max(g.maxZ,z)
  data[j]=x;data[j+1]=y;data[j+2]=z
  data[j+3]=n[0]*this.c+n[2]*this.s;data[j+4]=n[1];data[j+5]=n[2]*this.c-n[0]*this.s
  data[j+6]=u;data[j+7]=v
  data[j+8]=col.r*shade;data[j+9]=col.g*shade;data[j+10]=col.b*shade
  if(m==='slate'||m==='boardwood')(g.heat??=[]).push(12,12)
  return g.count++
 }
 link(m,...at){
  const g=this.batches[m]
  g.reserve()
  for(const i of at)g.indices[g.used++]=i
 }
 round(m,c,x,y,z,r,h,top=r,n=12,closed=true,shade=.71){
  const wide=max(r,top)
  // Lantern cages, spires and cut stone keep their facets. The rest was
  // turned on a lathe or grew round, and is shaded that way.
  if(n<7&&wide>.07||m==='stone'&&n<10)return this.facets(m,c,x,y,z,r,h,top,n,closed,shade)
  n=max(n,min(24,7+Math.round(wide*24)))
  const t=tile[m]||1,slope=hypot(h,r-top)||1,up=(r-top)/slope,out=h/slope
  const around=tau*wide/t,tall=slope/t,grain=m==='oak'
  let last
  for(let i=0;i<=n;i++){
   const a=i*tau/n,s=sin(a),k=cos(a),u=around*i/n,N=[s*out,up,k*out]
   const low=this.vertex(m,c,[x+s*r,y,z+k*r],N,grain?0:u,grain?u:0,shade)
   const high=this.vertex(m,c,[x+s*top,y+h,z+k*top],N,grain?tall:u,grain?u:tall)
   if(i){
    this.link(m,last,low,high)
    if(top)this.link(m,last,high,last+1)
   }
   last=low
  }
  if(!closed)return
  for(const [R,Y,f] of [[r,y,-1],[top,y+h,1]]){
   if(!R)continue
   const mid=this.vertex(m,c,[x,Y,z],[0,f,0],.5,.5)
   for(let i=0;i<=n;i++){
    const a=i*tau/n,j=this.vertex(m,c,[x+R*sin(a),Y,z+R*cos(a)],[0,f,0],.5+R*sin(a)/t,.5+R*cos(a)/t)
    if(i)f>0?this.link(m,mid,j-1,j):this.link(m,mid,j,j-1)
   }
  }
 }
 // A tube along a path, with radius as a number or a function of 0 to 1.
 tube(m,c,points,radius,sides=8,shade=()=>1){
  const n=sides+1,wide=typeof radius==='function'?radius(0):radius
  const [u,v]=m==='hemp'?[1,1/(lay*wide)]:[max(.34,tau*wide),1]
  let i=0,at
  // Spars and handles have their grain running along them.
  const grain=m==='oak',around=max(.12,tau*wide)/1.3
  sweep(points,radius,sides,(p,N,a,d)=>{
   at=grain?this.vertex(m,c,p,N,d/1.5,a*around,shade(p,d)):this.vertex(m,c,p,N,a*u,d*v,shade(p,d))
   if(i>=n&&i%n)this.link(m,at-n-1,at-n,at-1,at-n,at,at-1)
   i++
  })
 }
 cord(points,r,color=0xffffff,sides=6){
  this.tube('hemp',color,points,r,sides)
 }
 // A leafy card from its root to its tip, side being across it. Everything on
 // one crown takes its normals from the crown, so it is lit as one mass.
 spray(kind,from,to,side,normal,{bow=0,shade=1,steps=2,color=0xffffff,flip=1}={}){
  let last
  for(let i=0;i<=steps;i++){
   const t=i/steps,y=4*bow*t*(1-t),pair=[-1,1].map(e=>{
    const p=[0,1,2].map(k=>from[k]+(to[k]-from[k])*t+side[k]*.5*e)
    p[1]+=y
    return this.vertex('green',color,p,typeof normal==='function'?normal(p):normal,...bloom(kind,.5+.5*e*flip,t),shade*(.66+.34*t))
   })
   if(i)this.link('green',last[0],last[1],pair[1],last[0],pair[1],pair[0])
   last=pair
  }
 }
 facets(m,c,x,y,z,r,h,top=r,n=12,closed=true,shade=.71){
  for(let i=0;i<n;i++){
   const a=(i-.5)*tau/n,b=(i+.5)*tau/n
   const point=(a,r,h)=>[x+r*sin(a),y+h,z+r*cos(a)]
   const p=point(a,r,0),q=point(b,r,0),u=point(b,top,h),v=point(a,top,h)
   this.face(m,c,p,q,u,top?v:null,shade)
   if(closed&&top)this.face(m,c,v,u,[x,y+h,z])
   if(closed)this.face(m,c,q,p,[x,y,z])
  }
 }
 // A real vault with a soffit. 'fill' adds recessed stone spandrels up
 // to the lintel, leaving open air under every arch.
 arch(x,y,z,r,band,depth,color,fill=0,n=14){
  const pt=(a,R,d)=>[x+R*cos(a),y+R*sin(a),z+d]
  const R=r+band
  for(let i=0;i<n;i++){
   const a=i*PI/n,b=(i+1)*PI/n,t=depth/2
   const tone=i%2===0?color:0xd9bd97
   const k=i===floorHalf(n)?R+band*.37:R
   for(const f of sides){
    const A=pt(a,r,f*t),B=pt(a,k,f*t),C=pt(b,k,f*t),D=pt(b,r,f*t)
    if(f>0)this.face('stone',tone,A,B,C,D)
    else this.face('stone',tone,D,C,B,A)
    if(fill){
     const l=pt(b,R,f*(t-.055)),v=pt(a,R,f*(t-.055))
     const p=[l[0],fill,l[2]],q=[v[0],fill,v[2]]
     if(f>0)this.face('stone',color,l,v,q,p)
     else this.face('stone',color,v,l,p,q)
    }
   }
   this.face('stone',tone,pt(a,r,-t),pt(a,r,t),pt(b,r,t),pt(b,r,-t))
   this.face('stone',tone,pt(a,k,t),pt(a,k,-t),pt(b,k,-t),pt(b,k,t))
  }
 }
}
const floorHalf=n=>Math.floor(n/2)
