import {makeBeast} from './beasts.js'
import {resident} from '../shared/regard.js'
import {reactFigure} from './reactFigure.js'
import {passing,makeRoom} from './bustle.js'
import {armedTool} from '../shared/arms.js'
import * as T from 'three'
import {reaction} from '../shared/justice.js'
import {Mason,sides,tau,brass,honey,oak,soot} from './portsMason.js'
import {has,size,single} from './props.js'
import {lathe} from './timbers.js'
import {plumb} from './plumb.js'
import {outfitted} from './cloth.js'
import {submitted} from './webgpu/livingBatches.js'
import {outdoors,present,nearness} from './figures.js'
import {streetRandom as seeded} from '../shared/streets.js'
import {outfit as clothes,household} from './wardrobe.js'
import {makePerson,seatKnees} from './people.js'
import {peoples} from '../shared/peoples.js'
import {errandPose} from '../shared/streetPose.js'
import {rounds,flightAt,stopped} from '../shared/rounds.js'
import {fist,keeps} from './handy.js'
import {atPost} from '../shared/attend.js'
import {errand,put} from './errands.js'
import {given} from './throng.js'
import {acting} from './stageDirections.js'
import {attend,partsOf,chooseGesture,gestures} from './greetings.js'
import {visage,likeness} from './visages.js'

const {hypot,sin,cos,min,max,atan2,PI}=Math

import {profileOf,women,folk,townKey,reactionAt,streetClock} from '../shared/citizens.js'
export {folk}
const trades={
 west:'ladle',oak:'hammer',veil:'basket',thorn:'drum',cairn:'sheets',
 elm:'linen',lamp:'light',saint:'hammer',salt:'basket',kiln:'brick',rook:'falcon',
 white:'hammer',crown:'linen',bell:'hammer',pine:'line',tarn:'decoy',drift:'fiddle',ash:'hammer',powder:'line'
}

// What each trade carries, by the handle. The palm is 8 cm below the wrist.
const burdens={
 basket:['handbasket','basket'],light:['shiplamp'],hammer:['hammer'],ladle:['pan'],line:['coil'],
 linen:['bolts'],sheets:['scrolls'],falcon:['crow'],decoy:['goose'],sack:['sack'],fish:['handbasket','fishbasket'],bucket:['bucket']
}
function tradeTool(group,tool,dye,palette){
 if(tool==='fiddle')return given(group,'carriedFiddle')
 const name=burdens[tool]?.find(has)
 if(name){
  const [w,h,d]=size(name),hang=['light','basket','fish','bucket','sack','line'].includes(tool)
  if(hang){
   const s=min(1,.46/Math.max(w,h,d)),m=single(name),hung=new T.Group()
   m.scale.setScalar(s);m.rotation.set(0,PI/2,0);m.position.set(tool==='sack'?.06:0,-h*s*(tool==='sack'?.92:.97),0)
   // A coil goes over the hand, like a ring over a peg.
   if(tool==='line'){m.rotation.set(PI/2,0,PI/2,'YXZ');m.position.set(h*s*.5,-.2*s,0)}
   hung.add(m)
   if(tool==='fish')for(let k=0;k<4;k++){const f=single('herring');f.scale.setScalar(.72);f.position.set(.035*(k%2-.5)*2,-h*s+.105+.016*k,.012*k-.02);f.rotation.set(0,PI/2+.5*(k-1.5),1.2*(k%2),'YXZ');hung.add(f)}
   group.getObjectByName('hand1').add(plumb(hung,[-.023,-.077,0],group))
  }else if(tool==='hammer')given(group,'hammer')
  else if(tool==='ladle')given(group,'skillet')
  else{
   const s=min(1,.42/Math.max(w,h,d))
   const part=single(name);part.scale.setScalar(s);part.position.set(.066,-.09,-.13)
   group.getObjectByName('hand1').add(part)
  }
  return
 }
 const m=new Mason()
 if(tool==='brick')m.box('plain',0xb95430,0,-.106,-.086,.14,.095,.312)
 else if(tool==='drum'){
  // A tabor: painted shell, roped heads, and the stick laid over it.
  lathe(m,'plain',dye,0,-.35,-.142,[[.172,.0],[.178,.115],[.172,.23]],26)
  for(const y of [-.352,-.135])lathe(m,'plain',honey,0,y,-.142,[[.176,0],[.19,.006],[.19,.028],[.176,.034]],26)
  lathe(m,'plain',0xefe4c8,0,-.118,-.142,[[.178,0],[.17,.006],[.0001,.008]],26)
  m.cord(Array.from({length:25},(_,i)=>{const a=i/24*tau;return [.187*Math.cos(a),i%2?-.34:-.112,-.142+.187*Math.sin(a)]}),.0045,0xf0e2c0,4)
  m.tube('oak',honey,[[.02,-.09,.103],[0,-.085,-.12],[-.03,-.08,-.36]],t=>.007+.006*(t>.93),8)
 }else return
 group.getObjectByName('hand1').add(m.finish(palette))
}

