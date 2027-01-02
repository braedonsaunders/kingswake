import {fitHood,wingShape,wingPattern} from './skyWings.js'
import {warmLayout} from './webgpu/warmLayout.js'
import {positionPrevious,reference,smoothstep,step,vec2,vec3} from 'three/tsl'
import {onWing,outing,outingTime} from '../shared/fishingBirds.js'
import {beastScale} from '../shared/hunt.js'
import {markers} from './animalPose.js'
import * as T from 'three'
import {beast,another,coatOf} from './beasts.js'
import {single,has} from './props.js'
import {Mason} from './portsMason.js'

// The two big birds. Each has a body that stands and a body that flies; the
// standing one bends at the neck and the flying one at the shoulder and wrist,
// all of it in the vertex shader.
const leave=78,round=210
const {sin,cos,PI,hypot,atan2,min,max,floor,sqrt,exp}=Math,tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t,soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t),wrap=a=>atan2(sin(a),cos(a))
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}
const forms={
 owl:{fly:'ravenfly',wing:[.082,.34,.138],rate:16,shape:'owl'},
 peregrine:{fly:'ravenfly',wing:[.067,.29,.137],rate:32,shape:'peregrine'},
 raven:{fly:'ravenfly',wing:[.068,.33,.139],rate:23.1,shape:'raven'},
 heron:{stand:'heron',fly:'heronfly',neck:[.8,1.1],pivot:[.8,-.1],back:[.03,-.05,.98],hip:.55,waist:.5,wing:[.1,.52,.32],middle:.72,rate:12.6},
 eagle:{stand:'eagleperch',fly:'eaglefly',neck:[.64,.76],pivot:[.68,-.12],back:[9,8,0],hip:0,waist:.3,wing:[.13,.58,.17],middle:.42,rate:15}
}
// Each posture has one graph. Proportions, motion and the previous
// pose come from the bird's own material. In the shadow pass the
// renderer substitutes a caster, but the mesh still owns its pose.
const birdField=(field,type)=>reference('material.userData.'+field,type)
function standing(w,sample){
 const neck=birdField('neck','vec2'),back=birdField('back','vec3')
 const pivot=birdField('pivot','vec3'),hip=birdField('hip','float')
 function bend(p,pose,normal){
  const reach=smoothstep(neck.x,neck.y,p.y).mul(smoothstep(back.x,back.y,p.z).max(step(back.z,p.y)))
  const crown=smoothstep(neck.x.add(neck.y).mul(.5),neck.y.add(.02),p.y).mul(reach)
  const yaw=pose.y.mul(crown),pitch=pose.x.mul(reach)
  const swivel=v=>vec3(v.x.mul(yaw.cos()).sub(v.z.mul(yaw.sin())),v.y,v.x.mul(yaw.sin()).add(v.z.mul(yaw.cos())))
  const tip=v=>vec3(v.x,v.y.mul(pitch.cos()).add(v.z.mul(pitch.sin())),v.z.mul(pitch.cos()).sub(v.y.mul(pitch.sin())))
  if(normal)normal.assign(tip(swivel(normal)))
  const q=pivot.add(tip(swivel(p.sub(pivot))))
  const leg=smoothstep(hip,hip.sub(.12),q.y).mul(hip.greaterThan(0).select(1,0))
  return q.add(vec3(0,pose.w.mul(q.x.sign()).max(0).mul(.16,smoothstep(hip,0,q.y)),hip.sub(q.y).mul(pose.z,q.x.sign())).mul(leg))
 }
 return parts(w.stand,'neck',bend,sample,{neck:new T.Vector2(...w.neck),back:new T.Vector3(...w.back),pivot:new T.Vector3(0,...w.pivot),hip:w.hip})
}

