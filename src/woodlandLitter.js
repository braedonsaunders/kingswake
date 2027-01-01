import {Fn,attribute,varying,vec3,int,mat4,positionPrevious,smoothstep as ramp} from 'three/tsl'
import {matrix} from './webgpu/land.js'
import {snowOn,weathering} from './seasonView.js'
import * as T from 'three/webgpu'
import {streetRandom} from '../shared/streets.js'
import {reserved} from '../shared/grove.js'
import {leafy,sward} from './foliage.js'
import {paint,stroke,tau,windy} from './wildPlants.js'

const {sin,cos,abs,min}=Math
const {smoothstep}=T.MathUtils

export function litter(){
 const g=new T.BufferGeometry(),position=[0,0,.07],color=[.64,.51,.43],index=[]
 const outline=[[0,-.7],[.16,-.34],[.29,-.44],[.25,-.16],[.62,-.3],[.41,.03],[.51,.11],[.25,.29],[.03,.24],[0,.52]]
 const count=outline.length*2-2
 for(let i=0;i<count;i++){
  const [x,z]=outline[i<outline.length?i:count-i]
  position.push(x*(i<outline.length?1:-1),.08+.059*sin(i*3),z)
  const b=(i<outline.length?1:.74)*(.74+.26*abs(sin(i)))
  color.push(b,b*.87,b*.58)
  index.push(0,1+(i+1)%count,i+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}

// The same curled leaves gather in the duff. Only trees in the near
// cache participate. The moving instances have their own tiny upload so
// fluttering leaves never cause a re-batch of the standing forest.
export function leafFall(batch,clock,quality){
 const twigs=[]
 const leaf=batch.group('Windblown leaves',litter(),new T.MeshLambertMaterial({
  vertexColors:true,side:T.DoubleSide
 }),180)
 const p=new T.Object3D()
 function draw(x,y,z,a,s,hue,kind,needle=false){
  if(s<.004||weathering.bare>.9)return
  p.position.set(x,y,z)
  p.rotation.set(.84*sin(a),a*.71,cos(a*1.79)*.78)
  p.scale.set(needle?.19*s:s,1.3*s,s*1.15)
  p.updateMatrix()
  if(kind===2)leaf(p.matrix,...mapleLitter(weathering,hue))
  else if(kind===1)leaf(p.matrix,.59,.45+.24*hue,.059)
  else leaf(p.matrix,.095,.14+.085*hue,.042)
 }
 function frame(g){
  const {x:dx,y:dz}=clock.heading.value
  const wind=1+(g.weather?.storm||0)
  batch.begin()
  // Each shake frees a few needles. Keep their release points in
  // world space so that they drift behind even after the walker stops.
  for(const n of g.crowns||[]){
   if(!n.mesh.visible||!n.group.visible)continue
   const m=n.pose.elements
   if(n.shaking&&quality!=='low'&&(!n.next||g.clock>n.next)){
    n.next=g.clock+.21
    const seeds=n.seeds??=[]
    for(let j=0;j<3;j++){
     const a=g.clock*13+j*2.4,r=(n.form===11?1.7:3)*(.88+.24*sin(a*7)),h=3+4*Math.abs(sin(a))
     seeds.push({at:g.clock,x:m[12]+m[4]*h+r*cos(a),y:m[13]+m[5]*h,z:m[14]+m[6]*h+r*sin(a),a})
    }
   }
   if(!n.seeds)continue
   for(let i=n.seeds.length-1;i>=0;i--){
    const {at,x,y,z,a}=n.seeds[i],t=(g.clock-at)/3.7
    if(t>1){n.seeds.splice(i,1);continue}
    const slip=t*wind*2.6
    draw(x+dx*slip+.41*cos(t*19+a),y-8*t+.12*sin(t*28),z+dz*slip+.38*sin(t*17+a),
     a+17*t,.153*(1-t**4),abs(sin(a)),n.form%4,n.form!==1)
   }
  }
  for(const n of twigs){
   const kind=n.form%4
   const log=g.w?.province?.logs?.[n.id]
   if(log){
    const age=g.clock-n.start-1.41
    if(age<0||age>1.57)continue
    for(let j=0;j<31;j++){
     const a=n.angle+j*2.399
     const t=min(1,age/(.8+.75*abs(sin(a*11))))
     const reach=min(n.height*.84,11)*(.63+.34*sin(9*a))
     const l=(1.2+2.1*t)*cos(4*a)
     const rise=(.72+4*t*(1.2+abs(sin(3*a))))*(1-t)
     const x=n.x+log.dx*reach+log.dz*l+t*dx
     const z=n.z+log.dz*reach-log.dx*l+t*dz
     draw(x,log.y+rise,z,a+9*t,.12*(1-t*t),abs(sin(a)),kind)
    }
   }else if(quality!=='low'){
    // Differing release periods keep a stand from shedding in unison.
    const phase=n.angle*33.72+g.clock/(8.6+3.4*cos(n.angle))
    const t=(phase-Math.floor(phase))*1.93
    if(t>=1)continue
    const a=n.angle+Math.floor(phase)*2.399
    const u=(n.s*1.81+1.6*t)*sin(a)
    const slip=t*wind*2.1
    const x=n.x+u+dx*slip+.36*cos(t*17+a)
    const y=n.y+n.height*.57*(1-t)+.16*sin(t*21)
    const z=n.z+n.s*1.67*cos(a)+dz*slip+.48*sin(t*17+a)
    const s=.115*smoothstep(t,0,.08)*(1-smoothstep(t,.83,1))
    draw(x,y,z,a+14*t,s,abs(cos(a)),kind)
   }
  }
  batch.end()
 }
 return {twigs,frame}
}

// The transition from a shaded mat of humus to individual needles. Position
// these against a local tangent plane instead of the horizontal water plane.
function duff(){
 const r=streetRandom(428781)
 const map=paint(512,512,c=>{
  const shade=c.createRadialGradient(256,256,25,256,256,253)
  shade.addColorStop(0,'#160e09ef')
  shade.addColorStop(.23,'#311d12da')
  shade.addColorStop(.53,'#492c18ac')
  shade.addColorStop(.89,'#5841212a')
  shade.addColorStop(1,'#402e1500')
  c.fillStyle=shade;c.fillRect(0,0,512,512)
  const colors=['#6b4c28','#c0974f','#a87639','#97482c','#614528','#392116','#7d5d2a','#976e3a']
  for(let j=0;j<14642;j++){
   const a=tau*r(),d=26+r()*205
   const x=256+cos(a)*d,y=256+sin(a)*d
   const b=tau*r(),l=2+r()*14
   c.globalAlpha=(1-d/252)*(.63+.37*r())
   stroke(c,colors[j%8],.81+r()*1.3,x,y,x+l*cos(b),y+l*sin(b))
   if(j%21===0){
    c.fillStyle=colors[7-j%8]
    c.beginPath();c.ellipse(x,y,l*.78,l*.39,b,0,tau);c.fill()
    stroke(c,'#e6bd64',.67,x,y,x+l*.63*cos(b),y+l*.63*sin(b))
   }
  }
  // A few forked twigs among the needles, on the same patch of duff.
  for(let j=0;j<22;j++){
   const a=tau*r(),d=58+r()*143,x=256+d*cos(a),y=256+d*sin(a),b=tau*r(),l=18+r()*27
   const u=x+l*cos(b),v=y+l*sin(b)
   c.globalAlpha=.83
   stroke(c,'#35261b',3,x,y,u,v)
   stroke(c,'#987653',1.2,x,y-1,u,v-1)
   stroke(c,'#60422c',1.6,(x+u)/2,(y+v)/2,u-.3*l*sin(b),v+.3*l*cos(b))
  }
 })
 map.anisotropy=4
 const m=new T.MeshLambertMaterial({transparent:true,map,alphaTest:.035,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
 return m
}

export function bedding(root,chart,quality){
 // Laid over the ground at sixteen places, or a flat patch would cut into every hump.
 const inner=.56,spots=Array.from({length:16},(_,k)=>{const a=(k%8)*tau/8;return [cos(a)*(k<8?inner:1),sin(a)*(k<8?inner:1)]}),pos=[0,0,0],uv=[.5,.5],index=[]
 for(const [u,v] of spots){pos.push(u,0,v);uv.push(.5+u/2,.5-v/2)}
 for(let k=0;k<8;k++){const a=1+k,b=1+(k+1)%8;index.push(0,b,a,a,b,a+8,b,b+8,a+8)}
 const g=new T.BufferGeometry(),room=250,lie=new T.InstancedInterleavedBuffer(new Float32Array(room*16),16)
 lie.setUsage(T.DynamicDrawUsage)
 for(let i=0;i<4;i++)g.setAttribute('lie'+i,new T.InterleavedBufferAttribute(lie,4,i*4))
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('slot',new T.Float32BufferAttribute(pos.filter((_,i)=>i%3===0).map((_,i)=>i),1));g.setIndex(index)
 const mat=duff(),fade=matrix().element(1).xyz.length()
 // Keep the last few texels clear even in the smallest mip levels.
 mat.kw={key:'pine duff',cut:({alpha,uv})=>{
  const q=uv.sub(.5)
  return alpha.mul(varying(fade),ramp(.037,.19,q.dot(q)).oneMinus())
 },place:({position})=>Fn(builder=>{
  const heights=mat4(...[0,1,2,3].map(i=>attribute('lie'+i,'vec4')))
  const slot=attribute('slot','float'),k=int(slot.sub(1).max(0))
  const y=heights.element(k.div(int(4))).element(k.mod(int(4))).div(fade.max(.001))
  const point=vec3(position.x,slot.lessThan(.5).select(0,y),position.z)
  if(builder.needsPreviousData())positionPrevious.assign(point)
  return point
 })()}
 // This translucent layer must draw after the ground, outside the opaque stage.
 const mesh=new T.InstancedMesh(g,mat,room),m=new T.Matrix4(),color=new T.Color()
 mesh.name='Pine duff'
 mesh.renderOrder=-12
 mesh.frustumCulled=false
 mesh.receiveShadow=quality!=='low'
 mesh.instanceMatrix=new T.StorageInstancedBufferAttribute(mesh.instanceMatrix.array,16).setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,color)
 mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 root.add(mesh)
 function anchor(n,distance){
  const stone=n.type==='rock',r=stone?n.s*1.72:.71+3.51*n.radius
  if(distance>20*20||n.y<.07)return
  const {x,y,z}=n,C=cos(n.angle),S=sin(n.angle)
  if(n.gradient?.revision!==chart.version||!n.gradient){
   const a=r*.47,at=(u,v)=>chart.height(x+u,z+v),dx=(at(a,0)-at(-a,0))/(2*a),dz=(at(0,a)-at(0,-a))/(2*a)
   n.gradient={dx,dz,revision:chart.version,lie:spots.map(([u,v])=>{const X=r*(C*u-S*v),Z=r*(S*u+C*v);return T.MathUtils.clamp(at(X,Z)-y-X*dx-Z*dz+.012,-2,2)})}
  }
  const {dx,dz}=n.gradient,c=r*C,s=r*S,fade=1-T.MathUtils.smoothstep(distance,14**2,20**2);if(fade<.02)return
  m.set(c,0,-s,x,c*dx+s*dz,fade,c*dz-s*dx,y+.024,s,0,c,z,0,0,0,1)
  if(mesh.count===room)return
  mesh.setMatrixAt(mesh.count,m)
  mesh.setColorAt(mesh.count,stone?color.setRGB(.34,.48,.59):color.setRGB(1,1,1))
  lie.array.set(n.gradient.lie,16*mesh.count++)
 }
 // A bare stone landing can be just a few steps from the first patch.
 // Submit the empty batch once with the axe cuts as a loading spare.
 let first=true
 return {anchor,begin(){mesh.count=0},end(late){
  // Keep the actual layout for the first exposed shore. No dummy trees.
  const approach=late?.all&&late.atSea
  if(approach)mesh.userData.approach=true
  mesh.visible=first||mesh.count>0||!!approach
  first=false
  if(mesh.count)for(const a of [mesh.instanceMatrix,mesh.instanceColor,lie])a.needsUpdate=true
 }}
}

// A fruiting body has a fluted skirt, pale gills and a sunken amber cap.
function chanterelle(){
 const g=new T.BufferGeometry(),position=[],color=[],index=[]
 const rings=[[.023,-.041],[.019,.063],[.067,.096],[.079,.133],[.054,.122],[.001,.089]]
 for(let i=0;i<rings.length;i++){
  const [radius,y]=rings[i]
  for(let j=0;j<9;j++){
   const a=j*tau/9
   const w=sin(3*a)+.51*cos(4*a)
   const d=radius*(1+.16*w)
   position.push(cos(a)*d+.19*y,y+.16*radius*w,sin(a)*d)
   if(i<3)color.push(.71,.47,.17)
   else color.push(.84,.32,.037)
   if(i){
    const b=9*i+j,c=9*i+(j+1)%9
    index.push(b-9,b,c-9,b,c,c-9)
   }
  }
 }
 g.setAttribute('position',new T.Float32BufferAttribute(position,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}
// Three broad leaves below the bloom, three cupped petals above it.
// Like the mushrooms these grow in small colonies in the duff.
function trillium(){
 const g=new T.BufferGeometry(),pos=[],color=[],index=[]
 function blade(a,y,l,w,h,rgb){
  const leaf=h<.01
  for(let n=0;n<=6;n++){
   const u=n/6,spread=sin(u*Math.PI)**(leaf?.84:.56)
   const i=pos.length/3
   for(const side of [-1,0,1]){
    const v=side*w*spread*(leaf?1.23-.59*u:.76+.42*u)
    const t=u*h+spread*((leaf?.015:-.007)+abs(side)*.009)
    pos.push(u*l*cos(a)-v*sin(a),y+t,u*l*sin(a)+v*cos(a))
    const k=(.61+.46*u+.2*spread)*(side?(side<0?.91:.82):1.03)
    color.push(rgb[0]*k,rgb[1]*k,rgb[2]*k)
   }
   if(n)for(const k of [i,i+1])index.push(k-3,k-2,k,k,k-2,k+1)
  }
 }
 for(let j=0;j<3;j++){
  const a=j*tau/3,i=pos.length/3
  for(const k of [a,a+tau/3]){
   for(const y of [-.045,.325]){
    pos.push(.005*cos(k),y,.005*sin(k));color.push(.046,.098,.021)
   }
  }
  index.push(i,i+1,i+2,i+2,i+1,i+3)
  blade(a,.228,.154,.056,-.036+.039*sin(a),[.062,.154,.032])
  blade(a+.84,.32,.054,.024,.021+.009*sin(a),[1,.97,.87])
  blade(a,.324,.015,.006,.018,[1,.54,.04])
 }
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(index);g.computeVertexNormals()
 return g
}

export function lowGrowth(group,clock,quality,chart){
 if(quality==='low')return ()=>{}
 const mat=windy(leafy(new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})),clock)
 snowOn(mat,true)
 const kinds=[1,2,3].map(i=>group('Fescue • blades '+i,sward(i,quality==='high'?58:42,{width:.0135,reach:.62,wild:1.25}),mat,900))
 const fruit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const gold=group('Forest chanterelles',chanterelle(),fruit,110,true)
 const flower=group('White trilliums',trillium(),fruit,170,true)
 const p=new T.Object3D(),land=(chart.source||chart).country
 return function tuft(x,y,z,h,d,k,angle,excluded){
  if(h===0)return
  if(k<4||k===6||k===7||k===12||k===13){
   const grass=kinds[Math.floor(abs(angle*7)%3)]
   p.position.set(x,y-.061,z)
   p.rotation.set(0,angle,0)
   p.scale.set(.95,k===6||k===7?.5*h:1.05*h,.95)
   p.updateMatrix()
   const s=.74+.25*sin(angle)
   if(k===1||k===2)grass(p.matrix,s*1.85,s*1.28,s*.95)
   else grass(p.matrix,s*1.2,s*1.3,s*1.2)
  }
  if(weathering.snow>.15||d>64||y<1)return
  const bloom=smoothstep(weathering.spring,.13,.47)
  if(cos(angle*37)<.984-.089*bloom||sin(angle)<.5||land&&land.kind(x,z)!==0)return
  for(let j=0;j<4;j++){
   const a=angle+j*2.399
   const size=(.54+.43*abs(sin(7*a)))*(1-T.MathUtils.smoothstep(d,36,64))
   const u=x+cos(a)*.18,v=z+sin(a)*.16
   if(reserved(chart.source||chart,u,v)||excluded({x:u,z:v}))continue
   const level=chart.height(u,v)
   if(abs(y-level)>.14)continue
   p.position.set(u,level,v)
   p.rotation.set(.24*sin(2*a),a,.26*cos(a))
   p.scale.setScalar(size*(bloom?1.17*bloom:1))
   p.updateMatrix()
   if(bloom)flower(p.matrix,1+.14*sin(2*a))
   else gold(p.matrix,.81+.18*sin(2*a))
  }
 }
}

export function mapleLitter({leaves,bare},hue,light=1){
 const red=leaves*(1-bare*.55),dry=bare*.31
 return [light*(.19+dry+.6*red),light*(.34+.2*hue+(.34*hue-.245)*red),light*(.09+.04*hue-.04*red)]
}
