import {keepsakes} from '../shared/trades.js'
import * as T from 'three'
import {Mason,sides,oak,soot,honey,gilt,brass} from './portsMason.js'
import {shell} from './portsInn.js'
import {crew} from './peoples/index.js'
import {lookOf} from './portsInnLooks.js'
import {fielded} from './portsTrades.js'
import {atmosphere} from './portsAir.js'
import {garment} from './garment.js'
import {firearm} from './firearms.js'
import cast from './gunCast.js'
import {size} from './props.js'
import {shopPoint,inShop,openShop} from '../shared/shops.js'
import {SHOP_KINDS,dressShop,tickShopDressing} from './shopDressing.js'

const {PI,min,max,round,hypot,abs}=Math
export function shopFront(b,p,l,k){
 const {shop:s,w,d}=p
 if(!k)shell(b,l,{w,d,...s},lookOf(l),0)
 if(k!==1)return
 const Z=d/2
 b.box('oak',soot,0,2.61,Z+1.13,min(w-.5,4.4),.67,.11)
 for(const f of sides){
  b.box('oak',oak,f*(s.door/2+.06),0,Z,.18,2.65,.39)
  b.box('stone',l.rock,f*(s.door/2+.06),0,Z,.28,.29,.46)
 }
 if(l.candle)l.candle(b,1.73,2.48,Z+.41,1.3)
 else b.lamp(1.73,2.48,Z+.41,1.1,{glow:1.3})
 b.beam('brass',brass,[1.73,2.54,Z],[1.73,2.54,Z+.42],.06)
}
const doorBase=new T.Matrix4(),doorSwing=new T.Matrix4()
function shopDoors(site,w,palette){
 if(site.shopDoors)return site.shopDoors
 const b=new Mason(),x=w/2
 b.box('oak',soot,x,.02,0,w,2.5,.09)
 for(const side of sides){
  const m=b.at(0,0,0,side<0?PI:0)
  for(const y of [.19,1.22])fielded(m,oak,side*x-w*.4,side*x+w*.4,y,y+(y>1?1.1:.82),.05,.09)
  for(const y of [.12,1.08,2.36])m.box('oak',honey,x*side,y,.055,w,.082,.052)
  m.box('oak',gilt,side*x*1.66,.91,.074,.105,.27,.06)
  m.round('oak',brass,side*x*1.66,1,.16,.064,.09,.064,10)
 }
 const src=b.finish(palette).children[0]
 const mesh=new T.InstancedMesh(src.geometry,src.material,Math.max(2,site.d.shops.length*2))
 mesh.name='Shop doors';mesh.castShadow=false;mesh.receiveShadow=true
 mesh.release=()=>{mesh.removeFromParent();mesh.dispose();mesh.geometry.dispose()}
 site.root.add(mesh);mesh.updateWorldMatrix(true,false);mesh.matrixAutoUpdate=false;mesh.matrixWorldAutoUpdate=false
 mesh.userData.next=0
 return site.shopDoors=mesh
}
function dresser(b,w,look){
 const n=round(w/.41)
 for(let j=0;j<n;j++)b.box('oak',look.shelf,(j+.5-n/2)*w/n,.04,-.18,w/n-.005,2.54,.08)
 for(const f of sides)b.box('oak',oak,f*(w/2-.04),.04,0,.09,2.57,.45)
 for(const y of [.56,1.04,1.54,2.04,2.61]){
  b.box('oak',honey,0,y-.065,0,w,.065,.46)
  b.box('brass',brass,0,y-.054,.234,w,.012,.012)
 }
}
function counter(b,w,look,gun){
 const n=max(2,round(w/.78)),bay=w/n,h=gun?.89:1.04
 b.box('oak',soot,0,.014,0,w,h-.055,.76)
 for(let j=0;j<n;j++)fielded(b,look.bar,(j-n/2+.09)*bay,(j-n/2+.91)*bay,.14,h-.15,.389,.066)
 b.box('oak',honey,0,h-.07,0,w+.07,.07,.86)
 b.box('oak',look.cap,0,.04,0,w+.03,.09,.83)
 b.box('brass',brass,0,h-.057,.431,w,.015,.009)
 if(!gun)return
 b.box('canvas',0x27544a,0,h,0,w-.09,.013,.76)
 for(const f of sides){
  b.box('oak',oak,0,h,f*.4,w,.078,.053)
  b.box('oak',oak,f*(w/2-.035),h,0,.07,.078,.8)
 }
}
function guns(root,b,l){
 const {displays,f,counters,side}=l.shop,Z=l.d/2
 const rack=displays.filter(o=>!o.flat&&!o.side),x=rack[0].x
 b.box('oak',soot,x,1,-Z+.458,2.1,1.66,.09)
 b.box('canvas',0x475443,x,1.05,-Z+.508,2,1.56,.02)
 for(const j of sides)b.box('oak',honey,x+j*.96,1,-Z+.54,.06,1.64,.07)
 for(const o of displays){
  if(o.side)continue
  const {group}=firearm(o.k,{far:true,tier:max(8,l.shop.tier)}),[lo,hi]=cast[o.k].box
  const mid=(hi[2]+lo[2])/2
  group.rotation.set(0,-PI/2,o.flat?-PI/2:0,'YXZ')
  group.position.set(o.x+mid,o.flat?.905+hi[0]:o.y,o.z)
  group.traverse(m=>m.castShadow=false)
  root.add(group)
  if(!o.flat)for(const j of sides)b.round('brass',brass,o.x+j*.31,o.y-.038,o.z,.026,.024,.026,8)
 }
 const m=b.at(side.x,0,side.z,-f*PI/2)
 for(const [j,y] of [.56,1.04,1.54,2.04].entries()){
  const k=['keg','quiver','keg','quiver'][j],scale=min(.39/size(k)[1],.33/size(k)[0])
  for(const i of [-1,0,1])m.put(k,i*side.d*.23,y,0,.1*i,scale)
 }
 const c=counters[0],bench=f*min(l.w/2-1.36,2.14)
 b.box('oak',oak,bench,.02,-Z+.84,1.7,.79,.76)
 b.box('oak',honey,bench,.81,-Z+.84,1.79,.095,.81)
 b.put('vice',bench,.905,-Z+.99)
 b.put('keg',bench+f*.5,.905,-Z+.72,0,.54)
 for(const i of [-1,0,1]){
  b.put('sword',bench+i*.44,1.44,-Z+.59,0,.77)
  b.box('brass',brass,bench+i*.44,1.64,-Z+.49,.21,.05,.22)
 }
 b.lamp(x,2.95,-Z+1.05,.77,{glow:1.4})
 b.beam('brass',brass,[x,2.9,-Z+.4],[x,2.96,-Z+1.05],.04)
 b.put('ledger',c.x+f*(c.w/2-.42),.927,c.z,-.17,.73,null,0,-PI/2)
}
const glazes={tonic:0x36766e,cordial:0x812d2b,laudanum:0x693818,charcoal:0x302e37}
function general(b,s){
 for(const o of s.displays){
  const {x,y,z,k}=o,m=b.at(x,y-.14,z,o.side?-s.f*PI/2:0)
  const colour=glazes[k]
  if(colour){
   for(const i of o.shelf?[-1,0,1]:[0]){
    const a=m.at(i*.188,.002,0),h=k==='charcoal'?.16:.21
    a.round('oak',colour,0,0,0,.061,h*.37,.088,9)
    a.round('oak',colour,0,h*.37,0,.088,h*.61,.079,9)
    a.round('oak',colour,0,h*.98,0,.079,.06,.049,9)
    a.round('oak',honey,0,h+.058,0,.052,.026,.054,9)
    for(const y of [.06,.13])a.round('oak',0xb9935a,0,y,0,.089,.009,.087,9)
   }
  }else{
   const name={bannock:'loaf',rope:'coil',stew:'bowl',oil:'jug'}[k]
   const [w,h,d]=size(name),r=min(.41/w,.4/h,.37/d)
   m.put(name,0,.004,0,0,r)
   if(k==='stew')m.round('plain',0x944c22,0,h*r*.79,0,min(w,d)*r*.43,.01)
  }
 }
 for(const c of s.counters){
  const f=Math.sign(c.x)
  b.put(c.role===1?'scale':'herbs',c.x-f*c.w*.32,1.044,c.z,0,.72)
 }
}
function hardware(b,l){
 const {displays,counters,f}=l.shop,c=counters[0],Z=l.d/2
 b.box('oak',oak,0,.03,-Z+.8,c.w,.81,.81)
 b.box('oak',honey,0,.84,-Z+.8,c.w+.1,.082,.84)
 b.box('oak',soot,0,1.98,-Z+.47,3.04,.18,.094)
 b.put('vice',c.x+f*c.w*.32,1.04,c.z)
 b.put('woodpile',-1.25,.93,-Z+.89,0,.66)
 b.put('woodpile',1.25,.93,-Z+.89,0,.66)
 for(const d of displays){
  const {k,x,y,z}=d,m=b.at(x,y-.15,z,d.side?-f*PI/2:0)
  if(d.rack){
   b.put(k==='pick'?k:'spade',x,1.07,z)
   for(const h of sides)b.round('brass',brass,x+h*.063,2.03,z,.026,.04)
  }else if(k==='peg'){
   for(let j=-3;j<=3;j++)m.round('oak',j%2?honey:oak,j*.041,0,0,.019,.26,.014)
   for(const a of [.04,.19])m.box('canvas',0x86412e,0,a,0,.3,.032,.051)
  }else if(k==='hammer'){
   for(const j of [-1,0,1]){
    m.put('hammer',j*.16,0,0)
    m.box('oak',oak,j*.16,0,0,.14,.052,.12)
   }
  }else m.put(k==='oil'?'jug':k,0,.004,0,0,k==='oil'?1:.37/size(k)[1])
 }
}
function cloth(root,b,l){
 const s=l.shop,z0=-l.d/2+.84,span=min(4.8,l.w-1)
 b.box('oak',oak,0,.032,z0,span,.16,.89)
 b.box('oak',honey,0,2.15,z0,span,.071,.75)
 for(const f of sides)b.box('oak',oak,f*(span/2-.05),.19,z0,.093,2,.69)
 for(const j of [-2,-1,0,1,2])b.put('bolts',span*j*.188,2.225,z0,0,.58)
 for(const d of s.displays){
  const {x,y,z,k}=d
  if(!d.stand){
   const name='hat_'+k.slice(4)
   b.put(name,x,y-.09,z,d.side?-s.f*PI/2:0,min(1,.41/size(name)[0]))
   continue
  }
  b.round('oak',oak,x,.192,z,.31,.09,.25)
  b.round('brass',brass,x,.28,z,.035,1.36)
  b.round('oak',honey,x,1.55,z,.091,.13,.073)
  b.round('oak',honey,x,1.68,z,.042,.058)
  const o=s.list.find(o=>o.k===k)
  const cut=garment(k,'m',o.wear&&{wear:o.wear,tint:o.tint||0x9a4737})
  cut.ready.then(()=>{
   const shown=cut.userData.shown
   if(root.userData.gone)return shown.geometry.dispose()
   shown.castShadow=false
   cut.position.set(x,.085,z)
   cut.rotation.y=PI
   root.add(cut)
  })
 }
}
export function furnishShop(l,site,palette,witness){
 const b=new Mason(),{shop:s,w,d}=l,{counters,side,f}=s,Z=d/2,local=crew(site.d)(l)[1],look=lookOf(local)
 const root=new T.Group()
 b.style={...local.style,stone:local.rock}
 if(s.people){
  const {floor,boards,chalk}=SHOP_KINDS[s.kind]
  Object.assign(look,{floor,boards,chalk})
 }
 shell(b,local,{w,d,...s},look,1)
 if(!s.people){
  for(const c of counters)counter(b.at(c.x,0,c.z),c.w,look,s.kind==='gun')
  for(const j of sides){
   const last=counters.find(c=>c.x*j>0)||counters[0],end=last.x+j*last.w/2,gap=w/2-.34-j*end
   if(gap>.05){
    b.box('oak',oak,end+j*gap/2,.045,last.z,gap,.79,.16)
    b.box('oak',honey,end+j*gap/2,.83,last.z,gap,.05,.23)
   }
  }
  if(!s.bank){
   dresser(b.at(side.x,0,side.z,-f*PI/2),side.d,look)
   const z=counters[0].z+1.28
   b.round('brass',brass,0,2.57,z,.015,s.ceiling-2.57,.015,7)
   b.lamp(0,2.6,z,1.16,{glow:2})
   if(s.kind==='gun')guns(root,b,l)
   else if(s.kind==='hardware')hardware(b,l)
   else if(s.kind==='cloth')cloth(root,b,l)
   else{
    for(const c of counters){
     const m=b.at(c.x,0,-Z+.68)
     dresser(m,c.w,look)
     m.put('ledger',-.43*Math.sign(c.x),1.06,c.z+Z-.68,.22,.7,null,0,-PI/2)
    }
   }
   if(s.kind==='general')general(b,s)
  }
 }
 dressShop(root,b,l,look,witness)
 const armed=counters.find(c=>c.armed)
 if(armed){
  // Some keepers warn a robber that both barrels are loaded.
  // Keep the spare beside the long gun when the till comes up.
  const rack=new T.Group(),pair=['brisk','cheerful'].includes(armed.keeper.temper)
  rack.name='Under the till'
  rack.position.set(armed.x+.15,.69,armed.z-.52)
  for(const k of pair?['scatter','pistol']:['scatter']){
   const {group}=firearm(k,{far:true,tier:max(8,s.tier)})
   group.traverse(m=>m.castShadow=false)
   group.rotation.y=PI
   if(k==='pistol')group.position.set(-.27,0,.33)
   rack.add(group)
  }
  root.add(rack)
 }
 root.name='Shop interior'
 const made=b.finish(palette)
 made.traverse(m=>m.castShadow=false)
 root.add(made,...atmosphere(b.fx))
 return root
}
function release(root){
 root.userData.gone=true
 const room=root.getObjectByName('Shop interior')
 if(room)room.userData.gone=true
 root.traverse(m=>{
  if(!m.isGoods&&m.layers.mask&&m.visible&&!m.geometry?.userData.shared)m.geometry?.dispose()
  if(m.release)m.release()
 })
 root.removeFromParent()
}
export function storefront(site,l,palette){
 const root=new T.Group(),w=l.shop.door/2,doors=shopDoors(site,w,palette),slot=doors.userData.next,step=shopPoint(l,0,l.d/2)
 doors.userData.next+=2
 root.name=l.shop.id
 root.position.set(l.x,l.y,l.z)
 root.rotation.y=l.a
 root.updateMatrix();root.matrixAutoUpdate=false
 site.root.add(root);root.updateWorldMatrix(true,false);root.matrixWorldAutoUpdate=false
 const hinges=sides.map(f=>new T.Matrix4().makeTranslation(f*w,0,l.d/2-.11).premultiply(root.matrix))
 const place=s=>{
  for(let i=0;i<2;i++){
   doorSwing.makeRotationY((i?PI:0)+(i?-1:1)*s*PI*.5)
   doors.setMatrixAt(slot+i,doorBase.copy(hinges[i]).multiply(doorSwing))
  }
  doors.instanceMatrix.needsUpdate=true
 }
 place(0)
 let swing=0,prev=0,clock=0,room
 return {
  update(dt,eye,w){
   const dist=hypot(step.x-eye.x,step.z-eye.z),p=inShop(l,eye)
   const inside=abs(p.x)<l.w/2&&abs(p.z)<l.d/2
   const pass=inside||openShop(w,l.shop)&&(l.shop.kind==='market'&&dist<4.85||dist<2.65||site.people.some(o=>o.group.visible&&hypot(o.group.position.x-step.x,o.group.position.z-step.z)<2.15))
   swing=max(0,min(1,swing+dt*(pass?3.5:-2)))
   if(swing!==prev){place(swing);prev=swing}
   if(!room&&(inside||dist<5)){
    room=furnishShop(l,site,palette,keepsakes(w,l.shop))
    root.add(room);room.updateWorldMatrix(true,true)
   }
   if(room){
    room.visible=inside||swing>0
    if(room.visible){clock+=dt;tickShopDressing(room,dt,clock)}
    if(room.visible&&l.shop.bank){
     const scale=w.shops?.[l.shop.id]?.scale
     for(const [k,bar] of Object.entries(room.userData.pans))bar.visible=scale?.k===k&&scale.until>w.time
    }
    const shot=room.getObjectByName('Under the till')
    if(shot){
     const a=w.shops?.[l.shop.id]?.alarm,elapsed=a?w.time-a.at:10
     shot.visible=elapsed<3.6&&l.shop.counters.some(c=>c.armed&&c.role===a.role)
     if(shot.visible)shot.position.y=.72+.56*T.MathUtils.smoothstep(elapsed,0,.63)
    }
    if(!inside&&dist>9){
     release(room)
     room=null
    }
   }
   root.matrixWorldAutoUpdate=!!(room&&room.visible)
   return inside||swing>0
  },
  dispose(){release(root)}
 }
}