function flying(w,sample){
 const wing=birdField('wing','vec3')
 function bend(p,pose,normal){
  const side=p.x.sign(),span=p.x.abs(),move=span.greaterThan(wing.x).and(p.z.lessThan(wing.z))
  if(w.shape)p=wingShape(p,w.shape)
  const arm=span.min(wing.y).sub(wing.x),hand=span.sub(wing.y).max(0),wrist=pose.x.add(pose.y)
  const axis=a=>vec2(a.cos(),a.sin())
  const q=vec2(wing.x,p.y).add(axis(pose.x).mul(arm,pose.z.mul(.3).oneMinus()),axis(wrist).mul(hand,pose.z.mul(.55).oneMinus()))
  if(normal){
   const a=hand.greaterThan(0).select(wrist,pose.x).mul(side),c=a.cos(),s=a.sin()
   normal.assign(move.select(vec3(c.mul(normal.x).sub(s.mul(normal.y)),s.mul(normal.x).add(c.mul(normal.y)),normal.z),normal))
  }
  return move.select(vec3(side.mul(q.x),q.y,p.z.add(pose.z.mul(hand.mul(.95).sub(arm.mul(.34))))),p)
 }
 const wingMesh=parts(w.fly,w.shape||'wing',bend,sample,{wing:new T.Vector3(...w.wing)})
 if(w.shape)wingMesh.m.kw.colour=wingPattern(w.shape)
 return wingMesh
}

function parts(kind,key,bend,sample,form){
 const p=sample?{material:coatOf(kind),levels:[sample]}:beast(kind)
 const m=another(p),u=new T.Vector4(),last=u.clone()
 Object.assign(m.userData,form,{pose:u,lastPose:last})
 const now=birdField('pose','vec4'),previous=birdField('lastPose','vec4')
 m.name='Bird · '+kind
 m.kw={...m.kw,key:'bird '+key,sharedPose:true,place:({position,normal})=>{
  positionPrevious.assign(bend(position,previous))
  return bend(position,now,normal)
 }}
 const o=new T.Mesh(p.levels[0],m)
 o.isGoods=true;o.receiveShadow=true
 return {p,m,u,o,near(d){last.copy(u);o.geometry=p.levels[d<16?0:d<60?1:2]}}
}
// The eagle and heron share both poses. Match the packed attributes
// from beasts.js without fetching a bird or placing one in the world.
export function warmBirds(root,approach=false){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0],3))
 g.setAttribute('normal',new T.Int8BufferAttribute([0,127,0,0],4,true))
 g.setAttribute('uv',new T.Uint16BufferAttribute([0,0],2,true))
 // Three keys the graph on *all* attributes in the packed skin,
 // including the joints that a bird's procedural pose doesn't use.
 g.setAttribute('sheen',new T.Float32BufferAttribute([0],1))
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute([0,0,0,0],4))
 g.setAttribute('skinWeight',new T.Uint8BufferAttribute([255,0,0,0],4,true))
 g.setIndex([0])
 const up=standing(forms.heron,g).o,air=flying(forms.heron,g).o
 up.castShadow=true
 if(approach)up.userData.approach=air.userData.approach=true
 warmLayout(root,up)
 warmLayout(root,air)
}
export function makeBird(kind,{scale=1}={}){
 const w=forms[kind],group=new T.Group(),up=w.stand&&standing(w),air=flying(w)
 group.name=kind
 if(up){up.o.castShadow=true;group.add(up.o)}
 air.o.visible=false;group.add(air.o);group.scale.setScalar(scale)
 const pose={nod:0,turn:0,stride:0,beat:0,power:0,glide:.08,tuck:0,air:false}
 const heron=kind==='heron',bones=heron?markers(group,.4,1.13,.16,.72):markers(group,.24,.73,.14,.42)
 // The falcon and owl still use the old fan, as do distant ravens.
 // Switch the skin on the existing flight mesh so straps, pose and
 // motion history stay attached through both transitions.
 let corvid,black

 return {group,bones,up:up?.o,air:air.o,pose,form:w,
  draw(dt,d){
   const a=pose.air||!up
   if(a){
    bones.head.position.set(0,.04,heron?-.45:-.33)
    bones.chest.position.y=bones.hips.position.y=0
   }else{
    const dz=heron?-.3:-.12,dy=heron?.33:.09
    bones.head.position.set(-dz*sin(pose.turn),dy*cos(pose.nod)+dz*sin(pose.nod)+w.pivot[0],dz*cos(pose.turn)*cos(pose.nod)-dy*sin(pose.nod)+w.pivot[1])
    bones.chest.position.y=bones.hips.position.y=heron?.72:.42
   }
   if(up)up.o.visible=!a&&up.p.ready
   air.o.visible=a&&air.p.ready
   if(!a){up.near(d);up.u.set(pose.nod,pose.turn,.42*sin(pose.stride)*(pose.go||0),cos(pose.stride)*(pose.go||0));return}
   air.near(d*.8);pose.beat+=dt*w.rate*(.75+.25*pose.power)
   if(kind==='raven'){
    if(!corvid&&d<30)corvid=beast('corvid')
    if(d<20&&corvid?.ready){
     if(!black){
      black=another(corvid)
      black.kw=air.m.kw
      black.userData=air.m.userData
     }
     air.o.geometry=corvid.levels[0]
     air.o.material=black
     air.o.visible=true
    }else air.o.material=air.m
    // A short downbeat, then the primaries fold and trail back at the wrist.
    const phase=pose.beat+.26*sin(pose.beat),k=pose.power
    air.u.set(.065+k*(.14+.64*sin(phase)),k*(.63*sin(phase-1.21)-.11),k*.21*max(0,cos(phase)),0)
    air.o.position.y=-.029*sin(phase)*k
    return
   }
   const s=sin(pose.beat),k=pose.power,late=sin(pose.beat-1.05),rise=max(0,cos(pose.beat))
   air.u.set(mix(pose.glide,.5*s+.12,k),mix(-.1-pose.glide*.4,.62*late-.12,k),max(pose.tuck,rise*.42*k),0)
   air.o.position.y=-.07*s*k
  },
  dispose(){up?.m.dispose();air.m.dispose();black?.dispose()}
 }
}

