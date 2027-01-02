import * as T from 'three/webgpu'
import {ghostly,mote,sheetMaterial,lineMaterial,meltMaterial,swarmMaterial} from './webgpu/imageEcho.js'
import {drops} from './webgpu/imageDrops.js'
import {Mason,tau} from './portsMason.js'
import {band,lathe,norm} from './timbers.js'
import {makeFolk} from './folk.js'
import {makeBeast} from './beasts.js'
import {inferno} from './flames.js'
import {glowball} from './beacons.js'
import {seeded} from '../shared/rules.js'
const {sin,cos,PI,abs,min,max,hypot,pow}=Math

// Water that is not there now, ice that has gone, and a river nobody has seen.
function sheet(u,kind,w,d,{w0=8,edge=6,cut=0}={}){
 const ice=kind==='ice',g=new T.PlaneGeometry(w,d,ice?48:1,ice?48:1);g.rotateX(-PI/2)
 const m=sheetMaterial(u,kind,w,d,w0,edge,cut)
 const o=new T.Mesh(g,m);o.renderOrder=902;return o
}
// A line of light laid over the lake, as wide as w, through the points given.
function ribbon(u,points,w,{hot=false,speed=1,high=0}={}){
 const pos=[],run=[],ix=[];let s=0
 for(let i=0;i<points.length;i++){
  const [x,y,z]=points[i],a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],l=hypot(b[0]-a[0],b[2]-a[2])||1,nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l
  if(i)s+=hypot(x-points[i-1][0],z-points[i-1][2])
  for(const f of [-1,1]){high?pos.push(x,y+(f+1)*high/2,z):pos.push(x+nx*w/2*f,y,z+nz*w/2*f);run.push(s,f)}
  if(i){const q=i*2;ix.push(q-2,q-1,q,q-1,q+1,q)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('run',new T.Float32BufferAttribute(run,2));g.setIndex(ix)
 const m=lineMaterial(u,s,hot,speed,high)
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=903;return o
}
// Rock thrown up white and coming down red. Each piece has its own hour.
function geyser(u,n,{up=17,wide=5,size=1,every=5,fall=9.8,rng}){
 const seed=new Float32Array(n*4);for(let i=0;i<n*4;i++)seed[i]=rng()
 const o=new T.Mesh(drops(new Float32Array(n*3),seed),meltMaterial(u,up,wide,size,every,fall))
 o.frustumCulled=false;o.renderOrder=904;return o
}
// Points spread evenly over whatever has been built.
function scatter(mesh,n,rng){
 const p=mesh.geometry.attributes.position,ix=mesh.geometry.index,tris=ix.count/3,sum=new Float32Array(tris),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),v=(o,i)=>o.fromBufferAttribute(p,ix.getX(i))
 let all=0
 for(let i=0;i<tris;i++){v(a,i*3);v(b,i*3+1);v(c,i*3+2);all+=b.sub(a).cross(c.sub(a)).length();sum[i]=all}
 const at=new Float32Array(n*3),seed=new Float32Array(n*4)
 for(let i=0;i<n;i++){
  const want=rng()*all;let lo=0,hi=tris-1;while(lo<hi){const m=lo+hi>>1;sum[m]<want?lo=m+1:hi=m}
  let u=rng(),w=rng();if(u+w>1){u=1-u;w=1-w}
  v(a,lo*3);v(b,lo*3+1);v(c,lo*3+2)
  at[i*3]=a.x+(b.x-a.x)*u+(c.x-a.x)*w;at[i*3+1]=a.y+(b.y-a.y)*u+(c.y-a.y)*w;at[i*3+2]=a.z+(b.z-a.z)*u+(c.z-a.z)*w
  for(let j=0;j<4;j++)seed[i*4+j]=rng()
 }
 return {g:drops(at,seed),area:all/2}
}

