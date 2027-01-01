import {roadKey,roadCompany,riderAt} from '../shared/roadPeople.js'
import {absent,reactionAt} from '../shared/citizens.js'
import {reactFigure} from './reactFigure.js'
import {armed} from '../shared/justice.js'
import * as T from 'three'
import {byId,travellers,wares,roadClock} from '../shared/wayfarers.js'
import {roadLines} from '../shared/roads.js'
import {tidyLook} from '../shared/looks.js'
import {piece,stock} from './props.js'
import {makeBeast} from './beasts.js'
import {makePerson} from './people.js'
import {dressed} from './figures.js'
import {likeness} from './visages.js'
import {colours} from './portsStreet.js'
import {coach} from './carriages.js'
const cloth=[0x784532,0x394755,0x516040,0x67445d,0xbc9864,0x903b32,0x33635b,0xe0cfaf]
function outfit(j,extra=0){
 const seed=j.seed+extra,n=seed%8,who=travellers.get(j.role),woman=extra?false:who.sex==='f'
 const face=(woman?['w04','w11','w08']:['m23','m16','m15'])[seed%3]
 const uniform=j.role==='patrol',smart=['wedding','funeral'].includes(j.role)
 if(uniform){
  const road=roadLines[j.road],[top,second]=colours[road[j.base?1:0]]||colours.west
  return {id:j.id-extra*10000,watch:{face,top,second},roadKey:roadKey(j.id,extra)}
 }
 const top=j.role==='wedding'?0xffedce:j.role==='funeral'?0x232127:cloth[n]
 const people=j.role==='mews'?'elf':j.role==='ore'?'dwarf':'human'
 const look=tidyLook({face:people==='elf'?'w04elf':people==='dwarf'?'m23dwarf':face,people,sex:woman?'w':'m',body:{age:Math.max(0,(who.age-22)/48),weight:(n-4)*.12},hat:{name:smart?'felt':['felt','coif','fur','straw'][n%4],tint:smart?0x2c2120:cloth[(n+2)%8]},wear:[woman?'shirt':n%2?'tunic':'smock','trousers','boots',n%2?'hood':'apron'],top,bottom:cloth[(n+1)%8],second:top})
 return {id:j.id-extra*10000,look,roadKey:roadKey(j.id,extra)}
}
export function driver(m,v){
 if(m.local)return m.local
 const j=byId.get(v.id),role=j.role
 m.local=outfit(j)
 const load=[]
 if(v.kind==='horse'||v.kind==='walk'){
  const lamp=m.lamp=new T.Group()
  lamp.position.set(.4,v.kind==='walk'?.84:1.23,v.kind==='walk'?-.12:.31)
  const glass=new T.Mesh(new T.CylinderGeometry(.059,.061,.15,8),new T.MeshBasicMaterial({color:0xffc46b}))
  glass.position.y=.155
  m.lantern=stock([piece('lantern',0,0,0,0,.62)])
  lamp.add(glass,m.lantern);m.root.add(lamp)
 }
 if(v.kind==='buggy'){
  if(role==='ore'){
   for(let i=0;i<2;i++)load.push(piece('sack',i%2?.253:-.253,.89,.933,i*.35,.74))
  }else if(role==='timber'){
   const bark=new T.MeshStandardMaterial({color:0x523927,roughness:1}),heart=new T.MeshStandardMaterial({color:0xce9c62})
   const poles=m.poles=new T.InstancedMesh(new T.CylinderGeometry(.105,.12,2.36,9),[bark,heart,heart],9)
   for(let i=0;i<9;i++)poles.setMatrixAt(i,new T.Matrix4().makeRotationX(Math.PI/2).setPosition(i<5?i*.24-.48:(i-5)*.24-.36,i<5?1.1:1.3,1.87+.055*Math.sin(i)))
   m.root.add(poles)
  }else if(role==='hay')for(let i=0;i<3;i++)load.push(piece('hay',0,.94+i*.45,1.22,i*.07,1.18))
  else if(role==='milk'||role==='fish')for(const x of [-.29,.29])load.push(piece('barrel',x,.9,.92,0,.75))
  else load.push(piece('crate',0,.9,.96,.04,.81),piece('sack',.2,1.45,.98,-.14,.66))
 }
 if(role==='carrier')load.push(piece('sack',.14,1.18,1.43,0,.82))
 if(role==='wedding'||role==='funeral'){
  m.guests=[1,2].map(i=>({...outfit(j,i),travel:{ride:v.id,passenger:i+1}}))
  for(const s of [-1,1])for(let i=0;i<7;i++)load.push(piece('flowers',s*.58,1.72-.06*Math.sin(i*.5),.12+i*.23,0,.67,role==='wedding'?0xffefdb:0x36312e))
 }
 if(load.length){m.load=stock(load);m.root.add(m.load)}
 if(role==='pair'||role==='patrol'){
  const friend=coach('horse'),other=outfit(j,1)
  friend.root.position.set(-.62,0,3.8);m.root.add(friend.root)
  const hounds=role==='patrol'?[-1,1].map(s=>{
   const b=makeBeast('barrowhound',{seed:s*.29,scale:s>0?.92:.84})
   b.group.position.set(.96*s,0,s>0?1.5:6.4)
   m.root.add(b.group)
   return b
  }):[]
  m.company={get rider(){return friend.rider},update(t,dt,v,d,day){
   friend.update(other,t,dt,v,d,day,false)
   for(const [i,b] of hounds.entries())b.update(t+i*.43,dt,v.v,{look:.35*Math.sin(t*2+i),sit:v.v<.1?i:0},d)
  },dispose(){friend.dispose();for(const b of hounds)b.dispose()}}
 }
 if(role==='cattle'||role==='flock'||role==='hunter'){
  const deer=role==='hunter',animals=[]
  for(let i=0;i<(deer?1:3);i++){
   const beast=makeBeast(deer?'buck':role==='flock'?'sheep':'cow',{scale:deer?.58:.9,seed:(i+1)*.17})
   m.root.add(beast.group);animals.push(beast)
   if(deer){beast.group.rotation.set(.1,Math.PI/2,Math.PI/2);beast.group.position.set(0,1.66,.78)}
   else beast.group.position.set(i%2?.34:-.35,0,2.9+i*(role==='flock'?1.6:2.7))
  }
  m.company={update(t,dt,v,d){for(const [i,b] of animals.entries())b.update(deer?1:t+i,dt,deer?0:v.v,{graze:0,sit:deer?1:0},d)},dispose(){for(const b of animals)b.dispose()}}
 }
 return m.local
}
export function unload(m){
 m.company?.dispose();// A player's own freight is a plain group and has nothing to hand back.
 m.load?.release?.()
 if(m.lamp){
  const glass=m.lamp.children[0]
  glass.geometry.dispose();glass.material.dispose();m.lantern.release()
 }
 if(m.poles){
  m.poles.dispose();m.poles.geometry.dispose()
  for(const material of m.poles.material)material.dispose()
 }
}
export function onFoot(v){
 const root=new T.Group(),j=byId.get(v.id),who=travellers.get(j.role),young=j.role==='children',band=j.role==='minstrels'
 const parts=[]
 for(const [i,{as,x,z,size}] of roadCompany(j).entries()){
  const person=makePerson('settler',as),{group,bones}=person
  const hat=dressed(group,as,young?cloth[(i+2)%8]:likeness(who.name+i,as,band?0x862c23:cloth[(j.seed+i)%8]),who.name)
  group.position.set(x,0,z);group.scale.setScalar(size);root.add(group)
  const pack=stock([piece('backpack',0,-.17,.24,0,young?.6:.82)])
  bones.chest.add(pack)
  let horn
  if(band){
   horn=new T.Group()
   const brass=new T.MeshStandardMaterial({color:0xd79a36,metalness:.56,roughness:.3})
   for(const [r,R,l,z] of [[.025,.025,.42,-.31],[.16,.026,.19,-.6]]){
    const tube=new T.Mesh(new T.CylinderGeometry(r,R,l,16,1,true),brass)
    tube.position.z=z;tube.rotation.x=-Math.PI/2;horn.add(tube)
   }
   horn.position.y=.39;bones.chest.add(horn)
  }
  parts.push({person,hat,pack,horn})
 }
 return {root,parts,rider:parts[0].person,update(p,t,dt,v,d){
  if(d>75&&t-(this.last||0)<.09)return
  const elapsed=t-(this.last??t)
  this.last=t
  for(const [i,q] of parts.entries()){
   const {bones}=q.person,speed=Math.abs(v.v)
   q.person.beat((q.step=(q.step||i*1.7)+speed*elapsed*5.2))
   q.person.update(t,Math.min(1,speed*.56),0,false,{id:v.id-i,tool:'hands'})
   if(band)for(const side of [-1,1]){bones['arm'+side].rotation.x=.84;bones['elbow'+side].rotation.x=1.26}
  }
 },dispose(){for(const q of parts){q.pack.release();q.hat?.release?.();q.horn?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}root.removeFromParent()}}
}
export function offerRoad(g,q,send){
 let current,score=6
 for(const v of g.w.traffic||[]){
  const x=v.x-q.x,z=v.z-q.z,d=Math.hypot(x,z)
  if(d<score&&Math.abs(q.y-v.y)<2.8&&(d<1||x*Math.sin(q.yaw)-z*Math.cos(q.yaw)>.8*d)){
   current=v;score=d
  }
 }
 if(!current)return
 const {id,stop}=current,j=byId.get(id),person=travellers.get(j.role),mail=j.role==='carrier'
 const helped=!current.need&&(j.role==='axle'||j.role==='bolted'),title=helped?j.role==='axle'?'Farm cart':'Rider':person.title
 if(armed(g.p)&&score<4.65&&!current.hands){
  return {text:'Hold up '+person.name,go:()=>send('wayfarer',{op:'hold',id})}
 }
 if(current.talking&&current.talking.by!==g.p.id&&current.talking.at+9>g.w.time)return {text:person.name+' · Already speaking to someone',go:()=>{}}
 const tell=op=>send('wayfarer',{id,op})
 function talk(){
  tell('talk')
  const choices=[],held=current.hands&&current.heldBy===g.p.id,line=held||helped?'':person.hello
  let tail=title
  if(held){
   tail='Hands up'
   if(!current.empty)choices.push({say:'Take the money and goods',op:'rob'})
   if(current.kind!=='walk')choices.push({say:'Take the vehicle',op:'take'})
  }else if(mail){
   const road=roadLines[j.road],name=k=>g.shore.ports.find(p=>p.id===k)?.name||k
   tail=name(road[0])+' to '+name(road[1])+' · '+(stop?'Leaves at '+roadClock(g.w.time+stop):'Board at a scheduled stop')
   if(stop)choices.push({say:'Climb aboard',op:'board'})
  }
  const offer=wares[j.role]
  if(!held&&current.need)choices.push(j.role==='axle'?{say:'Mend the axle · 1 timber',op:'mend'}:{say:'Calm the mare',op:'calm'})
  if(offer&&!held&&!current.short)choices.push({say:'Buy '+offer[0]+' · '+offer[1]+' crowns',op:'buy'})
  g.converse({id:'road'+id,name:title},{id:'speaker',talk:{name:person.name,voice:person.name,nodes:{first:{text:held?person.name+' raises both hands.':helped?person.name+' waves a thank you.':'“'+line+'”',line,tail,choices}}},pick(c){
   g.resume()
   if(c.op==='board')send('transport',{op:'passenger',id})
   else tell(c.op)
   return true
  }})
 }
 return {text:(current.hands&&current.heldBy===g.p.id?'Rob ':'Talk to ')+person.name+' · '+title+(mail&&stop?' · Board':''),go:talk}
}

