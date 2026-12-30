// Everything a shot does to the world round it: fire, smoke, a streak on its way,
// and what flies off the place where it lands. The server says how far each ball
// got and what stopped it. None of this decides anything.
import * as T from 'three'
import {windAt} from '../shared/navy.js'
import {guns,pellets} from '../shared/arms.js'
import {FLASH,GLOW,SMOKE,WATER} from './vapour.js'
const {sin,cos,min,max,hypot,random}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),rnd=()=>random()-.5
const size={pistol:.62,repeater:.8,musket:1.15,rifle:1.05,scatter:1.25},length={pistol:.75,scatter:1.15,repeater:1.2,rifle:1.35,musket:1.5}
const earth=[.58,.39,.21],bark=[.5,.38,.26],stone=[.62,.6,.56],spray=[.86,.92,.95]
export function gunEffects(scene,game,{puff,bits,drops}){
 const lights=[],streaks=[],o=V(),d=V(),p=V(),dummy=new T.Object3D(),tint=new T.Color()
 const lines=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}),24)
 lines.name='Shots in flight';lines.frustumCulled=false;lines.count=0;lines.visible=false;lines.instanceMatrix.setUsage(T.DynamicDrawUsage)
 lines.setColorAt(0,tint);scene.add(lines)
 // at: the muzzle. way: where it points. near: held before one's own eyes, and thinner for it.
 function blast(k,at,way,near=0){
  const s=size[k]
  lights.push({x:at.x+way.x*.3,y:at.y+way.y*.3,z:at.z+way.z*.3,t:0,I:26*s});if(lights.length>4)lights.shift()
  if(game.reduceCombat)return
  if(near>.95)puff(GLOW,at.x,at.y,at.z,[0,0,0],[1.6,.8,.26],.28,.065,{alpha:.24,grow:.4})
  if(!near){puff(FLASH,at.x,at.y,at.z,[0,0,0],[1,1,1],.34*s,.07,{alpha:.9,grow:.7});puff(GLOW,at.x,at.y,at.z,[0,0,0],[1.6,.8,.26],1.2*s,.09,{alpha:.55,grow:.4})}
  // The first few inches belong to the barrel. The spent cloud
  // takes up the crosswind as the blast slows.
  const wind=windAt(game.w.time),room=near&&(game.roofed||game.walker?.cave||game.walker?.underground)
  const drift=room?0:wind.speed*(near?.24:.32)
  const wx=sin(wind.yaw)*drift,wz=-cos(wind.yaw)*drift
  const hang=k==='musket'?1.72:k==='scatter'?1.28:k==='pistol'?.72:.92
  // Through a telescope one would see nothing but smoke.
  const scope=near>.95&&guns[k].scope,n=scope?2:Math.round(5+4*s)
  for(let i=0;i<n;i++){
   const v=(1.2+i*.85)*s,side=.55*rnd()*(1+i*.12),up=.16+.3*random()
   puff(SMOKE,at.x+way.x*.08*i*s,at.y+way.y*.08*i*s,at.z+way.z*.08*i*s,[way.x*v-way.z*side+.2*rnd(),way.y*v+up,way.z*v+way.x*side+.2*rnd()],[.8,.78,.73],s*(.06+.022*i),hang*(.82+.55*random()),
    {alpha:scope?.07:near?.35-.17*near:.46,grow:3.6,drag:3.1,wx,wz})
  }
  // What is left in the barrel follows by itself.
  for(let i=0;i<(scope?0:3);i++)puff(SMOKE,at.x,at.y,at.z,[way.x*.35+.1*rnd(),.32+.1*i,way.z*.35+.1*rnd()],[.72,.72,.7],.03*s,hang*(.91+.29*i),{alpha:.2,grow:4,drag:1.4,wx,wz})
 }
 function land(kind,q,far,k){
  const close=max(0,1-far/60),s=(k==='scatter'?.55:1)*(1+far*.012)
  if(kind==='water'){game.ripple?.(q.x,q.z,.45*s,{wet:1.3});for(let i=0;i<3;i++)puff(WATER,q.x,q.y+.05,q.z,[.4*rnd(),1.5+i*.8,.4*rnd()],spray,.09*s,.4+.1*i,{alpha:.55,grow:2.2,drag:2.4});return}
  const tone=kind==='g'?earth:kind==='s'?stone:bark
  const soil=kind==='g'
  for(let i=0;i<(k==='scatter'?2:4);i++){
   const lift=soil?1.3+2.7*random():.35+.7*random(),width=soil?.14:.05
   puff(SMOKE,q.x,q.y+.06,q.z,[-d.x*.9+1.6*rnd(),lift,-d.z*.9+1.6*rnd()],tone,(width+.07*random())*s,.55+.4*random(),{alpha:soil?.86:.5,grow:3.4,drag:3.4})
  }
  if(!game.reduceCombat&&close){
   if(kind==='s')bits(o.set(q.x,q.y,q.z),{x:-d.x,z:-d.z},5,4.6)
   if(kind==='t'&&k!=='scatter')for(let j=0;j<6&&drops.length<75;j++){
    const leaf=q.clone();leaf.y+=2.6+random();leaf.x+=rnd()*1.6;leaf.z+=rnd()*1.6
    drops.push({p:leaf,v:V(rnd(),0,rnd()),life:2.3,size:.032,aspect:1.7,flat:.2,tint:j%2?0x819339:0x61742e,leaf:true})
   }
   const wood=kind==='w'||kind==='t',size=(wood?.012:.024)*s
   for(let i=0;i<(k==='scatter'?3:10)&&drops.length<80;i++){
    const v=V(rnd()*4-d.x,1+random()*3,rnd()*4-d.z)
    drops.push({p:q.clone().addScaledVector(d,-.06),v,life:.72,size:size*(.65+random()),aspect:wood?5:1.3,flat:.61,
     tint:wood?0xe2b076:soil?0x663d21:0xbeb5a6})
   }
  }
  if(far<34)game.sound?.emit?.(kind==='g'?'arrow-earth':kind==='s'?'thump':'splinter',{at:{x:q.x,y:q.y,z:q.z},v:k==='scatter'?.4:.8})
 }
 // own: where it left the barrel as it was seen, when it is one's own. seen: what
 // was already shown of it, so that only the rest is drawn.
 function report(m,own,seen){
  const g=guns[m.gun],at=m.at
  if(!g||hypot(at.x-game.p.x,at.z-game.p.z)>190)return
  if(!own){
   d.set(sin(m.yaw)*cos(m.pitch),sin(m.pitch),-cos(m.yaw)*cos(m.pitch))
   blast(m.gun,p.copy(at).addScaledVector(d,length[m.gun]).setY(at.y+d.y*length[m.gun]-.16),d)
  }
  if(!m.far)return
  const shots=pellets(m.gun,m.seed,m),start=own||p.copy(at).addScaledVector(d,length[m.gun])
  const from=V().copy(start)
  shots.forEach(([a,b],i)=>{
   const h=m.yaw+a,v=m.pitch+b,what=m.what[i]
   if(seen&&(what==='-'||what==='b'||what===seen.what[i]&&Math.abs(m.far[i]-seen.far[i])<1))return
   d.set(sin(h)*cos(v),sin(v),-cos(h)*cos(v))
   let far=m.far[i]||g.range,kind=what
   // The lake is a floor as well, but not to the server.
   if(d.y<0&&at.y>0&&what!=='b'){const w=-at.y/d.y;if(w<(what==='-'?far+.6:far-.05)&&game.t.water(at.x+d.x*w,at.z+d.z*w)){far=w;kind='water'}}
   if(what!=='b'&&m.low?.[i]==null&&(i%4===0)){
    // Whatever furniture of the towns stands in the way, that only this side knows of.
    const hit=game.debris?.({at,yaw:h,pitch:v,reach:kind==='-'?g.range:far+.05});if(hit){far=hit;kind='-'}
   }
   const end=V().copy(at).addScaledVector(d,far)
   if(m.low?.[i]!=null)end.y=m.low[i]
   // A ball that passes close enough to hear, before it reaches any wall.
   if(!i&&!seen&&what!=='b')for(const [e,actor] of game.fighters?.()||[]){
    if(e.beast||!e.hp||e.wind||e.id===m.id||e.stun>game.w.time)continue
    o.set(e.x,e.y+1.44,e.z).sub(at)
    const along=o.dot(d)
    if(along<1||along>far||o.addScaledVector(d,-along).length()>1.12)continue
    actor.startleUntil=game.clock+.34
    game.sound?.emit?.('arrow-by',{at:e,rate:1.6,v:.7})
   }
   if(!seen&&!game.reduceCombat&&far>3)streaks.push({from,end,t:0,far:from.distanceTo(end),thin:g.pellets>1?.4:1})
   if(kind!=='-'&&kind!=='b')land(kind,end,hypot(end.x-game.p.x,end.z-game.p.z),m.gun)
  })
  if(streaks.length>24)streaks.splice(0,streaks.length-24)
 }
 function update(dt){
  for(let i=lights.length-1;i>=0;i--){
   const q=lights[i],k=1-q.t/.09;if(k<=0){lights.splice(i,1);continue}
   game.lamps?.move(q.x,q.y,q.z,q.I*k*k,1);q.t+=dt
  }
  let n=0
  for(const q of streaks){
   const head=min(q.far,2+q.t*420),tail=max(1.2,head-9);q.t+=dt
   if(tail>=q.far-.3||q.t>.5)continue
   d.subVectors(q.end,q.from).normalize();dummy.position.copy(q.from).addScaledVector(d,(head+tail)/2)
   dummy.lookAt(q.end);dummy.scale.set(.011*q.thin,.011*q.thin,head-tail);dummy.updateMatrix()
   lines.setMatrixAt(n,dummy.matrix);lines.setColorAt(n,tint.setRGB(1.1,.85,.5).multiplyScalar(.5*q.thin));streaks[n++]=q
  }
  streaks.length=lines.count=n;lines.visible=n>0
  if(n)lines.instanceMatrix.needsUpdate=lines.instanceColor.needsUpdate=true
 }
 return {blast,report,update}
}