export function makeVision(scene,chart,g,e,palette,quality){
 const root=new T.Group();root.name='Echo · '+e.name;root.position.set(e.x,e.y,e.z);root.rotation.y=e.yaw;root.visible=false;scene.add(root)
 const u={k:{value:0},t:{value:0},power:{value:1},top:{value:8},haze:{value:0},idle:{value:0},burn:{value:0},screen:{value:800},tint:{value:new T.Color(e.tint)}}
 const solid=ghostly(u),lit=ghostly(u,{lit:true}),dust=mote(u),extra=[],own=[solid,lit],moves=[],folk=[],beasts=[],fires=[],glows=[],canvases=[]
 const paint=new Proxy({},{get:(_,k)=>k==='lit'||k==='fire'?lit:solid}),rng=seeded(e.index*977+5),many={low:.35,balanced:.7,high:1}[quality]||.7
 const c=cos(e.yaw),s=sin(e.yaw),toWorld=(x,z)=>({x:e.x+c*x+s*z,z:e.z-s*x+c*z})
 const veiled=(m,mat)=>{
  // One mesh for the depth, one to be seen.
  m.material=mat;m.renderOrder=901;m.castShadow=m.receiveShadow=false
  const back=m.isInstancedMesh?new T.InstancedMesh(m.geometry,mat.veil,m.count):new T.Mesh(m.geometry,mat.veil)
  if(m.isInstancedMesh)back.instanceMatrix=m.instanceMatrix
  back.renderOrder=900;back.frustumCulled=m.frustumCulled;m.add(back);if(m.isInstancedMesh){m.remove(back);(m.parent||root).add(back);back.position.copy(m.position)}
  return m
 }
 const kit={root,u,e,g,chart,scene,quality,rng,toWorld,palette,site:{id:'echo.'+e.id,yaw:e.yaw,index:e.index},
  ground:(x,z)=>{const p=toWorld(x,z);return chart.height(p.x,p.z)-e.y},
  local:(x,z)=>({x:c*(x-e.x)-s*(z-e.z),z:s*(x-e.x)+c*(z-e.z)}),
  // Draws into a mason and hangs the result in the vision. motes: how thick the light is.
  part(draw,{x=0,y=0,z=0,a=0,motes=1,to=root,swim=0,see}={}){
   const b=new Mason();draw(b)
   const o=b.finish(paint);o.position.set(x,y,z);o.rotation.y=a;o.rotation.order='YXZ';to.add(o)
   const skin=swim||see?ghostly(u,{swim,see}):null;if(skin)own.push(skin)
   for(const m of [...o.children]){
    if(!m.isMesh)continue
    veiled(m,m.material===lit?lit:skin||solid)
    if(!motes||m.material===lit)continue
    const {g:points,area}=scatter(m,10,rng);points.dispose()
    const n=min(9000,round(area*26*motes*many));if(n<12)continue
    const q=new T.Mesh(scatter(m,n,rng).g,dust);q.frustumCulled=false;q.renderOrder=904;m.add(q)
   }
   return o
  },
  // The same thing many times over. place(i) gives x,y,z,turn,scale.
  crowd(draw,n,place,{to=root}={}){
   const b=new Mason();draw(b)
   const o=b.finish(paint),out=[],p=new T.Object3D();p.rotation.order='YXZ'
   for(const m of [...o.children]){
    const q=new T.InstancedMesh(m.geometry,m.material,n);q.frustumCulled=false
    for(let i=0;i<n;i++){const [x,y,z,a=0,k=1,pitch=0,roll=0]=place(i);p.position.set(x,y,z);p.rotation.set(pitch,a,roll);p.scale.setScalar(k);p.updateMatrix();q.setMatrixAt(i,p.matrix)}
    to.add(q);veiled(q,m.material);out.push(q)
   }
   return {meshes:out,put(i,x,y,z,a=0,k=1,pitch=0,roll=0){p.position.set(x,y,z);p.rotation.set(pitch,a,roll);p.scale.setScalar(k);p.updateMatrix();for(const q of out){q.setMatrixAt(i,p.matrix);q.instanceMatrix.needsUpdate=true}}}
  },
  people(list){const f=makeFolk(kit,list.map((o,i)=>({id:'p'+i,people:'human',far:160,turns:false,...o,ghost:u})));folk.push(f);for(const q of f.all){q.body.renderOrder=901;if(q.veil)q.veil.renderOrder=900}return f},
  beast(kind,o={}){
   const m=makeBeast(kind,o),skin=ghostly(u,{plain:true,dim:o.dim});own.push(skin)
   m.mesh.material=skin;m.mesh.renderOrder=901;m.mesh.castShadow=m.mesh.receiveShadow=false
   const veil=new T.SkinnedMesh(m.mesh.geometry,skin.veil);veil.renderOrder=900;veil.bind(m.mesh.skeleton,m.mesh.bindMatrix);veil.boundingSphere=m.mesh.boundingSphere;m.group.add(veil);m.veil=veil
   ;(o.to||root).add(m.group);beasts.push(m);return m
  },
  sheet(kind,w,d,o={}){const m=sheet(u,kind,w,d,o);m.position.set(o.x||0,o.y||0,o.z||0);(o.to||root).add(m);extra.push(m);return m},
  // Snow, sparks, flies: n of them in a box, each on its own errand.
  swarm(n,w,h,d,{fall=0,size=1,wild=1,x=0,y=0,z=0}={}){
   n=round(n*many);const at=new Float32Array(n*3),seed=new Float32Array(n*4);for(let i=0;i<n;i++){at.set([(rng()-.5)*w,rng()*h,(rng()-.5)*d],i*3);seed.set([rng(),rng(),rng(),rng()],i*4)}
   const o=new T.Mesh(drops(at,seed),swarmMaterial(u,h,fall,size,wild))
   o.position.set(x,y,z);o.frustumCulled=false;o.renderOrder=904;root.add(o);extra.push(o);return o
  },
  // Winter brought along: snow lying on whatever the ground is, ragged at its edge.
  snow(rx,rz,{x=0,z=0}={}){
   const n=56,pos=[],hue=[],ix=[],c=new T.Color(),lo=new T.Color(0x7891ad),hi=new T.Color(0xc4d6e8)
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const X=x+(i/n-.5)*2*rx,Z=z+(j/n-.5)*2*rz;pos.push(X,kit.ground(X,Z)+.17+.09*sin(X*.7)*sin(Z*.9),Z);c.copy(lo).lerp(hi,max(0,min(1,.62+.3*sin(X*.43+2*sin(Z*.31))+.25*sin(Z*.9+X*.22))));hue.push(c.r,c.g,c.b)
    const q=j*(n+1)+i
    if(i<n&&j<n&&hypot((i+.5)/n*2-1,(j+.5)/n*2-1)+.09*sin(i*1.7)*sin(j*2.3)+.05*sin(i*.6+j*.8)<.98)ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(hue,3));g.setIndex(ix);g.computeVertexNormals()
   return kit.mesh(g,{see:.96})
  },
  ribbon(points,w,o){const m=ribbon(u,points,w,o);root.add(m);extra.push(m);return m},
  lamp(x,y,z,{hex=0xffb45a,size=1.6,to=root,power=1}={}){const m=glowball(hex,size);m.position.set(x,y,z);m.renderOrder=905;to.add(m);glows.push({m,power});return m},
  // Each fire has its own power curve. Sharing one uniform put out the Belle’s first two fires.
  fire(list,{to=root}={}){const m=inferno(list,'echo-'+e.id+'-'+fires.length);m.frustumCulled=false;m.renderOrder=905;to.add(m);fires.push(m);return m},
  // Lettering, for a sign or the side of something.
  letters(text,w,h,{ink='#f6ead0',ground=null,font='600 {}px "Barlow Condensed",sans-serif',size=.72,to=root,x=0,y=0,z=0,a=0,draw,glow=1}={}){
   const q=document.createElement('canvas'),W=q.width=min(1024,round(160*w/h)),H=q.height=round(W*h/w),t=q.getContext('2d')
   if(ground){t.fillStyle=ground;t.fillRect(0,0,W,H)}
   if(draw)draw(t,W,H)
   else{t.fillStyle=ink;t.textAlign='center';t.textBaseline='middle';const lines=text.split('\n');lines.forEach((s,i)=>{let f=H*size/lines.length;t.font=font.replace('{}',round(f));const over=t.measureText(s).width/(W*.94);if(over>1)t.font=font.replace('{}',round(f/over));t.fillText(s,W/2,H*(i+.53)/lines.length)})}
   const map=new T.CanvasTexture(q);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;canvases.push(map)
   const mat=ghostly(u,{plain:true,map});own.push(mat)
   const m=veiled(new T.Mesh(new T.PlaneGeometry(w,h),mat),mat);m.position.set(x,y,z);m.rotation.y=a;to.add(m);return m
  },
  mesh(geometry,o={}){const mat=ghostly(u,{plain:!geometry.attributes.color,...o});own.push(mat);const m=veiled(new T.Mesh(geometry,mat),mat);(o.to||root).add(m);return m},
  empty(x=0,y=0,z=0,a=0,to=root){const o=new T.Group();o.position.set(x,y,z);o.rotation.y=a;o.rotation.order='YXZ';to.add(o);return o},
  geyser(n,{x=0,y=0,z=0,to=root,...o}={}){const m=geyser(u,round(n*many),{rng,...o});m.position.set(x,y,z);to.add(m);extra.push(m);return m},
  // The real country round cx,cz from above, size metres of it made w wide. It
  // lies the way the land does: its north is north.
  relief(cx,cz,size,w,{x=0,y=0,z=0,tall=3,sea=true,to=root,n=quality==='low'?64:96,tone,motes=1}={}){
   const o=kit.empty(x,y,z,-e.yaw,to),k=w/size,at=new Float32Array((n+1)*(n+1)*3),hue=new Float32Array(at.length),h=new Float32Array((n+1)*(n+1)),ix=[],c=new T.Color(),sand=new T.Color(0xc9b78c),lo=new T.Color(0x5d7449),hi=new T.Color(0xb39c8b),wet=new T.Color(0x2c6377),deep=new T.Color(0x0c2238)
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
    const q=j*(n+1)+i,u=i/n-.5,v=j/n-.5,far=hypot(u,v)*2;h[q]=far>1?-99:chart.height(cx+u*size,cz+v*size)
    at.set([u*w,max(-16,h[q])*k*tall,v*w],q*3);const H=h[q];tone?tone(c,H,cx+u*size,cz+v*size):H>2.4?c.copy(lo).lerp(hi,min(1,H/46)):H>0?c.copy(sand).lerp(lo,H/2.4):H>-1.2?c.setHex(0x7fb0b4):c.copy(wet).lerp(deep,min(1,-H/9));hue.set([c.r,c.g,c.b],q*3)
    if(i&&j){const a=q-n-2,b=q-n-1,d=q-1,all=[h[a],h[b],h[d],h[q]];if(min(...all)>-90&&(sea||max(...all)>0))ix.push(a,d,b,b,d,q)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(at,3));g.setAttribute('color',new T.BufferAttribute(hue,3));g.setIndex(ix);g.computeVertexNormals()
   const m=kit.mesh(g,{to:o,chart:w/2,see:.95});if(motes){const p=new T.Mesh(scatter(m,round(2600*motes*many),rng).g,dust);p.frustumCulled=false;p.renderOrder=904;m.add(p)}
   o.spot=(X,Z,up=0)=>[(X-cx)*k,max(0,chart.height(X,Z))*k*tall+up,(Z-cz)*k];o.k=k;return o
  },
  every(f){moves.push(f)}
 }
 return {root,u,kit,e,
  update(o){
   const {dt,t,camera,k,power,haze}=o
   root.visible=k>.001||u.idle.value>.001
   if(!root.visible)return
   u.t.value=t%5000;u.k.value=k;u.power.value=power;u.haze.value=haze;u.screen.value=innerHeight*.75*camera.projectionMatrix.elements[5]*(quality==='low'?.8:1)
   for(const f of moves)f(o)
   for(const f of folk)f.update({t,g,camera,night:true})
   for(const m of beasts)if(m.veil)m.veil.geometry=m.mesh.geometry
   for(const m of fires){const q=m.material.uniforms.power;if(q)q.value=(m.power??1)*k*power}
   for(const {m,power:p} of glows)m.material.uniforms.power.value=(m.power??1)*p*k*power*(1+.06*sin(t*7+m.position.x*3))
  },
  dispose(){
   for(const f of folk)f.dispose();for(const m of beasts)m.dispose()
   root.traverse(o=>{if(o.isGoods||o.isSkinnedMesh)return;o.geometry?.dispose();if(extra.includes(o))o.material.dispose()})
   for(const m of own){m.dispose();m.veil?.dispose()}
   for(const {m} of glows)m.material.dispose();for(const m of canvases)m.dispose();dust.dispose();root.removeFromParent()
  }
 }
}
const round=Math.round
export {band,lathe,norm,tau}