// Five in the hand, and a few on the table where the evening has got to.
let deckBack,deckFace,fanGeo,tableBackGeo,tableFaceGeo
function mergeCards(specs){
 const base=new T.PlaneGeometry(.062,.088),bp=base.attributes.position,bn=base.attributes.normal,bu=base.attributes.uv,bi=base.index
 const vc=bp.count,ic=bi.count,n=specs.length
 const P=new Float32Array(vc*n*3),N=new Float32Array(vc*n*3),U=new Float32Array(vc*n*2),I=new Uint16Array(ic*n)
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),o=new T.Vector3(),one=new T.Vector3(1,1,1)
 for(let k=0;k<n;k++){
  const [x,y,z,rx,ry,rz]=specs[k]
  m.compose(o.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),one)
  for(let i=0;i<vc;i++){
   v.fromBufferAttribute(bp,i).applyMatrix4(m);P.set([v.x,v.y,v.z],(k*vc+i)*3)
   v.fromBufferAttribute(bn,i).transformDirection(m);N.set([v.x,v.y,v.z],(k*vc+i)*3)
   U[(k*vc+i)*2]=bu.getX(i);U[(k*vc+i)*2+1]=bu.getY(i)
  }
  for(let i=0;i<ic;i++)I[k*ic+i]=k*vc+bi.getX(i)
 }
 base.dispose()
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(new T.BufferAttribute(I,1))
 g.computeBoundingSphere();g.userData.shared=true;return g
}
function holdCards(group){
 if(!fanGeo){
  const paint=(edge,fill,mark)=>{const c=document.createElement('canvas');c.width=62;c.height=88;const x=c.getContext('2d');x.fillStyle=edge;x.fillRect(0,0,62,88);x.fillStyle=fill;x.fillRect(4,4,54,80);x.strokeStyle=x.fillStyle=mark;x.lineWidth=2;for(let i=0;i<3;i++){x.beginPath();x.arc(31,44,8+i*8,0,7);x.stroke()}x.fillRect(29,8,4,72);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t,side:T.DoubleSide})}
  deckBack=paint('#e7d9b8','#12343a','#c69a4c');deckFace=paint('#efe3c8','#7b6630','#24433f')
  fanGeo=mergeCards(Array.from({length:5},(_,k)=>{const a=(k-2)*.24;return [.05*sin(a),.05*cos(a),-.0012*k,0,0,-a]}))
  const spread=k=>[-.24+k*.085,.892+.0008*k,-.62-.1*(k%2)+(k<3?-.13:0),-PI/2,0,.2*sin(k*9)]
  tableBackGeo=mergeCards([0,1,2].map(spread));tableFaceGeo=mergeCards([3,4,5,6].map(spread))
 }
 const fan=new T.Mesh(fanGeo,deckBack);fan.position.set(0,-.09,-.05);fan.rotation.set(-1.15,PI,0);fan.updateMatrix();fan.matrixAutoUpdate=false;group.getObjectByName('hand1').add(fan)
 const tb=new T.Mesh(tableBackGeo,deckBack),tf=new T.Mesh(tableFaceGeo,deckFace)
 tb.matrixAutoUpdate=tf.matrixAutoUpdate=false;group.add(tb,tf)
}
function outfit(site,group,i,look,npc,palette,stall,successor){
 const work=stall?'':npc?.role==='local'?trades[site.d.port.id]:
  look.kind==='settler'&&!npc?['basket','line','','sack','fish','','bucket'][(i+Math.abs(site.d.seed))%7]:''
 const body=group.children[0]
 const dye=npc?.role==='market'&&site.d.port.id==='crown'?0x203a68:
  look.kind==='guard'?site.l.dye:npc&&i<1?null:[null,site.l.dye,site.l.trim,0xd59241,0x5a788c,0xa4422a,0x77873e][(i*3+Math.abs(site.d.seed))%7]
 // Whoever has a name keeps the clothes they are known by.
 const d=site.d,[x,z]=d.paths[i-d.npc.length]?.points[0]||[0,0]
 const people=npc?resident(d.port.id,npc.role):household(d,stall||{x,z},i+109)
 look.people=people
 const named=stall?.rival||stall?.host||stall?.keeper||stall?.fare
 const wear=npc?visage(look.name,look.as,people):named?likeness(look.name,look.as,look.dye,null,people):
  look.kind==='guard'&&people==='human'?dye:clothes(look.as,seeded((Math.abs(d.seed)*31+i*977+13+successor)>>>0),people)
 const hat=outdoors(group,look.as,wear,npc||named?look.name:'')
 let mug
 if(stall?.rival)holdCards(group)
 else if(stall?.guest){mug=fist(['tankard','mug'].find(has),{left:true});if(mug)group.getObjectByName('hand1').add(mug)}
 if(work)tradeTool(group,work,dye??site.l.dye,palette)
 if(npc?.role==='market')given(group,'books')
 return {hat,mug,seatTurn:peoples[people]?.seatTurn,freeHand:look.kind!=='guard',dispose(){
  hat.release()
  body.skeleton.dispose()
  group.traverse(m=>{if(m.isMesh&&m!==body&&!m.geometry.userData.shared)m.geometry.dispose()})
 }}
}
// The float stays at water height. Work from the last joint back to the
// actor, so there is no slack or separation when the angler lifts the rod.
function angling(group,palette,station){
 const hand=group.getObjectByName('hand-1')
 const b=new Mason(),rod=t=>[0,-.066+.321*t-.542*t*t,-3.21*t]
 // Greenheart in two joints, whipped, with a cork grip and a brass winch.
 b.tube('oak',oak,Array.from({length:16},(_,i)=>rod(-.085+1.085*i/15)),t=>.0165-.0125*t,8)
 b.tube('plain',0xb98d5a,[rod(-.075),rod(-.02),rod(.05),rod(.1)],t=>.022*(t<.04||t>.96?.8:1),10)
 for(const u of [.105,.3,.52,.55,.76])b.tube('brass',u===.52?brass:0x8a2f22,[rod(u),rod(u+.012)],.0175-.012*u,7)
 const winch=rod(.125)
 lathe(b,'brass',brass,winch[0]-.03,winch[1]-.062,winch[2],[[.0001,0],[.036,.002],[.036,.01],[.014,.014],[.014,.034],[.036,.038],[.036,.046],[.0001,.048]],14)
 hand.add(b.finish(palette))
 const line=new Mason()
 line.round('plain',0xdcd2b8,0,0,0,.0024,1,.0024,4,false)
 const thread=line.finish(palette)
 const cork=new Mason()
 lathe(cork,'plain',0xe8d9b4,0,-.075,0,[[.0001,0],[.02,.01],[.036,.045],[.041,.08]],12)
 lathe(cork,'plain',0xb52a18,0,-.075,0,[[.041,.08],[.036,.115],[.02,.14],[.006,.15],[.005,.22],[.0001,.222]],12)
 const float=cork.finish(palette)
 group.add(thread,float)
 const tip=new T.Vector3(),up=new T.Vector3(0,1,0)
 const end=rod(1)
 return (t,lift)=>{
  tip.fromArray(end)
  for(let o=hand;o!==group;o=o.parent){
   o.updateMatrix()
   tip.applyMatrix4(o.matrix)
  }
  float.position.set(-.45+.13*sin(t*.84),.079-station.y+.078*cos(t*1.62)-lift*.12,-4.45+.29*lift)
  thread.position.copy(float.position)
  tip.sub(thread.position)
  thread.scale.y=tip.length()
  thread.quaternion.setFromUnitVectors(up,tip.normalize())
 }
}
function danger(d,at,g){
 if(!g?.w)return null
 const world=d.world(at.x,at.z)
 let target=reaction(g.w.province,d.port.id,world.x,world.z,g.w.time)
 let strength=target?.state==='panic'?1:target?.state==='afraid'?.79:target?.state==='wary'?.36:0
 if(!target)return null
 const local=d.local(target.x,target.z)
 const relief=target.state==='relief'?Math.max(0,g.w.time-target.at):null
 return {strength,heading:atan2(at.x-local.x,at.z-local.z),relief}
}

