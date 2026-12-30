import {cloud,bubbles as airBubbles} from './webgpu/waterSpray.js'
import * as T from 'three/webgpu'
import {portFinds,diveBed} from '../shared/dives.js'
import {seeded} from '../shared/rules.js'
import {has,single} from './props.js'
import {Mason,sides,brass,gilt,granite,lime,oak,tau} from './portsMason.js'
import {band,lathe,moulding,norm} from './timbers.js'
import {wrought,worn} from './portsIronwork.js'
import {box,lid,hoard,chest} from './relics.js'
import {bell} from './portsTrades.js'
import {yard} from './shipwright.js'

// What lies on the bottom: strongboxes that went over the side, a drowned
// chapel with its bell still hung, and great shells with a pearl in them.
const {sin,cos,PI,abs}=Math
const verdigris=0x5f8f7c,drowned=0x8b8a74,wet=0x6d7264

// Everything down here has silt drifted against it and weed on its shoulders.
function bedding(b,seed,clear){
 const rand=seeded(seed)
 for(let i=0;i<17;i++){
  const a=tau*i/17+.3*rand(),r=clear+.12+rand()*.8,s=(.1+rand()*.24)*(cos(a)>.5?.6:1)
  b.put('boulder'+(1+i%4),r*sin(a),-.07-.12*s,r*cos(a),a*3,s,[wet,0x7d7a66,0x59604f][i%3],.2*rand())
 }
 for(let i=0;i<44;i++){
  const a=tau*rand(),r=clear+.05+rand()*1.1,x=r*sin(a),z=r*cos(a),h=.25+rand()*.6*(cos(a)>.4?.5:1),lean=rand()*tau,c=[0x5a7a3c,0x3f6b4a,0x71803d][i%3]
  if(z>.3&&abs(x)<.5)continue
  for(let k=0;k<6;k++){
   const g=lean+k*1.7,w=.016+.012*rand(),l=h*(.6+.4*rand()),sx=cos(g),sz=sin(g)
   band(b,'plain',6,(j,e)=>{const t=j/6,o=(e*2-1)*w*(1-t**3)*(1+.3*sin(t*17+k)),d=.34*t*t*l+.03*sin(t*8+g);return [[x+sx*d-sz*o,l*t-.04,z+sz*d+sx*o],norm([sx*.5,.55,sz*.5+.3]),0,0,c,.35+.75*t]})
   band(b,'plain',6,(j,e)=>{const t=j/6,o=((1-e)*2-1)*w*(1-t**3)*(1+.3*sin(t*17+k)),d=.34*t*t*l+.03*sin(t*8+g);return [[x+sx*d-sz*o,l*t-.04,z+sz*d+sx*o],norm([-sx*.5,.55,-sz*.5-.3]),0,0,c,.3+.6*t]})
  }
 }
}
// A strongbox settled at a tilt among the stuff that went down with it.
function wreck(b){
 bedding(b,301,.78)
 b.tube('oak',0x574a3a,[[-1.5,-.12,-.55],[-.4,.04,-.72],[.7,.16,-.66],[1.45,.05,-.5]],t=>.075-.02*t,9)
 for(let i=0;i<4;i++){const x=-1+i*.62;moulding(b,'oak',0x5d5140,[[x,-.1,-.6],[x+.05,.34,-.72],[x+.02,.72,-.98],[x-.04,.95+.1*(i%2),-1.32]],[1,0,0],[[-.045,-.05],[.045,-.05],[.045,.05],[-.045,.05]],{up:[0,0,1]})}
 for(const [n,x,z,a,s,t]of[['amphora',.92,.18,.6,.62,.95],['amphora',1.12,-.22,2,.55,1.3],['anchor',-1.05,.12,.7,.62,1.25],['cannon',-.95,-.86,.3,.4,0]])if(has(n))b.put(n,x,-.03,z,a,s,n==='amphora'?0xa8907a:0x7f8378,t)
 for(let i=0;i<14;i++){const a=i*2.4,r=.72+.05*i;lathe(b,'brass',i%3?gilt:0xc9cfca,r*cos(a)*.7,-.004,.42+.4*abs(sin(a))*r*.6,[[.03,0],[.03,.006],[.0001,.007]],9)}
}
function strongbox(b){box(b);for(let i=0;i<9;i++){const a=i*1.9;lathe(b,'lime',0xc9c2ae,-.5+.12*i,.41+.02*(i%2),.34*(i%2?1:-1),[[.022,0],[.014,.018],[.006,.02]],7)}}