export function highBird(kind,scale,seed){
 const bird=makeBird(kind,{scale:scale*(kind==='peregrine'?.79:1)})
 const {pose,air}=bird,face=fitHood(kind,air)
 pose.air=true;pose.beat=seed*5
 return {...bird,mesh:air,update(t,dt,speed,want={},d){
  pose.power=want.beat||0;pose.tuck=want.tuck||0
  bird.draw(dt,d)
  if(face){
   face.visible=d<47
   face.rotation.y=Math.sin(t*1.52+seed)*.59
   face.rotation.x=-.18
  }
 }}
}

// --- the heron
export function makeHeron(h,{chart,g,splash}){
 const bird=makeBird('heron',{scale:1.02+.1*((h.seed*37)%1)}),{group,pose}=bird,S={yaw:0,x:0,y:0,z:0,strike:-9,fish:-9,swayed:0}
 group.shotId=h.id+'/0';group.shotAs={kind:h.kind,scale:beastScale(h,0)}
 let catch_=null
 if(has('perch')){catch_=single('perch');catch_.scale.setScalar(.34);catch_.visible=false;group.add(catch_)}
 return {bird,group,dispose(){bird.dispose()},
  // home: where the round of the shallows has it now.
  tend(home,foe,gap,shy,clock,dt,q,ground){
   const s=S
   if(home.flush){
    if(!pose.air){
     if(catch_)catch_.visible=false
     const at={x:home.x,y:1,z:home.z};g.sound?.near('heron',at,q);g.sound?.near('wings',at,q);splash?.(home.x,home.z,1.1)
    }
    pose.air=true;pose.power=home.beat;pose.glide=.12
    const lag=min(1,dt*12)
    if(!s.swayed){s.x=home.x;s.z=home.z;s.y=home.y+.72;s.swayed=1}
    s.yaw+=wrap(home.yaw-s.yaw)*lag
    s.x+=(home.x-s.x)*lag;s.z+=(home.z-s.z)*lag;s.y+=(home.y+.72-s.y)*lag
    group.rotation.set(home.phase==='land'?.42:.06,-s.yaw,0,'YXZ')
   }else{
    s.x=home.x;s.z=home.z;s.yaw=s.swayed?s.yaw+wrap(home.yaw-s.yaw)*min(1,dt*2):home.yaw;s.swayed=1;s.y=max(-.36,ground(home.x,home.z))
    pose.air=false;pose.go=(pose.go||0)+((home.speed>0?1:0)-(pose.go||0))*min(1,dt*3);pose.stride+=dt*2.6*pose.go
    // Every so often something swims past that ought not to have.
    const n=floor(clock/13+h.seed*50),when=(hash(n,h.seed)*7+2),u=(clock/13+h.seed*50-n)*13-when,catching=hash(n,3+h.seed)<.62&&!pose.go&&home.rest>.5
    let nod=.09*sin(clock*.31+h.seed*8)+.1*pose.go*sin(pose.stride*2)
    if(catching&&u>-1.6&&u<2.6){
     if(u<0)nod=mix(nod,.5,soft((u+1.6)/1.3)) // leans out, slowly
     else if(u<.16)nod=mix(.5,1.62,soft(u/.16));else if(u<.42)nod=1.62;else nod=mix(1.62,-.25,soft((u-.42)/.5))*(1-soft((u-1.3)/1.2))
     if(u>.1&&s.strike!==n){s.strike=n;s.won=hash(n,9)<.7;const r=.62;splash?.(s.x+r*sin(s.yaw),s.z-r*cos(s.yaw),.7);if(hypot(s.x-q.x,s.z-q.z)<60)g.sound?.near('plop',{x:s.x,y:.2,z:s.z},q)}
    }
    const held=catching&&s.strike===n&&s.won&&u>.42&&u<1.75
    if(catch_){catch_.visible=held;if(held){const a=pose.nod,y=1.13-.8,z=-.4+.1;catch_.position.set(0,.8+y*cos(a)+z*sin(a),-.1+z*cos(a)-y*sin(a));catch_.rotation.set(0,PI/2+.2*sin(clock*19),.4*sin(clock*23))}}
    pose.nod+=(nod-pose.nod)*min(1,dt*(u>=0&&u<.42?40:6))
    const b=foe?wrap(atan2(foe.x-s.x,s.z-foe.z)-s.yaw):0,look=gap<shy*2.2?max(-1.5,min(1.5,b)):.55*sin(clock*.17+h.seed*5)*soft(sin(clock*.09+h.seed)*2)
    pose.turn+=(look-pose.turn)*min(1,dt*2.4)
    group.rotation.set(-.52*max(0,pose.nod-.5)/1.12,-s.yaw,0,'YXZ')
   }
   const d=hypot(s.x-q.x,s.z-q.z);group.position.set(s.x,s.y,s.z);bird.draw(dt,d)
   return {x:s.x,y:s.y,z:s.z,d}
  }
 }
}