// A folded piece of striped linen. Its edge rests on the counter and
// the folds gather toward the corners, away from the keeper's palm.
function barCloth(group){
 const cloth=new T.PlaneGeometry(.198,.16,24,18).rotateX(-PI/2)
 const p=cloth.attributes.position,colours=[],linen=new T.Color(0xc4b294),stripe=new T.Color(0x783823)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),edge=(x/.1)**4+(z/.08)**4
  p.setXYZ(i,x+.008*sin(52*z+8*x),.009+.004*sin(111*x+26*z)+edge*.006*cos(86*z-18*x),z+.005*sin(60*x))
  const band=Math.abs(i%25-12)
  colours.push(...(band===9||band===11?stripe:linen).toArray())
 }
 cloth.setAttribute('color',new T.Float32BufferAttribute(colours,3));cloth.computeVertexNormals()
 const mesh=new T.Mesh(cloth,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}))
 mesh.name='Bar cloth';mesh.receiveShadow=true;group.add(mesh)
 return mesh
}
// A bar is as high as humans like it. A shorter keeper stands on something.
function standing(high,size,palette){
 const b=new Mason(),top=.05,long=1.5
 b.box('oak',honey,0,-top,-.02,long,top,.52)
 for(const f of sides)b.box('oak',soot,f*(long/2-.12),-high,-.02,.07,high-top,.46)
 b.box('oak',soot,0,-high*.62,.16,long-.3,.07,.04)
 const m=b.finish(palette);m.name='Keeper\'s plank';m.scale.setScalar(1/size);return m
}
// The cuffs folded over the marshal's hands. Red thread has worn away
// in patches. The pearl stud still holds the two layers together.
function shirt(group,palette){
 const b=new Mason()
 const linen=0xbbae92
 for(let i=0;i<3;i++)b.box('plain',[0x81735f,0xa39980,linen][i],0,.013*i,0,.405-i*.01,.016,.224)
 for(const f of sides){
  const sleeve=b.at(f*.104,.043,0,f*.09)
  // Two loose sleeves droop over the front edge, each with a sewn hem.
  const point=(i,j)=>{
   const u=i/16,v=j/16,turn=min(1,v*1.9)*PI/2
   return [(u-.5)*.172,(.008+.003*sin(u*17))*cos(turn)+.052*(cos(turn)-1)-max(0,v-.52)*.25,.08-.34*min(v,.44)-.071*sin(turn)+(.006*sin(u*17)+.005*u)*sin(turn)]
  }
  for(let j=0;j<16;j++)for(let i=0;i<16;i++){
   const c=j===11||j===15?0x80725f:j===13&&(i+f)%5?0x711b15:j>11?0xcabda2:linen
   const a=point(i,j),q=point(i+1,j),r=point(i+1,j+1),s=point(i,j+1)
   sleeve.face('plain',c,a,q,r,s);sleeve.face('plain',c,s,r,q,a)
  }
  sleeve.box('brass',0xe6d7a8,.059,-.136,-.144,.012,.012,.007)
 }
 const cloth=b.finish(palette);cloth.position.set(0,1.07,-.385);cloth.name='The last clean shirt';group.add(cloth)
}
export function actor(site,i,palette,successor=0){
 const d=site.d
 const npc=d.npc[i],path=d.paths[i-d.npc.length]
 const stall=site.vendors[i-d.npc.length-d.paths.length]
 const fishing=stall?.angler
 const profile=profileOf(d,npc,path?.kind||(stall?.host?'smith':stall?.guest||fishing?'settler':'merchant'),i,stall),{kind}=profile
 profile.as=present(profile.as,women.has(profile.as))
 const {group,update,grasp,speak,bones}=makePerson(kind,profile.as,false,kind==='guard'?'halberd':undefined)
 const gate=path?.kind==='guard'&&path.points[0][1]<-35&&d.port.people?.[0]==='orc'
 const bear=gate?makeBeast('warbear',{seed:.76,scale:.93}):null
 if(bear)group.add(bear.group)
 const low=site.quality==='low'
 if(low)group.cullRadius=fishing?9:4
 site.root.add(group)
 const stature=profile.size*(stall?.keeper?peoples[household(d,stall,i+109)]?.height||1:1)
 const plank=(stall?.host||stall?.keeper)&&stature<.9?1.131*(1-stature):0
 const near=plank?.6*(1-stature):0
 const rag=stall?.host?barCloth(group):null,token=rag&&keeps[d.port.id]?fist(...keeps[d.port.id]):null,lift=rag&&keeps[d.port.id]?.[1]?.at||[-.33,1.36];let lifted=0
 const {hat,mug,seatTurn,freeHand,dispose}=outfit(site,group,i,profile,npc,palette,stall,successor)
 const trade=stall?.shop&&d.shops.find(l=>l.shop.id===stall.shop)?.shop
 const work=trade?.people&&trade.counters[0]
 const sewing=profile.name==='Lady Vey'
 if(sewing)shirt(group,palette)
 const body=group.children[0]
 const chest=group.getObjectByName('chest'),head=group.getObjectByName('head')
 const carry=group.getObjectByName('arm1'),wrist=group.getObjectByName('hand1'),forearm=group.getObjectByName('elbow1')
 const hand=group.getObjectByName('arm-1'),elbow=group.getObjectByName('elbow-1')
 let stride=0,last=-1,lastNow=-1,nextAt=0,angle=group.rotation.y
 group.shotId=townKey(d.port.id,i)
 group.name=profile.name||kind
 const guest=!!stall?.guest,room=d.lots.find(l=>l.room)
 // One supper guest sets the mug aside for the evening music.
 const fiddle=stall?.supper===-1&&given(group,'fiddle'),bow=fiddle&&given(group,'fiddlebow')
 const fish=fishing?angling(group,palette,stall):null
 const grip=fishing?group.getObjectByName('hand-1'):null
 const hips=group.getObjectByName('hips')
 const legs=sides.map(f=>['thigh','calf','foot'].map(name=>group.getObjectByName(name+f)))
 const palm=group.getObjectByName('hand-1')
 if(token){token.visible=false;palm.add(token)}
 const wiping={a:hand,e:elbow,h:palm},resting={a:carry,e:forearm,h:wrist}
 const load=wrist.children.filter(child=>!child.isBone),loaded=load.length>0
 let drink
 const temperament=Math.abs((d.seed+i*17)%5)
 if(guest||fishing){
  group.position.set(stall.x,stall.y,stall.z)
  group.rotation.y=stall.a
 }else if(stall){
  const shift=(stall.reach??.51)+near
  group.position.set(stall.x-shift*sin(stall.a),stall.y+plank,stall.z-shift*cos(stall.a))
  if(plank)group.add(standing(plank,profile.size,palette))
  group.rotation.y=stall.a+PI
 }
 if(npc){
  const {x,z}=d.local(npc.x,npc.z)
  group.position.set(x,npc.y,z)
  group.rotation.y=d.yaw-npc.yaw
 }
 // Somebody with errands. Where they are is a matter of the clock alone.
 const day=path?rounds(d):null
 const k=i-d.npc.length,habit=errand(group)
 const route=path?w=>errandPose(d,w,key,day,k,i,profile.as,kind==='guard'):null
 group.scale.setScalar(profile.size)
 const data={id:i+1,paces:!stall}
 const terrain={height:d.level}
 const step={}
 let familiar=false,greetAt=0,glance=0,tilt=0
 let heard=0,toward=0,answer=null,held=null,seenAt=0,regard=null,parts=null,waved=''
 let fear=0,bearing=0,startled=-10,busy=0,doing='',side=1,blow=null,sore=-99
 const lady=women.has(profile.as),key=townKey(d.port.id,i),flight={},home=group.position.clone()
 // A hidden walker gets no pose update. Fit the finished mesh here too,
 // so the first step ashore does not have to bind an entire street.
 function fitAhead(){
  if(!outfitted(body.material))return false
  if(!body.material.userData.cut)return true
  if(!body.material.userData.cut.ready)return false
  body.geometry=nearness(kind,body)
  return body.geometry.attributes.position.count>3
 }
 // Before the tailor finishes the geometry is a single empty triangle.
 const prepared=()=>group.visible&&body.visible&&body.geometry.attributes.position.count>3
 return {group,key,route,profile,gate,successor,speak,guest,prepared,outfitted:()=>outfitted(body.material),fitAhead,ready:()=>prepared()&&submitted(body),dispose(){if(bear){bear.group.removeFromParent();bear.dispose()}rag?.material.dispose();token?.traverse(o=>{for(const q of o.userData.own||[])q.dispose()});dispose()},index:i,women:lady,role:npc?'npc':stall?.host?'host':stall?.rival?'rival':'',hail:(secs,at,o={})=>{
   // Whoever is minding a line, a pot or a spear does it with the hand that is left.
   const free=fishing||guest||stall?1:loaded||kind==='guard'?1:2;waved=o.gesture||chooseGesture(kind==='guard'?'guard':fishing?'angler':o.manner,kind==='guard'?0:free,waved,undefined,o.off)
   regard={secs,smile:o.smile??.6,k:regard?.k||0,side:free<2?-1:1,gesture:waved};held=answer={end:(at??seenAt)+secs,x:group.position.x,z:group.position.z,secs,left:secs,busy:o.hears?secs:gestures[waved][0]+.2,far:o.far||4.6}},as:profile.as,voice:(lady?3:0)+i%3,
  nudge(t){if(!blow&&!fear)blow={at:t,down:false,light:true,held:.6,x:group.position.x,z:group.position.z,side:i%2?1:-1}},
  kind,get act(){return doing},get held(){return held},get fear(){return fear},
  get down(){return blow?.down&&data.fall!=null},
  get chat(){return doing==='chat'&&busy>.8?habit.last:null},
  // Hit by somebody standing at `from`, in town coordinates.
  strike(from,tool,t,wound){
   if(this.down)return false
   const heavy=['sword','axe','pick','hammer','bow'].includes(tool),down=heavy&&t-sore<25||armedTool(tool)
   sore=t
   const a=atan2(from.x-group.position.x,from.z-group.position.z),X=group.position.x-sin(a)*.34,Z=group.position.z-cos(a)*.34,at=d.world(X,Z),ok=path&&!d.blocked(at.x,at.z)&&Math.abs(d.level(X,Z)-group.position.y)<.25
   blow={at:t,down,wound,held:down?7.9:1.5,x:ok?X:group.position.x,z:ok?Z:group.position.z,side:sin(a-group.rotation.y)>0?1:-1}
   if(down)angle=group.rotation.y=a+PI
   return down?'down':'hurt'
  },
  animate(t,eye,talking,g){
   const before=seenAt
   if(!this.move(t,eye,talking,g))return
   const pos=group.position,dt=max(0,min(.1,t-before))
   const near=g?.walker&&!stall&&!blow&&!fear&&!held&&!talking&&!g.parley?.busy&&hypot(pos.x-eye.x,pos.z-eye.z)<12
   if(near&&(!room||Math.abs(pos.x-room.x)>room.w/2||Math.abs(pos.z-room.z)>room.d/2)){
    const watch=passing(site,g,eye),dx=eye.x-pos.x,dz=eye.z-pos.z,r=hypot(dx,dz)
    const front=a=>atan2(sin(a-group.rotation.y),cos(a-group.rotation.y))
    const a=front(atan2(-dx,-dz)),face=r<4.4&&Math.abs(a)<1.36&&Math.abs(g.walker.y-pos.y)<1.4
    const friend=familiar
    if(face&&!regard&&!watch.running&&r>1.4&&t>watch.hello&&t>greetAt&&(friend||sin(i*12.3+t*.71)>.83)){
     watch.hello=t+2.8;greetAt=t+22
     regard={secs:1.82,k:0,smile:.42,side:-1,gesture:friend&&kind!=='guard'?'brim':'nod'}
    }
    const sky=!face&&watch.sky&&sin(t*1.28+i*4.31)>.13?watch.sky:null
    const turn=sky?front(atan2(pos.x-sky.x,pos.z-sky.z)):a
    const look=!regard&&(face||sky&&Math.abs(turn)<1.58)
    glance=T.MathUtils.damp(glance,look?T.MathUtils.clamp(turn,-.58,.58):0,6,dt)
    tilt=T.MathUtils.damp(tilt,look&&sky?min(.65,atan2(sky.y-pos.y,hypot(sky.x-pos.x,sky.z-pos.z))):0,5,dt)
    head.rotation.y+=glance;head.rotation.x+=tilt
   }
   if(talking&&npc?.role===talking||held&&held.by===g?.p?.id)familiar=true
   const up=regard?.gesture==='brim'?(regard.t||0)-.18:0
   hat.tip(T.MathUtils.smoothstep(up,.4,.59)*(1-T.MathUtils.smoothstep(up,.78,.96)))
   if(regard&&group.visible&&!blow){const q=group.position;if(!attend(parts??=partsOf(group),regard,max(0,min(.1,t-before)),eye.x-q.x,(eye.y??q.y)-q.y,eye.z-q.z,group.rotation.y))regard=null}
   g?.parley?.regard?.(group,head)
   if(npc)g?.parley?.stage?.(group,key,grasp,speak)
  },
  move(t,eye,talking,g){
  const now=g?.w?.time??t,farSkip=low?14:path?72:36
  if(last>=0&&now>=lastNow&&now<nextAt&&group.visible&&!blow&&!regard&&!talking&&!g?.w?.province?.justice?.flights?.[key]&&hypot(eye.x-group.position.x,eye.z-group.position.z)>farSkip){
   if(path)site.room?.reserve(group.position.x,group.position.z)
   group.matrixWorldAutoUpdate=false
   return false
  }
  const guard=kind==='guard'
  // The live patrol replaces the walkers on its beat, never a named post.
  if(path&&guard&&g?.w?.province?.justice?.guards?.some(a=>a.port===d.port.id)){
   group.visible=false;group.matrixWorldAutoUpdate=false;last=-1;lastNow=-1;nextAt=0
   return false
  }
  let walk=0
  const shop=stall?.shop&&g.w.shops?.[stall.shop],robbery=shop?.alarm,heldUp=robbery&&now-robbery.at<3.6
  if(stall&&(!atPost(stall,now)||stall.shop&&(!site.open?.has(stall.shop)||shop?.until>now&&!heldUp))){
   group.visible=false;group.matrixWorldAutoUpdate=false;last=-1;nextAt=0;return false
  }
  const beat=max(0,min(.1,t-seenAt));seenAt=t
  if(answer&&(t>=answer.end||blow))answer=null
  held=stopped(g?.w?.province?.justice,key,now)||answer
  const f=g?.w?.province?.justice?.flights?.[key],escape=flightAt(f,streetClock(g?.w,key,now),flight)
  if(escape){
   answer=held=null;busy=0;regard=null
   group.position.set(escape.x,d.level(escape.x,escape.z),escape.z)
   group.rotation.y=escape.a
   walk=escape.clip==='run'?1.5:escape.clip==='walk'?.74:0
  }else if(stall)group.position.copy(home)
  const p=route&&!escape?route(g.w):null
  if(path&&!p&&!escape){group.visible=false;group.matrixWorldAutoUpdate=false;last=-1;nextAt=0;return false}
  if(p&&answer){
   p.x=answer.x;p.z=answer.z;p.walk=0;site.room?.reserve(p.x,p.z)
  }else if(p&&site.room&&!site.room.place(p,!!p.walk)){
   group.visible=false;group.matrixWorldAutoUpdate=false;last=-1;nextAt=0;return false
  }
  if(p){
   group.position.set(p.x,d.level(p.x,p.z),p.z)
   walk=p.walk
   group.rotation.y=p.a
   if(p.act!==doing&&busy<.02){doing=p.act;side=(p.n+i)%2?1:-1}
  }
  else if(!escape&&(guest||fishing)){
   group.rotation.y=stall.a
  }else if(!escape&&stall){
   // Whoever is spoken to over the bar leaves the glasses alone for a minute.
   group.rotation.y=stall.a+PI+(rag||work?0:.32*sin(now*.7+i))
   if(stall.fare){
    const dx=home.x-eye.x,dz=home.z-eye.z
    const target=dx*dx+dz*dz<16?atan2(dx,dz):stall.a+PI
    const turn=target-angle
    group.rotation.y=last<0?target:angle+atan2(sin(turn),cos(turn))*(1-Math.exp(-10*beat))
   }
  }else if(!escape){
   const {x,z}=d.local(npc.x,npc.z)
   const elapsed=t-last
   const y=last<0||elapsed>.3||elapsed<0?npc.y:group.position.y+T.MathUtils.clamp(npc.y-group.position.y,-elapsed*1.8,elapsed*1.8)
   group.position.set(x,y,z)
   const gait=npc.walk?min(1,.32+.4*npc.walk):0
   stride=elapsed>.25||elapsed<0?gait:T.MathUtils.damp(stride,gait,17,elapsed)
   walk=stride<.01?0:stride
   group.rotation.y=d.yaw-npc.yaw
  }
  // A visitor at the bar may be on an ordinary street route.
  const inside=room&&Math.abs(group.position.x-room.x)<room.w/2&&Math.abs(group.position.z-room.z)<room.d/2
  hat.update(inside||!escape&&(guest||stall&&!fishing||p?.indoors||p?.act==='sit'||p?.act==='sup'),g?.weather?.rain)
  const supper=p?.indoors&&!blow&&!escape
  if(supper&&!drink&&has('tankard')){
   drink=fist('tankard',{left:true})
   wrist.add(drink)
  }
  if(drink){
   drink.visible=!!supper
   for(const o of load)o.visible=!supper
  }
  const dist=hypot(eye.x-group.position.x,eye.z-group.position.z)
  if(path&&dist<4&&!escape&&!inside&&!held&&!blow&&!guard&&g?.walker&&Math.abs(group.position.y-g.walker.y)<1.4){
   const n=makeRoom(d,passing(site,g,eye),step,group.position,i)
   if(n){group.position.y=d.level(group.position.x,group.position.z);walk=max(walk,.48*n)}
  }
  group.visible=dist<(low?85:130)
  if(!group.visible){group.matrixWorldAutoUpdate=false;fear=0;last=-1;nextAt=0;return false}
  group.matrixWorldAutoUpdate=true
  if(bear){
   const a=group.rotation.y,x=group.position.x+1.39*cos(a)+.8*sin(a),z=group.position.z-1.39*sin(a)+.8*cos(a)
   const y=d.level(x,z)-group.position.y
   bear.group.position.set(1.39,y,.8)
   bear.group.visible=Math.abs(y)<.65&&!blow
   bear.update(t,beat,walk*1.8,{look:.44*sin(t*.68)},dist)
  }
  const dt=t-last
  if(escape&&dist<15){
   const pos=group.position,c=cos(d.yaw),s=sin(d.yaw)
   g.people?.alarm(d.port.id,f,now,d.port.landX+c*pos.x-s*pos.z,pos.y,d.port.landZ+s*pos.x+c*pos.z,lady,{key,profile})
  }
  const notice=g?.w&&reactionAt(g.w,key)
  const threat=notice?{strength:1,heading:notice.a+d.yaw}:danger(d,group.position,g)
  const target=escape?walk?.16:.84:heldUp?1:threat?.strength||0
  bearing=escape?.a??threat?.heading??group.rotation.y
  if(target>.61&&fear<.56&&t-startled>1.5)startled=t
  fear=dt>.4||dt<0?target:T.MathUtils.damp(fear,target,target>fear?12:2.15,dt)
  if(fear<.004)fear=0
  const alarm=T.MathUtils.smoothstep(fear,.15,.81)
  const cover=T.MathUtils.smoothstep(fear,.46,.98)
  if(fear&&!escape&&(npc||guard)){
   const off=bearing-group.rotation.y
   group.rotation.y+=atan2(sin(off),cos(off))*T.MathUtils.smoothstep(fear,.09,.48)
  }
  if(walk&&!guard&&cos(group.rotation.y-bearing)<0)walk=min(1,walk+.25*cover)
  body.castShadow=dist<33
  nextAt=dist>farSkip?now+(dist>65?.08:.045)+(last<0?(i%5)*.016:0):0
  angle=group.rotation.y
  const hurt=blow&&felt(t)
  update(t+i*.33,walk,0,guard&&fear>.43,data,t,terrain)
  const seated=(guest||stall?.rival||p?.act==='sit')&&!escape
  // Sit across the chair, a little forward of the back rail,
  // leaving the tail or the folded primaries free on the open side.
  // The inn already has backless benches along the table.
  if(seated&&!guest&&seatTurn){
   group.position.x-=sin(group.rotation.y)*.105
   group.position.z-=cos(group.rotation.y)*.105
   group.rotation.y+=seatTurn
  }
  body.position.y=seated?.43*(1-body.scale.y):0
  last=t;lastNow=now
  if(hurt===2)return true
  if(notice&&!escape&&!hurt){group.rotation.y=notice.a+d.yaw;reactFigure({bones},notice);return true}
  if(escape&&!hurt){
   if(!walk&&escape.clip!=='gaze')habit.do(escape.clip,1,t+i,{since:escape.run})
   return true
  }
  if(supper&&!fear){
   // From the bar face to the near edge is just over forty centimetres.
   // Keep the middle free for the customer speaking to the keeper.
   const bar=room.room.bar,x=p.x-room.x-bar.x,z=p.z-room.z-bar.z
   const reach=x*sin(bar.a)+z*cos(bar.a),across=x*cos(bar.a)-z*sin(bar.a)
   const lean=reach>.82&&reach<1.19&&Math.abs(across)<bar.w/2+.06
   const turn=atan2(sin(p.a-bar.a),cos(p.a-bar.a))
   if(lean){
    // Finish the last short step to the counter. Leave room for the
    // resting hand even when standing at the very end of the bar.
    const step=.89-reach,shift=max(0,.32-bar.w/2-across)
    group.position.x+=step*sin(bar.a)+shift*cos(bar.a)
    group.position.z+=step*cos(bar.a)-shift*sin(bar.a)
    group.rotation.y=bar.a+T.MathUtils.clamp(turn,-.23,.23)
   }
   habit.do('taproom',1,t+i*2.3,{reach:lean?.89:0,scale:group.scale.x,turn,first:p.errand?.first,since:p.since})
   grasp(1,1);grasp(-1,.14);busy=0
   return true
  }
  if(p){
   const want=p.act&&p.act===doing&&!walk&&!fear&&!hurt?1:0
   busy=dt>.4||dt<0?want:T.MathUtils.damp(busy,want,want?3.4:7,dt);if(busy<.004)busy=0
   if(busy&&doing)habit.do(doing,busy,t+i*2.3,{side,loaded,turn:p.errand,g,dist,first:p.errand?.first,since:p.since})
  }
  if(npc&&!p){
   const want=npc.act==='warm'&&!walk&&!fear&&!hurt&&dist>3.4&&!talking?1:0
   busy=dt>.4||dt<0?want:T.MathUtils.damp(busy,want,want?2.4:5,dt);if(busy<.004)busy=0
   if(busy)habit.do('warm',busy,t+i*2.3,{side:1,loaded,g,dist})
  }
  if(rag){const o=atan2(group.position.x-eye.x,group.position.z-eye.z)-angle;toward=T.MathUtils.damp(toward,serving(talking)?T.MathUtils.clamp(atan2(sin(o),cos(o)),-1.45,1.45):0,5,max(0,min(.1,beat)))}
  if(heldUp&&!hurt){
   const loaded=stall.armed&&robbery.role===stall.role,up=T.MathUtils.smoothstep(now-robbery.at,0,.64)
   hand.rotation.x+=up*(loaded?1.12:2.22)
   hand.rotation.z+=up*(loaded?.14:.48)
   carry.rotation.z-=up*(loaded?.14:.48)
   carry.rotation.x+=up*(loaded?1.26:2.22)
   elbow.rotation.x+=up*(loaded?.76:.51)
   forearm.rotation.x+=up*.51
   return true
  }
  activity(t,dist,talking)
  if(seated)seatKnees(bones,body.scale.y)
  if(hurt)reel(t)
  if(threat?.relief!=null&&threat.relief<1.55){
   const sigh=sin(PI*threat.relief/1.55)
   chest.rotation.x-=.068*sigh
   head.rotation.x-=.143*sigh
  }
  if(freeHand)grasp(-1,fishing?1:rag?lifted>.3?1:0:.12)
  grasp(1,loaded||fishing||guard?1:rag?0:.1)
  if(!fear)return true
  const turn=bearing-angle
  const yaw=T.MathUtils.clamp(atan2(sin(turn),cos(turn)),-1.19,1.19)
  const jolt=sin(PI*T.MathUtils.smoothstep(t-startled,0,.45))*alarm
  head.rotation.y=T.MathUtils.lerp(head.rotation.y,yaw-chest.rotation.y,min(1,2.8*fear))
  head.rotation.x+=.1*jolt-.11*alarm
  if(guard)return true
  const brace=path&&cos(turn)<0?.24:1
  const duck=cover*(.61+.113*temperament)*brace
  chest.rotation.x+=.21*jolt-.36*duck
  head.rotation.x+=.14*duck
  chest.rotation.y+=.17*sin(2*t+i)*alarm
  chest.rotation.z+=alarm*(temperament-2)*.073
  if(!guest){
   // A two-link squat keeps the soles planted while ducking.
   const knee=.61*duck*(1-.81*walk)
   for(const [thigh,calf] of legs){
    thigh.rotation.x+=knee
    calf.rotation.x-=2*knee
   }
   hips.position.y-=.86*(1-cos(knee))
  }
  if(fishing){fish(t,0);return true}
  const shield=alarm*brace*(freeHand?1:.14)
  const wave=.07*sin(t*13+i)
  hand.rotation.x=T.MathUtils.lerp(hand.rotation.x,.89+wave+.19*cover+.082*temperament,shield)
  hand.rotation.z-=.29*shield
  hand.rotation.y+=.42*shield
  elbow.rotation.x=T.MathUtils.lerp(elbow.rotation.x,1.25+wave+.5*cover,shield)
  palm.rotation.y=T.MathUtils.lerp(palm.rotation.y,1.31,shield)
  if(!loaded){
   carry.rotation.x+=alarm*(1.03+wave+.11*temperament)
   carry.rotation.z+=.32*alarm
   forearm.rotation.x+=alarm*1.73
   wrist.rotation.y-=1.21*alarm
  }else carry.rotation.z+=.16*shield
  return true
 }}
 // What a blow does. 1 is a stagger, 2 is flat on the boards.
 function felt(t){
  const {at,down}=blow,s=t-at
  if(s>blow.held+.7||s<-1){blow=null;delete data.fall;return 0}
  if(!down)return s<(blow.light?.42:1.15)?1:0
  data.fall=s<6.4?min(1,s/.92):Math.max(0,1-(s-6.4)/1.5)
  if(s>blow.held-.04){delete data.fall;return 0}
  return 2
 }
 function reel(t){
  if(blow.light){const j=sin(PI*min(1,(t-blow.at)/.42));chest.rotation.y+=blow.side*.3*j;chest.rotation.x-=.07*j;head.rotation.y-=blow.side*.2*j;return}
  const s=t-blow.at,j=sin(PI*T.MathUtils.smoothstep(s,0,.42)),hold=T.MathUtils.smoothstep(s,.05,.3)*(1-T.MathUtils.smoothstep(s,.75,1.15)),f=blow.side
  if(blow.wound?.part==='head')head.rotation.x+=.5*j
  if(blow.wound?.part==='leg')hips.position.y-=.19*j
  if(blow.wound?.part==='arm')hand.rotation.z+=.75*f*j
  chest.rotation.x+=.34*j-.3*hold;chest.rotation.y+=f*.5*j;chest.rotation.z+=f*.22*j
  head.rotation.x+=.3*j-.24*hold;head.rotation.y+=f*.6*j;head.rotation.z+=f*.3*j
  hand.rotation.x=T.MathUtils.lerp(hand.rotation.x,2.05,hold);hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,-.16,hold);elbow.rotation.x=T.MathUtils.lerp(elbow.rotation.x,2.1,hold)
  if(!loaded){carry.rotation.x=T.MathUtils.lerp(carry.rotation.x,1.5,hold);forearm.rotation.x=T.MathUtils.lerp(forearm.rotation.x,1.6,hold)}
  for(const [thigh,calf] of legs){thigh.rotation.x+=.3*hold;calf.rotation.x-=.55*hold}
  hips.position.y-=.07*hold
 }
 // Somebody with a hand of cards, who has seen you come in.
 function ponder(t,dist){
  const think=(.5+.5*sin(t*.43+i))**5,look=T.MathUtils.smoothstep(6-dist,0,2)*(1-think)
  hips.position.y=.609
  chest.rotation.x=-.15-.05*think;chest.rotation.y=.05*sin(.4*t+i)
  for(const [thigh,calf,foot] of legs){thigh.rotation.x=1.381;calf.rotation.x=-1.422;foot.rotation.x=.041}
  carry.rotation.set(.62+.05*sin(t*.7),-.12,.1);forearm.rotation.set(1.42+.04*sin(t*.7+1),-.3,0);wrist.rotation.set(-.5,.1,0)
  hand.rotation.set(.5+.32*think,.1,-.05);elbow.rotation.set(.95+.85*think,.25*think,0)
  head.rotation.x=T.MathUtils.lerp(-.3,.12,look);head.rotation.y=head.rotation.y*look+.12*sin(t*.5)*(1-look)
 }
 function serving(talking){return !!stall?.host&&/keeper$/.test(talking||'')}
 function activity(t,dist,talking){
  if(work&&dist<12&&!talking&&!held&&!fear&&!blow){
   // The rear edge of the worktop stays a palm's length from the keeper,
   // even on the raised footboard that lets a short keeper reach the till.
   const scale=group.scale.x,y=work.h+.065-plank,z=near-.49
   const k=trade.kind,a=t*(k==='jeweller'?5.4:2.7)+i
   const roll=k==='baker'||k==='chandler',cut=k==='market'||k==='jeweller'
   const sweep=k==='healer'?.067*sin(a):roll?0:.119*sin(a)
   const press=roll?.089*cos(a):0,lift=cut?.154*max(0,cos(a)):0
   chest.rotation.x-=.23-press*.67
   head.rotation.x-=.21
   head.rotation.y-=sweep
   put(wiping,-1,[(-.125+sweep)/scale,(y+lift)/scale,(z+press-(k==='healer'?.078*cos(a):0))/scale],{on:null,way:[.41,-.1,-1],palm:[0,-1,0]})
   put(resting,1,[.148/scale,y/scale,(z+press)/scale],{on:null,way:[-.36,-.1,-1],palm:[0,-1,0]})
   return
  }
  if(sewing){
   for(const f of [-1,1])put(f===1?resting:wiping,f,[f*.18,1.06,-.386],{on:null,way:[-f,.06,-.43],palm:[0,1,0]})
   if(!talking)head.rotation.x-=.18+.14*cos(t*.67)
   return
  }
  if(fishing){
   const bite=(.5+.5*cos(.83*t+i))**12
   chest.rotation.set(-.14+.086*bite,.027*sin(.82*t+i),0)
   head.rotation.x-=.165+.149*bite
   hand.rotation.set(.61+.16*bite,.106,-.069)
   elbow.rotation.set(1.036+.34*bite,-.086,0)
   grip.rotation.set(-1.29-.232*bite+.029*cos(t*3),-.04,0)
   carry.rotation.x=.59+.13*bite
   forearm.rotation.set(1.11+.14*bite,.65,0)
   fish(t,bite)
   return
  }
  if(guest){
   if(stall.rival)return ponder(t,dist)
   // The far end of the bench gets quiet after supper. A hail or
   // a fright brings the sleeper back to the table.
   const doze=stall.supper===1&&!talking&&!regard&&!busy&&!held?T.MathUtils.smoothstep(lastNow%2400,1520,1600)*(1-fear):0
   const sip=(.5+.5*sin(t*.98+i*3))**6*(1-fear)*(1-doze)
   hips.position.y=.609
   chest.rotation.x=-.162+.116*sip
   chest.rotation.y=.086*sin(.6*t+i)
   for(const [thigh,calf,foot] of legs){
    thigh.rotation.x=1.381
    calf.rotation.x=-1.422
    foot.rotation.x=.041
   }
   if(fiddle){
    const playing=lastNow%2400>1430&&!fear&&!regard&&!held
    bow.visible=fiddle.visible=playing
    if(mug)mug.visible=!playing
    if(playing){habit.do('fiddle',1,t,{});return}
   }
   // The mug stands on the table with a hand round it, and goes up to the mouth and back.
   put(resting,1,[.21-.12*sip,.87+.43*sip,-.42+.2*sip],{on:null,way:[-.72-.1*sip,-.12+.1*sip,-.68],thumb:[0,1-.45*sip,.12+.75*sip],elbow:[.75,-.65,.1]})
   head.rotation.x=.041+.23*sip
   head.rotation.y+=.29*sin(t*.56+i)
   hand.rotation.x=.251+.17*sin(.63*t+i)
   elbow.rotation.x=1.03
   if(doze){
    const nod=.025*sin(t*1.7+i)
    chest.rotation.x-=doze*(.39+nod)
    head.rotation.x-=doze*(.63+nod)
    head.rotation.y*=1-doze
    head.rotation.z+=.18*doze
    if(bones.lids)bones.lids.scale.x=max(bones.lids.scale.x,1+doze)
    put(wiping,-1,[-.08,.87,-.45],{on:null,way:[.9,-.09,-.32],palm:[0,-1,0]})
   }
   return
  }
  if(loaded){
   carry.rotation.z+=.156
   carry.rotation.x+=.27
   wrist.rotation.x-=.21
   if(npc?.role==='market'){
    habit.do('ledger',1,t)
   }else if(npc?.role==='local'&&['rook','tarn','crown','drift','elm'].includes(d.port.id)){
    forearm.rotation.x+=.89
    wrist.rotation.x-=1.13
    carry.rotation.z+=.17
   }
  }
  if(rag){
   // The bar is at 1.131 m from the floor. The two hands rest at
   // different heights because one is on top of the folded cloth.
   const scale=group.scale.x,hearing=serving(talking),phase=t*2.32+i
   if(!hearing&&!fear||!rag.position.y){
    const stroke=.5+.5*cos(.57*t+i)
    rag.position.set((-.144+.122*sin(phase)*stroke)/scale,(1.131-plank)/scale,(near-.569-.035*cos(phase)*stroke)/scale)
    rag.rotation.y=.13*sin(phase-.6)
   }
   if(!fear){
    const {x,y,z}=rag.position
    chest.rotation.x-=.28;chest.rotation.y+=.16*(x+.14)
    chest.rotation.y+=.36*toward;head.rotation.x+=hearing?.25:-.14;head.rotation.y+=.62*toward+.25*sin(t*.56+i)*(hearing?.2:1)
    lifted=token?T.MathUtils.damp(lifted,hearing?1:0,6,max(0,min(.1,t-heard))):0;heard=t
    if(token)token.visible=lifted>.3
    // With something to say, the hand comes up off the cloth, and there is something in it.
    const u=lifted*lifted*(3-2*lifted),mix=(a,b)=>a+(b-a)*u,wag=.035*sin(t*2.6+i)*u
    const does=hearing?acting.kind:'',v=does?acting.k:0,aim=does==='aim'?v:0
    if(does==='up'){head.rotation.x+=.42*v;head.rotation.y+=.3*v}
    if(aim){
     // At the place by the fire. It is the same place in every one of these houses.
     const inn=stall.fire??=(l=>l?{x:l.x+l.room.hearth.x-group.position.x,z:l.z+l.room.hearth.z+.9-group.position.z}:{x:-1,z:-1})(d.lots.find(l=>l.room)),a=group.rotation.y,X=inn.x*cos(a)-inn.z*sin(a),Z=inn.x*sin(a)+inn.z*cos(a),l=Math.hypot(X,Z)||1
     head.rotation.y+=aim*.55*Math.atan2(-X,-Z);chest.rotation.y+=aim*.18*Math.sign(-X)
     stall.way=[X/l,.1,Z/l]
    }
    const way=stall.way||[0,0,-1],turned=(a,i)=>a+(way[i]-a)*aim
    put(wiping,-1,[mix(x,lift[0]/scale)-.08*aim,mix(y+.034,(lift[1]-plank)/scale)+wag-.02*aim,mix(z,(near-.42)/scale)-.03*aim],{on:null,way:[turned(mix(.14,.1),0),turned(mix(-.018,.12)+wag*2,1),turned(-1,2)],palm:[u,u-1,0]})
    const up=does==='shrug'?v:0
    put(resting,1,[.232+.1*up,y+.021+.2*up,(near-.557)/scale+.1*up],{on:null,way:[-.31+.75*up,-.06+.2*up,-1],palm:[0,-1+2*up,0]})
    if(up){head.rotation.z+=.12*up;chest.rotation.x+=.05*up}
   }
   return
  }
  if(stall){
   const reach=(.5-.5*cos(t*2.28+i))*(1-fear)
   chest.rotation.x-=.24*reach
   head.rotation.x-=.26*reach
   hand.rotation.x+=.82+.54*reach
   elbow.rotation.x+=.58*(1-reach)
  }
  if(npc){
   const near=T.MathUtils.smoothstep(6-dist,0,3)*(1-fear)
   const speaking=talking===npc.role
   const gesture=(.5+.5*cos(t*(speaking?2.81:1.31)+i*2))**4
   head.rotation.x+=near*(.032+(speaking?.064:.023)*sin(4*t+i))
   head.rotation.z+=near*.043*sin(2.15*t+i)
   chest.rotation.y+=.12*cos(t*.9+i)
   head.rotation.y-=near*(head.rotation.y*.73+chest.rotation.y)
   if(kind!=='guard'){
    hand.rotation.x+=near*(.33+.39*gesture)
    elbow.rotation.x+=near*(.46+.41*gesture)
    hand.rotation.z-=near*.28*gesture
    palm.rotation.y+=near*(.45+.54*gesture)
   }
  }
 }
}