// Two piers and the arch between them still stand, with the bell in its yoke.
function chapel(b){
 bedding(b,611,.95)
 for(const s of sides){
  const m=b.at(s*.98,0,-.65)
  m.box('stone',drowned,0,-.55,0,.98,.68,.96)
  moulding(m,'stone',lime,[[-.44,.16,.43],[.44,.16,.43],[.44,.16,-.43],[-.44,.16,-.43],[-.44,.16,.43]].map(p=>p),i=>[[-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[-1,0,1]][i],[[-.12,-.05],[.05,-.05],[.05,.02],[.0,.07],[-.12,.07]],{size:4.7,ends:false})
  // Clustered shafts about a square core.
  m.box('stone',drowned,0,.18,0,.4,1.36,.4)
  for(const [x,z]of[[1,1],[1,-1],[-1,1],[-1,-1],[0,1.12],[0,-1.12],[1.12,0],[-1.12,0]])lathe(m,'stone',granite,x*.2,.18,z*.2,[[.11,0],[.11,.05],[.085,.1],[.078,.16],[.074,1.16],[.095,1.2],[.08,1.23],[.12,1.34],[.12,1.4]],12)
  moulding(m,'stone',lime,[[-.3,1.62,.3],[.3,1.62,.3],[.3,1.62,-.3],[-.3,1.62,-.3],[-.3,1.62,.3]],i=>[[-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[-1,0,1]][i],[[-.2,-.05],[.0,-.05],[.05,.0],[.05,.06],[-.2,.06]],{size:4.7,ends:false})
 }
 const n=13
 for(let i=0;i<n;i++){
  // Voussoirs, each cut to its own angle, the keystone standing proud.
  const a=PI-i/n*PI-.012,c=PI-(i+1)/n*PI+.012,k=i===6,R=k?1.36:1.26,r=k?.72:.76,d=k?.33:.28,o=(k?.0:.012*sin(i*5))
  const p=(t,q,z)=>[q*cos(t),1.7+q*sin(t)+o,-.65+z],col=[drowned,granite,0x9d987e,lime][k?3:(i*7)%3]
  const q=[p(a,r,d),p(c,r,d),p(c,R,d),p(a,R,d)],w=[p(a,r,-d),p(c,r,-d),p(c,R,-d),p(a,R,-d)]
  b.face('stone',col,...q);b.face('stone',col,w[1],w[0],w[3],w[2]);b.face('stone',col,q[3],q[2],w[2],w[3]);b.face('stone',col,w[0],w[1],q[1],q[0],.7);b.face('stone',col,w[0],q[0],q[3],w[3],.8);b.face('stone',col,q[1],w[1],w[2],q[2],.8)
 }
 moulding(b,'oak',0x5a4c3a,[[-.86,1.52,-.65],[-.3,1.545,-.65],[.3,1.545,-.65],[.86,1.52,-.65]],[0,0,1],[[-.09,-.1],[.09,-.1],[.1,-.08],[.1,.08],[.09,.1],[-.09,.1],[-.1,.08],[-.1,-.08]])
 for(const s of sides)b.tube('brass',worn,[[s*.13,1.5,-.55],[s*.13,1.66,-.55],[s*.13,1.66,-.75],[s*.13,1.4,-.75],[s*.05,1.34,-.65]],.016,6)
 bell(b.at(0,0,-.65),0,.76,0,.47,{metal:verdigris,stock:false})
 // The altar slab the seal lies on, and what has fallen round it.
 b.box('stone',granite,0,-.4,.24,1.1,.76,.74)
 moulding(b,'stone',lime,[[-.62,.4,.68],[.62,.4,.68],[.62,.4,-.2],[-.62,.4,-.2],[-.62,.4,.68]],i=>[[-1,0,1],[1,0,1],[1,0,-1],[-1,0,-1],[-1,0,1]][i],[[-.2,-.05],[.0,-.05],[.045,.0],[.045,.05],[-.2,.05]],{size:4.7,ends:false})
 b.face('stone',lime,[-.62,.45,.68],[.62,.45,.68],[.62,.45,-.2],[-.62,.45,-.2])
 for(const [x,y,z,a,t]of[[1.62,.13,.62,.4,1.45],[-1.62,.1,.1,2.2,1.6]]){
  const p=[cos(a)*.55,cos(t)*.3,sin(a)*.55]
  b.tube('stone',granite,[[x-p[0],y-p[1],z-p[2]],[x,y+.02,z],[x+p[0],y+p[1],z+p[2]]],k=>.19-.03*k,14)
 }
 if(has('candlestick'))for(const s of sides)b.put('candlestick',s*.44,.45,.05,s,1,0x8fa58c)
 if(has('chalice'))b.put('chalice',-.3,.45,.42,1,.7,0xa0ad84,0,1.4)
}

// A giant clam: five deep folds, frilled at the lip, nacre inside.
const nacre=new T.MeshPhysicalMaterial({name:'Nacre',vertexColors:true,roughness:.32,side:T.DoubleSide,iridescence:.55,iridescenceIOR:1.5})
function valve(upper){
 const pos=[],col=[],index=[],N=120,M=26,c=new T.Color(),chalk=new T.Color(0xcfc3a2),moss=new T.Color(0x6f7a56),inner=new T.Color(0xf3dcd6),deep=new T.Color(0xc6a3bd),lip=new T.Color(0x3f8f97)
 for(const out of [0,1])for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  const u=i/N*2-1,t=j/M,a=u*1.42,fold=cos(u*PI*5),edge=t**3
  const r=t*(.72+.07*fold*edge+.03*(1-u*u)),cup=.34*sin(PI*Math.min(1,t*.62+.02))*(1-.35*u*u)
  const frill=.075*fold*edge+.012*sin(t*46+u*3)*t*out
  let x=r*sin(a)*1.05,z=r*cos(a)-.02,y=-cup+.34*t*t*.72+frill-(out?.018:0)*(1-t*.6)
  pos.push(x,upper?-y:y,z)
  if(out)c.copy(chalk).lerp(moss,.5+.5*sin(u*31+t*17)*sin(t*23-u*9)).multiplyScalar(.6+.35*t+.1*fold)
  else c.copy(deep).lerp(inner,Math.min(1,t*1.5)).lerp(lip,Math.max(0,(t-.84)/.16)**2*.9).multiplyScalar(.5+.5*Math.min(1,t*1.4+.2))
  c.toArray(col,col.length)
 }
 const w=N+1,half=w*(M+1)
 for(const out of [0,1])for(let j=0;j<M;j++)for(let i=0;i<N;i++){const p=out*half+j*w+i,q=[p,p+1,p+w,p+1,p+w+1,p+w];index.push(...((out===1)!==upper?q:q.reverse()))}
 for(let i=0;i<N;i++){const p=M*w+i,q=p+half,l=[p,p+1,q,p+1,q+1,q];index.push(...(upper?l.reverse():l))}
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(index);g.computeVertexNormals()
 const m=new T.Mesh(g,nacre);m.receiveShadow=true
 return m
}
function shell(){
 const g=new T.Group(),b=new Mason(),low=valve(false),high=valve(true)
 bedding(b,77,.72)
 low.position.set(0,.33,-.36);high.position.set(0,.36,-.36);high.rotation.x=-1.02
 // The soft mantle the pearl sits in.
 band(b,'plain',1,(i,e)=>[[0,0,0],[0,1,0],0,0,0])
 for(let k=0;k<5;k++)band(b,'plain',40,(i,e)=>{const a=i/40*tau,q=(k+e)/5,r=.34*q*(1+.07*sin(a*9)*q),y=.29+.07*sin(PI*q)*(1+.25*sin(a*9))-.12*(1-q)**2;return [[r*cos(a)*1.25,y,.02+r*sin(a)*.8],norm([cos(a)*(q-.4),1,sin(a)*(q-.4)]),0,0,q>.7?0x7a5a9a:0xb9849c,.7+.4*sin(a*18)*q*.3]})
 g.add(b.finish(yard()),low,high)
 return g
}
function pearl(){
 const g=new T.SphereGeometry(.13,40,28),n=g.attributes.normal,rgb=new Float32Array(n.count*3),c=new T.Color(),a=new T.Color(0xfff3e4),d=new T.Color(0xd9b6c9),e=new T.Color(0xb7d6d8)
 for(let i=0;i<n.count;i++){const y=n.getY(i),x=n.getX(i);c.copy(a).lerp(d,.5-.5*y).lerp(e,.22+.22*sin(x*7+y*5)).toArray(rgb,i*3)}
 g.setAttribute('color',new T.BufferAttribute(rgb,3))
 const m=new T.Mesh(g.translate(0,.44,.04),new T.MeshPhysicalMaterial({name:'Pearl',vertexColors:true,roughness:.14,iridescence:.8,iridescenceIOR:1.6,emissive:0xffe9da,emissiveIntensity:.22,clearcoat:.6,clearcoatRoughness:.1}))
 return m
}
// A guild seal the size of a dinner plate, struck in bronze.
function seal(b){
 lathe(b,'brass',brass,0,.455,.3,[[.2,0],[.215,.008],[.215,.03],[.2,.042],[.172,.042],[.165,.034],[.0001,.034]],40)
 lathe(b,'brass',gilt,0,.489,.3,[[.15,0],[.146,.006],[.14,.006],[.136,0]],40)
 for(let i=0;i<8;i++){const a=i*PI/4,l=i%2?.07:.115,w=.02,p=[cos(a),sin(a)],y=.49;for(const f of sides)b.face('brass',f>0?gilt:brass,...(f>0?[[0,y+.016,.3],[p[0]*l,y+.002,.3+p[1]*l],[(p[0]-p[1])*w*.9,y,.3+(p[1]+p[0])*w*.9]]:[[0,y+.016,.3],[(p[0]+p[1])*w*.9,y,.3+(p[1]-p[0])*w*.9],[p[0]*l,y+.002,.3+p[1]*l]]))}
 b.tube('brass',worn,Array.from({length:15},(_,i)=>{const a=i/14*tau;return [.045*cos(a),.5+.0*a,.055+.045*sin(a)]}),.008,6)
}
const cast=(draw,palette=yard())=>{const b=new Mason();draw(b);return b.finish(palette)}

function bubbles(){
 const geo=cloud(16)
 for(const name of ['centre','before'])geo.setAttribute(name,new T.InstancedBufferAttribute(new Float32Array(16*3),3).setUsage(T.DynamicDrawUsage))
 const plume=new T.Mesh(geo,airBubbles())
 plume.frustumCulled=false
 return plume
}

// A marker cask rides over each find, and the bubble trail follows the line
// down to it. Both disappear once the crew hauls it in.
function create(scene,site){
 const root=new T.Group(),bed=new T.Group()
 root.name=site.label
 root.position.set(site.x,0,site.z)
 root.rotation.y=site.yaw
 scene.add(root)
 const {kind}=site
 // Only the fitting, pearl or seal returns a glint through the silt.
 // Keep the shipyard's brass alone and the wreck around it dark.
 let loot,hinge,catchlight
 if(kind!=='shell'){
  const brass=yard().brass
  catchlight=brass.clone();catchlight.kw=brass.kw
  catchlight.emissive.setHex(0xffcb72)
 }
 if(kind==='coffer'){
  const crate=new T.Group(),fittings={...yard(),brass:catchlight}
  hinge=cast(lid,fittings);hinge.position.set(0,.04+chest.H,-chest.D)
  loot=cast(hoard)
  crate.add(cast(strongbox,fittings),hinge,loot)
  crate.position.set(0,-.02,.02);crate.rotation.set(.05,0,-.07)
  bed.add(cast(wreck),crate)
 }else if(kind==='shell'){loot=pearl();catchlight=loot.material;bed.add(shell(),loot)}
 else{loot=cast(seal,{...yard(),brass:catchlight});bed.add(cast(chapel),loot)}
 const cork=single('buoy'),plume=bubbles()
 root.add(bed,cork,plume)
 return {root,bed,loot,hinge,cork,plume,catchlight}
}

export function diveSites(scene,terrain){
 const sites=portFinds.map(site=>({site,art:null}))
 return (g,camera)=>{
  const {x,z}=camera.position
  for(const entry of sites){
   const {site}=entry,d=(site.x-x)**2+(site.z-z)**2
   if(d>40*40){
    if(entry.art)entry.art.root.visible=false
    continue
   }
   const y=diveBed(terrain,site)
   if(y===null){
    if(entry.art)entry.art.root.visible=false
    continue
   }
   const {root,bed,loot,hinge,cork,plume,catchlight}=entry.art??=create(scene,site)
   const claimed=!!g.w.salvage?.[site.id],time=g.clock+site.z
   root.visible=true
   bed.visible=d<16*16
   bed.position.y=y
   // Tilt with the shelf so the uphill edge stays exposed.
   if(bed.visible){
    const dx=sin(site.yaw)*.5,dz=cos(site.yaw)*.5
    bed.rotation.x=-Math.atan(terrain.height(site.x+dx,site.z+dz)-terrain.height(site.x-dx,site.z-dz))
   }
   cork.visible=!claimed
   const range=Math.sqrt(d+(camera.position.y-y-.48)**2)
   const light=Math.max(g.day??1,g.p?.tool==='lantern'?.81:0)
   const glint=(.065+1.55*T.MathUtils.smoothstep(range,2,8))*(1-T.MathUtils.smoothstep(range,8,11))
   catchlight.emissiveIntensity=!claimed&&g.swimmer?.submerged?glint*light:0
   // A chest only shows its gold on the way to the surface.
   loot.visible=hinge?claimed&&g.clock-(entry.opened??=entry.seen?g.clock:-99)<5:!claimed
   entry.seen=true
   if(hinge){
    if(claimed){
     entry.opened??=g.clock
     hinge.rotation.x=-1.85*(1-Math.exp(-9*(g.clock-entry.opened)))
    }else hinge.rotation.x=0
   }
   plume.visible=!claimed&&bed.visible&&camera.position.y<.65
   if(claimed)continue
   const dx=.48+.072*sin(time*1.6),c=cos(site.yaw),s=sin(site.yaw)
   cork.position.set(dx,g.seaWave?.(site.x+c*dx+s*.14,site.z-s*dx+c*.14,g.clock)??0,.14)
   cork.rotation.set(.14*cos(2*time),time*.42,.17*sin(2.7*time))
   if(!plume.visible)continue
   const {centre:p,before}=plume.geometry.attributes
   before.array.set(p.array);before.needsUpdate=true
   for(let i=0;i<p.count;i++){
    const age=(time*.76/(-y)+i*.38197)
    const f=age-Math.floor(age)
    p.setXYZ(i,.31+.17*f+.102*sin(time+i*2),(y+.68)*(1-f),.14+.1*cos(time*1.2+i))
   }
   p.needsUpdate=true
  }
 }
}