// --- the eagle, her dead pine and her heap of sticks
const pines=[]
function pine(k,palette){
 if(pines[k])return pines[k].clone()
 const b=new Mason(),R=i=>hash(i,k*17+3),H=13.6+k*1.5,tones=[0xb9b2a4,0xaaa294,0xc4bdb0]
 const sway=t=>[.5*t*t*cos(k*2)+.13*sin(t*9+k),0,.5*t*t*sin(k*2)+.13*cos(t*8+k)],at=y=>{const t=y/H,[x,,z]=sway(t);return [x,y,z]}
 const girth=t=>.44*(1-t*.7)+.24*exp(-t*22)
 b.tube('oak',tones[k],Array.from({length:19},(_,i)=>at(-.6+i/18*(H+.6))),t=>girth(max(0,t-.04)),11,p=>.78+.2*hash(floor(p[1]*3),k))
 for(let i=0;i<6;i++){const a=i*tau/6+R(i);b.tube('oak',tones[k],[[.2*sin(a),.75,.2*cos(a)],[.62*sin(a),.18,.62*cos(a)],[1.25*sin(a+.2),-.28,1.25*cos(a+.2)]],t=>.17*(1-t*.7),7)}
 // Limbs, most of them broken off short, silver with weather.
 for(let i=0;i<15;i++){
  const y=mix(3.6,H-1.5,(i+.6*R(i+40))/15),a=i*2.4+R(i)*.9,L=(R(i+9)<.45?.5+R(i+5):1.7+2.1*R(i+5))*(1.12-.45*y/H),lift=-.18+.6*R(i+20),p=at(y),r=.1*(1.2-.5*y/H),line=[]
  for(let j=0;j<6;j++){const t=j/5,q=a+.35*sin(t*3+i)*t;line.push([p[0]+L*t*sin(q),p[1]+L*(lift*t-.22*sin(t*PI)+.18*t*t),p[2]+L*t*cos(q)])}
  b.tube('oak',tones[(i+k)%3],line,t=>r*(1-.72*t)+.008,6)
  if(L>1.6)for(let n=0;n<3;n++){const q=line[2+n],s=a+(n%2?1:-1)*(.7+.5*R(i*3+n)),l=L*(.42-.08*n);b.tube('oak',tones[(i+n)%3],[q,[q[0]+l*.5*sin(s),q[1]+.12*l,q[2]+l*.5*cos(s)],[q[0]+l*sin(s+.2),q[1]+(.3-.4*R(n+i))*l,q[2]+l*cos(s+.2)]],t=>r*.38*(1-.8*t)+.004,5)}
 }
 // The fork that holds the nest up.
 const top=at(H)
 for(let i=0;i<4;i++){const a=i*tau/4+k;b.tube('oak',tones[k],[at(H-1.5),[top[0]+.62*sin(a),H-.75,top[2]+.62*cos(a)],[top[0]+1.04*sin(a),H+.12,top[2]+1.04*cos(a)],[top[0]+1.15*sin(a+.1),H+.75+.7*R(i+60),top[2]+1.15*cos(a+.1)]],t=>.12*(1-.72*t),7)}
 // Every spring she adds a few more.
 const straw=[0x8d7f6a,0x75664f,0xa3957d,0x5f5341]
 for(let i=0;i<190;i++){
  const u=i/190,a=i*2.399+R(i),y=H-.62+.98*u,r=(.5+.6*sqrt(u))*(.86+.22*R(i+100)),l=.36+.5*R(i+200),tilt=(R(i+300)-.5)*.5,turn=a+PI/2+(R(i+400)-.5)*1.1,x=top[0]+r*sin(a),z=top[2]+r*cos(a),dx=l*sin(turn),dz=l*cos(turn)
  b.tube('oak',straw[i%4],[[x-dx,y-l*tilt,z-dz],[x+.05*cos(i),y+.03,z],[x+dx,y+l*tilt,z+dz]],t=>.019*(1-.5*t),4)
 }
 for(let i=0;i<40;i++){const a=i*2.4,r=.62*sqrt(R(i+500)),x=top[0]+r*sin(a),z=top[2]+r*cos(a),q=R(i+510)*tau;b.tube('canvas',0xb9a267,[[x-.24*sin(q),H+.1+.06*R(i),z-.24*cos(q)],[x+.24*sin(q),H+.12,z+.24*cos(q)]],.012,3)}
 const o=b.finish(palette);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.geometry.userData.shared=true}});o.userData.H=H;o.userData.top=top;o.name='Eagle pine'
 pines[k]=o;return o.clone()
}
export {outing,onWing,outingTime}
export function makeEagle(h,{chart,g,palette,splash}){
 const o=outing(chart,h),bird=makeBird('eagle',{scale:1.06}),{group,pose}=bird,root=new T.Group(),tree=pine(floor(h.seed*3)%3,palette)
 group.shotId=h.id+'/0';group.shotAs={kind:h.kind,scale:beastScale(h,0)}
 tree.position.set(h.x,chart.height(h.x,h.z),h.z);root.add(tree,group)
 const fish=has('trout')?single('trout'):null
 if(fish){fish.scale.setScalar(.62);fish.visible=false;root.add(fish)}
 let was=-1,yaw=h.seed*tau,bank=0,vyaw=0
 return {group:root,bird,dispose(){bird.dispose()},
  tend(home,foe,gap,shy,clock,dt,q){
   const t=outingTime(h,clock),on=o&&onWing(o,t),heard=(name,p)=>{if(name!=='eagle'||(g.day??1)>.3)g.sound?.near(name,p,q)};let at
   const passed=x=>was>=0&&was<x&&t>=x&&t-was<2
   if(on){
    const [x,y,z]=on.p,[vx,vy,vz]=on.v,flat=hypot(vx,vz),to=atan2(vx,-vz),turn=wrap(to-yaw);yaw+=turn*min(1,dt*7);vyaw=mix(vyaw,turn*7,min(1,dt*3));bank+=(max(-.95,min(.95,vyaw*flat/14))-bank)*min(1,dt*3)
    pose.air=true;pose.power=on.power;pose.tuck=on.tuck;pose.glide=.1
    const land=soft((t-(o.home-2))/1.6),climb=max(-1.15,min(.5,atan2(vy,flat)));group.position.set(x,y+.42,z);group.rotation.set(mix(climb*.85,.8,land),-yaw,-bank,'YXZ')
    if(passed(o.dive)){splash?.(x,z,2.4);heard('plunge',{x,y:0,z});heard('splash',{x,y:0,z})}
    if(passed(o.call)||passed(o.call-14)||passed(o.dive+6))heard('eagle',{x,y,z})
    if(passed(leave+.1)||passed(o.home-1))heard('wings',{x,y,z})
    if(fish){fish.visible=t>o.dive;if(fish.visible){fish.position.set(x+.1*sin(yaw),y+.02,z-.1*cos(yaw));fish.rotation.set(.12*sin(clock*17)*exp(-(t-o.dive)*.2),-yaw+PI/2,.2*sin(clock*13)*exp(-(t-o.dive)*.2),'YXZ')}}
    at={x,y,z}
   }else{
    // At home: looks about, eats what she caught, looks at you, is not impressed.
    const p=o?o.perch:[h.x,chart.height(h.x,h.z)+14.4,h.z],since=o?t>=o.home?t-o.home:t+round-o.home:999,eating=since>5&&since<62
    pose.air=false;yaw=o?o.lake.a+.35:yaw;group.position.set(...p);group.rotation.set(0,-yaw,0,'YXZ')
    const b=foe?wrap(atan2(foe.x-p[0],p[2]-foe.z)-yaw):0,stare=foe&&gap<46&&sin(clock*.21+h.seed)>-.2
    const look=stare?max(-1.9,min(1.9,b)):1.35*sin(floor(clock*.45+h.seed*9)*2.4),down=eating&&sin(clock*.6)>-.3?1.15+.4*max(0,sin(clock*5)):stare?.42:0
    pose.turn+=((eating&&down?0:look)-pose.turn)*min(1,dt*7);pose.nod+=(down-pose.nod)*min(1,dt*7)
    if(fish){fish.visible=since<62;if(fish.visible){const f=sin(yaw),c=-cos(yaw);fish.position.set(p[0]+.4*f,p[1]+.06,p[2]+.4*c);fish.rotation.set(0,-yaw+.5,PI/2*.9,'YXZ')}}
    if(passed(31)||foe&&gap<26&&passed(60))heard('eagle',{x:p[0],y:p[1]+1,z:p[2]})
    at={x:p[0],y:p[1]+.5,z:p[2]}
   }
   was=t
   const d=hypot(at.x-q.x,at.y-q.y,at.z-q.z);bird.draw(dt,d);group.visible=d<700
   return {...at,d}
  }
 }
}