// After the seat and rein pose, let the free hand answer a passer-by.
export function acknowledge(m,v,g,d,dt){
 if(m.load)m.load.visible=!v.empty
 const party=m.party??=roadCompany(byId.get(v.id))
 const pose=(model,i)=>{
  if(!model)return
  const key=roadKey(v.id,i),kid=byId.get(v.id).role==='children'
  model.group.shotId=kid?false:i?key:v.id
  model.group.populationKey=key
  model.group.visible=!absent(g.w,key)
  if(model.group.visible&&d<36){
   const at=riderAt(v,party[i])
   g.population?.track(key,party[i],model.group,at.x,at.y,at.z,at.angle)
  }
  if(i||kid)reactFigure(model,reactionAt(g.w,key))
 }
 if(m.parts)for(const [i,p] of m.parts.entries())pose(p.person,i)
 else{
  pose(m.rider,0);pose(m.company?.rider,1)
  for(const [i,p] of (m.guests||[]).entries()){p.lake=g.w;pose(p.model,i+1)}
 }
 const bones=m.rider?.bones,q=g.walker
 if(!bones||!q||d>42)return
 const role=byId.get(v.id).role,person=travellers.get(role)
 if((role==='funeral'&&d<31||v.call&&g.w.time-v.call<2&&d<18)&&g.clock>(m.said||0)){
  m.said=g.clock+24
  g.sound.words(person.blocked,{by:person.name,voice:person.name,at:m.at})
 }
 const now=g.w.time,hit=v.wound
 if(hit){
  const age=now-hit.time
  if(!hit.ball&&age>=0&&age<1.1){
   const k=Math.sin(Math.PI*age/1.1)
   bones.chest.rotation.x+=.45*k;bones.chest.rotation.z+=.18*hit.side*k
  }
  if(hit.part==='leg'&&age>=0&&age<9)bones.hips.position.y-=.08*Math.max(0,Math.sin(age*6))
 }
 const since=(now+byId.get(v.id).seed%29)%29
 const wave=role==='funeral'||role==='minstrels'?0:Math.min(1,(1.35-since)*5,since*5)
 if(v.hands||wave>0){
  const k=v.hands?1:wave
  for(const side of [-1,1])if(v.hands||side===-1){
   const arm=bones['arm'+side],elbow=bones['elbow'+side]
   const raise=v.kind==='buggy'?1.6:2.28
   arm.rotation.x+=(raise-arm.rotation.x)*k
   arm.rotation.z+=(side*(.66+.2*Math.sin(now*11))-arm.rotation.z)*k
   elbow.rotation.x+=(.66-elbow.rotation.x)*k
   m.rider.grasp(side,0)
  }
  m.gather?.()
 }
}