// --- things that turn up in more than one story
export const WOOD=0xa8865c,DARK=0x54402c,PALE=0xd9c49a
const BARK=0xc9a672
export const SOOT=0x2c2926,STEEL=0x8f989c,RED=0xa8402c,CREAM=0xece2c6,GREEN=0x3f6b4c
const ROOF=0x6f675b,STONE=[0x8d8578,0x9b9284,0x7c766c]
export const GLASS=0xffcf8a,SNOW=0xdfeaf2,CLOTH=0xb8ac94,NAVY=0x35506b

// Somebody seen from too far off to know who. poses are a pair of arms and legs.
export function soul(b,x,y,z,a=0,{pose='stand',tone=CLOTH,hat=0,skirt=false,h=1.72,lean=0}={}){
 const m=b.at(x,y,z,a),q=h/1.72,dark=0x6d6252,skin=0xe0b793,low=pose==='kneel'?-.46:pose==='sit'?-.42:0,L=lean||(pose==='push'?.42:pose==='haul'?-.4:pose==='bend'?.7:0)
 const hip=[0,(.92+low)*q,0],neck=[0,hip[1]+.52*q*cos(L),.52*q*sin(L)],up=t=>[0,1,2].map(i=>hip[i]+(neck[i]-hip[i])*t)
 if(skirt)lathe(m,'g',dark,0,low?hip[1]-.45:0,0,[[.34*q,0],[.29*q,.3],[.17*q,hip[1]-(low?hip[1]-.45:0)]],9)
 else for(const f of [-1,1]){
  const h0=[f*.09*q,hip[1],0],k0=pose==='sit'?[f*.11*q,hip[1]-.02,.44*q]:pose==='kneel'?[f*.12*q,.06,.24*q]:pose==='push'||pose==='haul'?[f*.1*q,.48*q,f*.16+(L>0?-.1:.12)]:[f*.1*q,.48*q,.03],f0=pose==='sit'?[f*.11*q,hip[1]-.46*q,.46*q]:pose==='kneel'?[f*.12*q,.05,-.24*q]:pose==='push'||pose==='haul'?[f*.1*q,.04,f*.3+(L>0?-.32:.3)]:[f*.1*q,.03,0]
  m.tube('g',dark,[h0,k0,f0],t=>(.085-.03*t)*q,6)
 }
 m.tube('g',tone,[up(-.06),up(.3),up(.72),up(1),up(1.09)],t=>[.14,.155,.185,.13,.05][round(t*4)]*q,8)
 // A belted tunic and a folded shoulder cape read against the snow.
 m.tube('g',tone,[up(-.31),up(.08)],t=>(.19-.04*t)*q,8)
 m.tube('g',DARK,[up(.06),up(.16)],.168*q,9)
 m.tube('g',hat===2?RED:DARK,[up(.76),up(1.03)],t=>(.235-.09*t)*q,9)
 const s=up(.93),arm=(f,e,w)=>m.tube('g',tone,[[f*.19*q,s[1],s[2]],[e[0]*f,s[1]+e[1],s[2]+e[2]],[w[0]*f,s[1]+w[1],s[2]+w[2]]].map(p=>p),t=>(.058-.018*t)*q,6)
 const arms={stand:[[.27,-.28,.0],[.25,-.52,.09]],point:null,push:[[.24,-.22,.24],[.2,-.12,.5]],haul:[[.24,-.2,.26],[.1,-.14,.52]],kneel:[[.27,-.2,.17],[.15,-.26,.4]],sit:[[.25,-.27,.08],[.16,-.4,.34]],cheer:[[.34,.12,.02],[.3,.42,.04]],bend:[[.22,-.3,.12],[.14,-.56,.2]],carry:[[.26,.06,.06],[.14,.3,.02]],wave:null}[pose]||[[.27,-.28,0],[.25,-.52,.09]]
 for(const f of [-1,1])f>0&&(pose==='wave'||pose==='point')?arm(f,pose==='wave'?[.36,.1,.02]:[.26,-.06,.26],pose==='wave'?[.34,.4,.06]:[.22,.02,.56]):arm(f,...arms)
 const c=[neck[0],neck[1]+.17*q,neck[2]+.03+.05*L]
 lathe(m,'g',skin,c[0],c[1]-.13*q,c[2],[[.02,0],[.075*q,.03*q],[.1*q,.12*q],[.095*q,.19*q],[.05*q,.25*q],[.0,.26*q]],9)
 if(hat===1)lathe(m,'g',tone,c[0],c[1]+.03*q,c[2],[[.2*q,0],[.2*q,.012],[.105*q,.025],[.1*q,.13*q],[.02,.14*q]],10)
 if(hat===2)lathe(m,'g',RED,c[0],c[1]+.02*q,c[2],[[.108*q,0],[.11*q,.05],[.08*q,.12*q],[.03,.17*q],[0,.18*q]],9)
}
// Bark or cedar, high at both ends. Bow at -Z. people sit in pairs from the front.
export function canoe(b,{L=7.6,B=1.2,colour=BARK,load=0,rise=.5,D=.42}={}){
 const n=22,wide=t=>B/2*pow(max(0,1-pow(abs(t),2.3)),.62)+.012,sheer=t=>D+rise*pow(abs(t),4.2),keel=t=>.12*pow(abs(t),5)-.12
 const at=(t,s,f)=>{const w=wide(t),y0=keel(t),y1=sheer(t);const a=s*PI/2;return [f*w*pow(sin(a),.8),y0+(y1-y0)*(1-cos(a)),t*L/2]}
 for(const f of [-1,1])for(let j=0;j<5;j++)band(b,'g',n,(i,e)=>{const t=i/n*2-1,s=(j+e)/5,p=at(t,s,f);return [p,norm([f*sin(s*PI/2)+.01*f,-cos(s*PI/2)*.8,.25*t]),0,0,colour,.8+.2*s]})
 for(const f of [-1,1])b.tube('g',DARK,Array.from({length:n+1},(_,i)=>{const t=i/n*2-1;return [f*wide(t),sheer(t),t*L/2]}),.025,5)
 for(let i=-3;i<=3;i++)b.beam('g',DARK,[-wide(i/4.4),sheer(i/4.4)-.05,i/4.4*L/2],[wide(i/4.4),sheer(i/4.4)-.05,i/4.4*L/2],.05,.03)
 for(let i=0;i<load;i++){const t=(i/(load-1||1)-.5)*1.1,q=i%2?.14:-.14;b.at(q*B*.6,.02,t*L/2,.2*sin(i*3)).box('g',i%3?0x9a7d58:0x7c5c43,0,0,0,.5*B/1.2,.36+.1*(i%2),.42)}
}
// Paddles that all go in together, hung on the boat's own middle.
export function paddlers(kit,to,list,{colour=[0xb8573d,0x6b7f94,0xbba070,0x58734f],hat=2,B=1.2,speed=2.5}={}){
 kit.part(b=>list.forEach(([x,z],i)=>soul(b,x,.06,z,PI,{pose:'kneel',tone:colour[i%colour.length],hat:hat===2&&i%3===2?1:hat})),{to})
 const all=list.map(([x,z],i)=>{const f=x>0?1:x<0?-1:i%2?1:-1,p=kit.part(b=>{b.beam('g',PALE,[0,.55,0],[0,-.72,0],.035);b.box('g',PALE,0,-1.1,0,.03,.5,.15)},{to,x:f*(B/2+.02),y:.62,z:z-.32,motes:.4});p.rotation.z=f*-.12;return p})
 kit.every(({t})=>{const w=t*speed;for(const p of all){p.rotation.x=.62*sin(w);p.position.y=.62+.16*max(0,cos(w))}})
}
export function tree(b,x,y,z,h,{colour=0x4f7a55,thin=1}={}){
 b.tube('g',DARK,[[x,y,z],[x,y+h*.5,z],[x,y+h,z]],t=>h*.017*(1-.85*t),6)
 const n=round(5+h*.35);for(let i=0;i<n;i++){const t=.34+.62*i/n,r=h*.15*(1.05-t)*1.5*thin,a=i*2.4;for(let j=0;j<4;j++){const q=a+j*tau/4+.3*sin(i*5+j),R=r*(.75+.5*abs(sin(i*3+j*7)));b.tube('g',colour,[[x,y+h*t,z],[x+R*.6*sin(q),y+h*t+R*.12,z+R*.6*cos(q)],[x+R*sin(q),y+h*t+R*.02,z+R*cos(q)]],u=>R*(.05+.13*sin(PI*min(1,u*.9+.1))),5)}}
}
// Fieldstone, laid in uneven courses.
export function stack(b,x,y,z,w,h){
 const n=max(1,round(h/.34))
 for(let i=0;i<n;i++){const s=w*(1-.14*i/n);b.box('g',STONE[(i*2)%3],x+.04*sin(i*2.7),y+i*h/n,z+.04*cos(i*1.9),s+.08*sin(i*5),h/n*.93,s+.07*cos(i*4))}
 b.box('g',STONE[2],x,y+h,z,w+.1,.13,w+.1)
}
// A house, a shop or a mill, w along the front, of squared logs or of limewash in
// an oak frame. holes on the front are shuttered windows, as [x,y,w,h].
export function house(b,x,y,z,w,d,h,{a=0,rise=d*.52,wall=CREAM,roof=ROOF,log=false,holes=[],chimney,lit=1,porch=0,door,walls=true,top=true}={}){
 const m=b.at(x,y,z,a),X=w/2,Z=d/2,o=.35
 if(walls){
 if(log){const n=round(h/.3);for(let i=0;i<n;i++){const yy=(i+.5)*h/n;for(const f of [-1,1]){m.beam('g',i%2?wall:0x9c7c56,[-X-.2,yy,f*Z],[X+.2,yy,f*Z],.2,h/n*.96);m.beam('g',i%2?0x9c7c56:wall,[f*X,yy,-Z-.2],[f*X,yy,Z+.2],.2,h/n*.96)}}}
 else{
  m.box('g',wall,0,0,0,w,h,d)
  // No post runs down through a window or the door.
  const open=px=>holes.some(([hx,,hw])=>abs(px-hx)<hw*.75)||door!==undefined&&abs(px-door)<.6
  for(const f of [-1,1]){
   for(const yy of h>4?[0,h*.5,h-.16]:[0,h-.16]){m.box('g',DARK,0,yy,f*Z,w+.08,.16,.08);m.box('g',DARK,f*X,yy,0,.08,.16,d+.08)}
   const across=max(2,round(w/1.5)),deep=max(2,round(d/1.5))
   for(let i=0;i<=across;i++){const px=-X+i*w/across;if(f<0||!open(px))m.box('g',DARK,px,0,f*Z,.15,h,.08)}
   for(let i=0;i<=deep;i++)m.box('g',DARK,f*X,0,-Z+i*d/deep,.08,h,.15)
   for(const e of [-1,1]){m.beam('g',DARK,[e*X,h*.62,f*(Z+.02)],[e*(X-w/across),h-.1,f*(Z+.02)],.1);m.beam('g',DARK,[f*(X+.02),h*.62,e*Z],[f*(X+.02),h-.1,e*(Z-d/deep)],.1)}
  }
 }
 }
 if(top){for(const f of [-1,1]){
  m.face('g',roof,...(f>0?[[-X-o,h-.14,Z+o],[X+o,h-.14,Z+o],[X+o,h+rise,0],[-X-o,h+rise,0]]:[[X+o,h-.14,-Z-o],[-X-o,h-.14,-Z-o],[-X-o,h+rise,0],[X+o,h+rise,0]]))
  m.face('g',wall,...(f>0?[[X,h,Z],[X,h,-Z],[X,h+rise*.96,0]]:[[-X,h,-Z],[-X,h,Z],[-X,h+rise*.96,0]]),null)
  // Courses of split shingle, the boards at the gable ends and the post under the ridge.
  for(let i=0;i<6;i++){const t=i/6,yy=h-.12+(rise+.12)*t,zz=f*(Z+o)*(1-t);m.beam('g',0x4a4137,[-X-o,yy+.02,zz],[X+o,yy+.02,zz],.06,.05)}
  for(const e of [-1,1])m.beam('g',DARK,[f*(X+o),h-.14,e*(Z+o)],[f*(X+o),h+rise,0],.14)
  if(!log)m.beam('g',DARK,[f*(X+.03),h,0],[f*(X+.03),h+rise*.9,0],.13)
 }
 m.beam('g',DARK,[-X-o,h+rise,0],[X+o,h+rise,0],.16)}
 if(!walls)return
 const zz=Z+(log?.13:.05)
 for(const [hx,hy,hw,hh] of holes){
  const W=hw*.72,H=hh*.82
  m.panel(lit?'lit':'g',lit?GLASS:SOOT,hx,hy,zz,W,H)
  for(const f of [-1,1]){m.box('g',0x6b4a30,hx+f*(W/2+hw*.19),hy,zz+.03,hw*.34,H,.06);for(const q of [.18,.72])m.box('g',SOOT,hx+f*(W/2+hw*.19),hy+H*q,zz+.065,hw*.34,.05,.012);m.box('g',DARK,hx+f*W/2,hy,zz+.02,.08,H,.07);m.beam('g',DARK,[hx-f*W/2,hy,zz+.025],[hx+f*W/2,hy+H,zz+.025],.028)}
  m.box('g',DARK,hx,hy+H,zz+.02,W+.22,.1,.09);m.box('g',DARK,hx,hy-.09,zz+.02,W+.22,.09,.14)
 }
 if(door!==undefined){m.box('g',0x6b4a30,door,0,zz,1,2,.08);for(const q of [-.25,0,.25])m.box('g',DARK,door+q,0,zz+.045,.03,2,.012);for(const q of [.4,1.5])m.box('g',SOOT,door-.08,q,zz+.055,.8,.08,.014);m.box('g',DARK,door,2,zz+.02,1.3,.16,.14)}
 if(chimney!==undefined)stack(m,chimney,h*.6,-.2,.74,h*.4+rise+.7)
 if(porch){m.box('g',WOOD,0,-.02,Z+porch/2,w,.16,porch);m.face('g',roof,[-X-.2,h*.82,Z+porch+.3],[X+.2,h*.82,Z+porch+.3],[X+.2,h*.98,Z],[-X-.2,h*.98,Z]);for(let i=0;i<=4;i++){const px=-X+.15+i*(w-.3)/4;m.beam('g',DARK,[px,.1,Z+porch-.1],[px,h*.83,Z+porch-.1],.18);for(const f of [-1,1])if(abs(px+f*.5)<X)m.beam('g',DARK,[px,h*.55,Z+porch-.1],[px+f*.45,h*.82,Z+porch-.1],.09)}}
}
export function bucket(b,x,y,z){lathe(b,'g',0x8a6238,x,y,z,[[0,0],[.16,0],[.21,.3]],10);lathe(b,'g',0x7fb8d8,x,y+.27,z,[[.19,0],[0,.01]],10);b.tube('g',DARK,[[x-.2,y+.29,z],[x,y+.52,z],[x+.2,y+.29,z]],.018,5)}
export function barrel(b,x,y,z,s=1){lathe(b,'g',0x96724a,x,y,z,[[.25*s,0],[.32*s,.28*s],[.33*s,.44*s],[.32*s,.6*s],[.25*s,.88*s],[0,.88*s]],11);for(const q of [.2,.68])lathe(b,'g',SOOT,x,y+q*s,z,[[.315*s,0],[.335*s,.02],[.315*s,.06*s]],11)}
export function crate(b,x,y,z,s=.7,a=0){const m=b.at(x,y,z,a);m.box('g',PALE,0,0,0,s,s*.7,s*.8);for(const f of [-1,1]){m.box('g',WOOD,f*s*.42,0,s*.41,s*.1,s*.7,.03);m.box('g',WOOD,0,f>0?s*.58:0,s*.41,s,s*.12,.035)}}
// A horse in harness, near enough. Walks when somebody moves its legs.
export function horse(kit,{to,x=0,z=0,y=0,a=0,colour=0x7a5638,speed=1.6}={}){
 const o=kit.empty(x,y,z,a,to)
 kit.part(b=>{
  b.tube('g',colour,[[0,1.32,-.92],[0,1.36,-.7],[0,1.26,-.1],[0,1.32,.5],[0,1.42,.86]],t=>[.12,.34,.33,.35,.2][round(t*4)],10)
  b.tube('g',colour,[[0,1.42,.62],[0,1.72,.98],[0,2.06,1.2]],t=>.25-.11*t,8);b.tube('g',colour,[[0,2.1,1.14],[0,1.98,1.42],[0,1.8,1.72]],t=>[.15,.13,.085][round(t*2)],8)
  for(const f of [-1,1])b.tube('g',colour,[[f*.07,2.16,1.14],[f*.1,2.34,1.16]],t=>.05*(1-.8*t),5)
  b.tube('g',SOOT,[[0,1.44,-.94],[0,1.2,-1.12],[0,.72,-1.14]],t=>.07-.02*t,6);b.tube('g',SOOT,[[0,1.7,.7],[0,1.98,.96],[0,2.24,1.12]],.075,5)
  lathe(b.at(0,1.52,.72),'g',DARK,0,-.2,0,[[.34,0],[.4,.1],[.34,.22]],12);b.beam('g',DARK,[.36,1.2,.7],[.36,1.0,-1.5],.05);b.beam('g',DARK,[-.36,1.2,.7],[-.36,1.0,-1.5],.05)
 },{to:o,motes:.8})
 const legs=[[-.19,.62,0],[.19,.62,PI],[-.19,-.72,PI],[.19,-.72,0]].map(([lx,lz,p])=>{const g=kit.part(b=>{b.tube('g',colour,[[0,0,0],[0,-.55,.03],[0,-.98,0]],t=>.14-.08*t,7);b.box('g',SOOT,0,-1.14,.02,.13,.17,.17)},{to:o,x:lx,y:1.14,z:lz,motes:.3});g.p=p;return g})
 kit.every(({t})=>{const go=o.go??1;for(const l of legs)l.rotation.x=.42*go*sin(t*speed*2.6+l.p);o.children[0].position.y=.02*go*abs(sin(t*speed*2.6))})
 return o
}
