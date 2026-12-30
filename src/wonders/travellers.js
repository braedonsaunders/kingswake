import {reactFigure} from '../reactFigure.js'
import {absent,reactionAt} from '../../shared/citizens.js'
import * as T from 'three/webgpu'
import {movingParts} from '../webgpu/wonders.js'
import {sceneStage} from '../webgpu/stage.js'
import {siteById} from '../../shared/sites.js'
import {companies,companyAt,canHelpCompany} from '../../shared/wayfarers.js'
import {muleShape} from './mule.js'
import {makeBeast} from '../beasts.js'
import {makePerson} from '../people.js'
import {dressed} from '../figures.js'
import {likeness} from '../visages.js'
import {Mason,brass,iron,oak,lime,sides} from '../portsMason.js'

const {PI,sin,cos,abs,hypot,min,max}=Math
const palm=new T.Vector3(),along=new T.Vector3()
const red=0xb52e21,blue=0x1f5164,gold=0xffbc40,green=0x256158
function place(group,p){
 group.position.set(p.x,p.y+.036,p.z)
 group.rotation.set(p.pitch||0,-p.yaw,0,'YXZ')
}
function company(scene,palette,build,stage,id,g){
 const cast=[]
 const root=new T.Group(),release=[]
 scene.add(root)
 function part(parent,draw,x=0,y=0,z=0){
  const m=new Mason()
  draw(m)
  const g=m.finish(palette)
  g.userData.carried=true
  parent.add(g);g.position.set(x,y,z)
  for(const mesh of g.children){
   if(mesh.material===palette.wonderglass)mesh.castShadow=false
   release.push(()=>mesh.geometry.dispose())
  }
  return g
 }
 function beast(parent,kind,i,x,y,z,size=1){
  const b=makeBeast(kind,{seed:.123*i,scale:size})
  b.group.shotId=false
  parent.add(b.group);b.group.position.set(x,y,z)
  release.push(()=>b.dispose())
  return b
 }
 function person(parent,as,tint,x,y,z,clothes){
  const p=makePerson('settler',as),hat=dressed(p.group,as,clothes||likeness(as+tint+':'+x+','+z,as,tint),as)
  const key='procession.'+id+'.'+cast.length
  cast.push({p,key})
  p.group.shotId=as==='lad'?false:key
  parent.add(p.group);p.group.position.set(x,y,z)
  release.push(()=>{hat?.release?.();p.group.children[0]?.skeleton?.dispose()})
  return p
 }
 const move=build({root,part,beast,person})
 // Skin and faces are already tracked by the living batches. Only
 // lift the Mason parts off their hinges, including the second axle.
 const parts=[]
 root.traverse(o=>{if(o.userData.carried)parts.push(o)})
 const rig=movingParts(stage,parts)
 return {
  lamp:root.userData.lamp,
  move(...args){
   move(...args)
   for(const {p,key} of cast){
    if(id!=='landing')p.group.visible=true
    if(absent(g.w,key))p.group.visible=false
    else reactFigure(p,reactionAt(g.w,key))
   }
   rig.show(true)
  },
  close(){rig.remove();root.removeFromParent();for(const free of release)free()}
 }
}
function wheel(m,r,n=12){
 const rim=[]
 for(let i=0;i<=n*2;i++){
  const a=i*PI/n,p=[0,r*cos(a),r*sin(a)]
  if(i%2)m.beam('plain',brass,[0,0,0],p,.021)
  rim.push(p)
 }
 m.tube('plain',iron,rim,.037,6)
 m.beam('plain',red,[-.1,0,0],[.1,0,0],.123)
}
function sash(m,x,y,w,h){
 m.box('plain',lime,x,y,0,w+.12,h+.13,.076)
 m.box('lit',0xffffda,x,y+.065,.046,w,h,.026)
 m.box('plain',oak,x,y+.05,.066,.034,h+.03,.032)
 m.box('plain',oak,x,y+h*.54,.066,w,.032,.032)
 m.box('plain',oak,x,y,.043,w+.19,.067,.18)
}
function pennant(m,c,h){
 m.round('plain',brass,0,0,0,.038,h)
 const a=[0,h,0],b=[0,h-.72,0],d=[.37,h-.55,1.93]
 m.face('plain',c,a,b,d);m.face('plain',c,d,b,a)
}
function caravan(m,c){
 m.box('plain',oak,0,.74,0,2,.21,4.46)
 m.box('plain',c,0,.94,.12,1.92,1.77,3.67)
 for(const f of sides){
  const b=m.at(f*.96,.98,.12,PI*f/2)
  for(const x of [-1.15,0,1.15])sash(b,x,.49,.59,.72)
  for(const y of [.06,.28,1.56])b.box('plain',gold,0,y,0,3.69,.061,.08)
  for(let i=0;i<12;i++)b.facets('plain',gold,-1.65+i*.3,1.36,.039,.014,.18,.088,5)
  m.beam('plain',oak,[f*.49,.8,-1.9],[f*.49,1.07,-4.52],.068)
  m.box('plain',gold,f*.885,.95,1.956,.1,1.8,.12)
 }
 for(const f of sides){
  const cap=m.at(0,2.71,f>0?2.18:-2.04,f>0?0:PI)
  for(let i=0;i<10;i++){
   const a=i*PI/10,b=a+PI/10
   cap.face('plain',c,[0,-.04,0],[1.15*cos(a),.57*sin(a),0],[1.15*cos(b),.57*sin(b),0])
  }
  cap.box('plain',gold,0,-.049,0,2.31,.086,.078)
  cap.facets('plain',gold,0,.04,.03,.17,.35,.012,6)
 }
 sash(m.at(0,0,-1.73,PI),0,1.36,.85,.92)
 m.box('plain',green,0,1,1.968,.87,1.64,.07)
 sash(m.at(0,0,2.01),0,1.77,.49,.55)
 for(let i=0;i<10;i++){
  const a=i*PI/10,b=a+PI/10
  for(let k=0;k<12;k++){
   const z=-2.07+k*.36
   m.beam('plain',k%2?lime:red,[1.15*cos(a),2.72+.57*sin(a),z],[1.15*cos(b),2.72+.57*sin(b),z],.07,.36)
  }
 }
 pennant(m.at(0,3.26,1.48),c===red?gold:c,1.53)
}
function circus({root,part,beast,person}){
 const wagons=[red,blue,red,green,red].map((c,i)=>{
  const g=part(root,m=>caravan(m,c))
  const horse=beast(g,'horse',i,0,0,-4)
  const wheels=part(g,m=>{for(const f of sides)wheel(m.at(f*1.026,0,0),.49)},0,.53,1.3)
  const front=wheels.clone();front.position.z=-1.3;g.add(front)
  const bell=part(g,m=>m.round('plain',brass,0,0,0,.16,.22,.066),0,1.43,2.18)
  return {g,horse,wheels,front,bell}
 })
 const stage=wagons[2].g
 const wire=part(stage,m=>{
  for(const f of sides){
   m.beam('plain',red,[0,2.61,f*1.75],[0,5.62,f*4.72],.114)
   m.beam('plain',lime,[0,5.62,f*4.72],[0,3.28,0],.035)
   m.box('plain',gold,0,5.51,f*4.72,.69,.11,.55)
   pennant(m.at(.26,5.62,f*4.72),red,1.83)
  }
  m.beam('plain',iron,[0,5.59,-4.72],[0,5.59,4.72],.048)
 })
 const walker=person(wire,'sailor',red,0,5.62,0)
 part(walker.group,m=>{
  m.beam('plain',brass,[-2.63,0,0],[2.63,0,0],.045)
  for(const f of sides)m.facets('plain',red,f*2.63,-.11,0,.125,.22,.116,8)
 },0,1.08,-.28)
 return (o,t,dt,d)=>{
  for(const [i,{g,horse,wheels,front,bell}] of wagons.entries()){
   place(g,o.part(i-2))
   wheels.rotation.x=front.rotation.x=-o.phase/.53
   bell.rotation.x=o.age<4?sin(o.age*11)*.81:0
   horse.update(t+i,dt,o.v,{graze:o.rig},d)
  }
  wire.visible=o.rig>.01
  wire.scale.y=max(.01,o.rig)
  wire.position.y=3*(1-o.rig)
  const phase=min(32,max(0,o.act))*PI/16,k=cos(phase)
  walker.group.position.z=4.46*k
  walker.group.rotation.y=PI*max(0,min(1,(phase-PI+.1)*5))
  walker.group.rotation.z=sin(t*2.2)*.115
  walker.beat(t*4.3)
  walker.update(t,o.act<32?.48:0,0,false,{tool:'hands'})
  for(const f of sides)walker.hold(f,palm.set(.36*f,1.08,-.28),along.set(1,0,0))
 }
}
function cottage(m){
 m.box('plain',oak,0,.41,0,3.42,.32,6.3)
 m.box('plain',0xd3a24b,0,.73,-.52,3.28,2.66,4.97)
 for(const f of sides){
  const side=m.at(f*1.64,.77,-.52,f*PI/2)
  for(let i=0;i<16;i++)side.box('plain',0xf1c36b,0,i*.16,0,4.94,.018,.04)
  for(const x of [-1.43,0,1.43])sash(side,x,.75,.76,1.16)
  const end=m.at(0,3.36,f>0?2.97:-3.01,f>0?0:PI)
  end.face('plain',0xeeb555,[-1.68,0,0],[1.68,0,0],[0,1.28,0])
  sash(end,0,.13,.55,.64)
  m.beam('plain',blue,[f*1.94,3.21,-.14],[0,4.68,-.14],.17,6.34)
  for(const z of [3.03,-3.31])m.beam('plain',lime,[f*1.94,3.21,z],[0,4.68,z],.17,.13)
  for(const z of [-2.97,1.96,2.94])m.box('plain',lime,f*1.58,.7,z,.16,2.82,.16)
  m.box('plain',green,f*1.17,1.47,3,.83,.087,.1)
  for(let i=0;i<5;i++)m.box('plain',lime,f*(.78+.19*i),.71,3,.058,.78,.06)
 }
 m.box('plain',lime,0,3.31,2.95,3.45,.145,.17)
 m.box('plain',oak,0,3.32,2.48,3.31,.065,1.03)
 m.box('plain',green,0,.73,1.98,.91,2.15,.11)
 sash(m.at(0,1.78,2.04),0,0,.63,.85)
 m.box('plain',0x873b2c,.86,3.63,.4,.55,1.63,.55)
 m.box('plain',red,.86,5.26,.4,.65,.18,.65)
 for(const f of sides)m.box('plain',oak,-1.88,.67,f*2.84,.055,2.45,.055)
 m.beam('plain',iron,[-1.88,3,-2.84],[-1.88,3,2.84],.026)
 m.beam('plain',oak,[0,.56,-3],[0,1,-5.42],.115)
}
function house({root,part,beast,person}){
 const home=part(root,cottage)
 const family=[person(home,'goodwife',green,-.94,.74,2.45),person(home,'lad',red,.75,.74,2.49)]
 family[1].group.scale.setScalar(.73)
 const rollers=Array.from({length:7},()=>part(home,m=>{
  m.tube('plain',oak,[[-1.84,0,0],[1.84,0,0]],.21,12)
  for(const f of sides){
   for(let j=0;j<12;j++){
    const a=j*PI/6,b=a+PI/6
    m.face('plain',0xc79154,[f*1.84,0,0],[f*1.84,.21*cos(a),f*.21*sin(a)],[f*1.84,.21*cos(b),f*.21*sin(b)])
   }
   m.beam('plain',oak,[f*1.84,.018,0],[f*1.84,.15,.046],.018)
  }
 }))
 const line=Array.from({length:6},(_,i)=>part(home,m=>{
  const c=[lime,blue,lime,red,lime,gold][i]
  m.box('plain',c,0,i%2?-.63:-1,0,.04,i%2?.63:1,.65)
  if(i%2)m.box('plain',c,0,-.22,0,.06,.2,.91)
  for(const f of sides)m.box('plain',oak,0,-.06,f*.24,.066,.13,.045)
 },-1.88,3,(i-2.5)*.92))
 const teams=Array.from({length:6},(_,i)=>{
  const g=part(root,m=>{
   m.box('plain',oak,0,1.28,-.44,i===5?1.03:2.32,.133,.18)
   if(i<5)m.beam('plain',oak,[0,1,-.44],[0,1,-3.53],.087)
  })
  return {g,oxen:(i===5?[0]:sides).map(f=>beast(g,'ox',2*i+f+1,.61*f,0,0,.88))}
 })
 return (o,t,dt,d)=>{
  place(home,o)
  for(const [i,q] of family.entries()){
   q.update(t+i,0,0,false,{tool:'hands'})
   q.group.rotation.y=PI+sin(t*.54+i)*.59
  }
  for(const [i,s] of line.entries())s.rotation.z=-.22+.19*sin(t*2+i*.81)
  for(const [i,r] of rollers.entries()){
   r.position.set(0,.206,i-3.25+o.phase*.5%1)
   r.rotation.x=-o.phase/.42
  }
  for(const [i,{g,oxen}] of teams.entries()){
   place(g,o.part(5.1+3.09*i))
   for(const b of oxen)b.update(t,dt,o.v,{look:.31*sin(i+t)},d)
  }
 }
}
function moose({root,beast}){
 const b=beast(root,'moose',1,0,0,0,1.12)
 return (o,t,dt,d)=>{
  place(root,o)
  b.group.rotation.y=-o.aside*PI*.5
  b.update(t,dt,o.v,{graze:o.aside,look:sin(t*.44)},d)
 }
}
function postman({root,part,person}){
 const navy=0x1c314f
 const p=person(root,'clerk',blue,0,0,0,{face:'m16',hairStyle:'m04',hair:0x382320,
  wear:['shirt','jacket','trousers','boots'],top:0xf1e6d3,bottom:navy,second:navy,hat:{name:'peaked',tint:navy}})
 part(p.bones.chest,m=>{
  m.box('plain',oak,.31,-.42,.08,.32,.35,.29)
  m.box('plain',0x65402c,.31,-.32,.08,.34,.17,.31)
  for(const f of sides)m.tube('plain',0x71371e,[[-.16,.28,0],[-.17,.19,f*.16],[.13,-.09,f*.18],[.32,-.23,.09+f*.12]],.029)
  for(let i=0;i<5;i++)m.round('brass',brass,0,.14-i*.077,-.156,.017,.024)
  m.box('plain',0x60301b,.325,-.41,-.08,.3,.24,.042)
  m.box('brass',brass,.33,-.307,-.107,.055,.061,.022)
  m.box('plain',gold,.23,-.33,.28,.06,.044,.025)
 })
 part(p.bones['elbow1'],m=>{
  m.box('plain',lime,0,-.43,0,.32,.22,.023)
  for(const f of sides)m.beam('plain',oak,[f*.15,-.225,-.014],[0,-.37,-.014],.008)
  m.facets('plain',red,0,-.38,-.018,.033,.05,.03,6)
 })
 return (o,t)=>{
  place(root,o)
  p.beat(t*6)
  p.update(t,min(1,o.v*.6),0,false,{tool:'hands'})
  p.bones.arm1.rotation.x=1.06+.36*sin(t*3.5)
  p.bones.elbow1.rotation.x=1.16
 }
}
function hull(m,w,l){
 m.box('plain',blue,0,-.74,0,w,1.34,l)
 m.box('plain',red,0,.34,0,w+.05,.11,l+.05)
 m.box('plain',oak,0,.59,0,w+.16,.18,l+.16)
 for(const f of sides){
  for(let j=-2;j<=2;j++)m.box('plain',lime,f*w*.5,.76,j*l*.25,.068,.78,.068)
  m.box('plain',lime,f*w*.5,1.53,0,.09,.087,l)
 }
}
function band({root,part,person}){
 part(root,m=>{
  hull(m,4.5,10)
  for(const x of sides)for(const z of sides){
   m.round('plain',gold,x*2,.76,z*2.9,.071,3.28)
   pennant(m.at(x*2,4,z*2.9),red,1.28)
  }
  for(let j=-5;j<=5;j++)for(const f of sides)m.beam('plain',j%2?lime:red,[f*2.32,3.84,j*.59],[0,4.58,j*.59],.098,.59)
  m.round('plain',iron,0,.77,4,.33,3.65)
  m.round('plain',red,0,3.72,4,.34,.46)
  m.box('plain',oak,0,.77,-2,1,.32,.84)
 })
 const players=[0,1,2,3,4].map(i=>{
  const p=person(root,i===2?'sailor':'guard',red,i?i%2?-1:1:0,i?.77:1.09,i?i<3?-.49:1.23:-2)
  if(!i)p.group.scale.setScalar(.88)
  const horn=part(p.bones.chest,m=>{
   m.tube('brass',brass,[[0,0,-.09],[0,0,-.49],[0,-.18,-.53],[0,-.18,-.24],[0,-.07,-.19],[0,.04,-.32],[0,.04,-.83]],.026)
   m.tube('brass',brass,[[0,.04,-.83],[0,.04,-1.13]],k=>.04+(i?.14:.32)*k*k,16)
   for(let j=0;j<3;j++)m.round('brass',brass,0,-.12,-.34-j*.058,.018,.23)
  },0,.4,0)
  return {p,horn}
 })
 return (o,t)=>{
  place(root,o)
  root.rotation.z=.025*sin(t*1.12)
  root.position.y+=.084*sin(t*1.37)
  for(const [i,{p,horn}] of players.entries()){
   const play=o.solo?!i:o.playing
   p.update(t+i,0,0,false,{tool:'hands'})
   if(!i){
    const step=min(1,max(0,o.age*2),max(0,(31-o.age)*2))
    p.group.position.y=.77+.32*step
    p.group.position.z=-1.18-.82*step
   }
   p.group.rotation.y=.18*sin(t*3+i)
   horn.rotation.x=play?.19+.12*sin(t*3+i):-1.01
   for(const f of sides){
    p.hold(f,palm.set(f*.06,play?1.42:.99,f>0?-.43:-.34),along.set(0,0,-1))
   }
  }
 }
}
function race({root,part,beast,person}){
 const bike=part(root,m=>{
  for(const f of sides)m.beam('plain',iron,[f*.11,.84,0],[f*.11,1.86,0],.032)
  m.tube('plain',blue,[[0,.24,1.12],[0,1.24,.78],[0,1.66,.47],[0,1.72,0]],.042)
  m.beam('plain',oak,[-.34,1.86,0],[.34,1.86,0],.048)
  m.box('plain',oak,0,1.71,.28,.28,.07,.36)
 })
 const high=part(bike,m=>wheel(m,.81,23),0,.85,0),low=part(bike,m=>wheel(m,.19),0,.23,1.12)
 const rider=person(bike,'sailor',red,0,.81,.26,{face:'m23',hairStyle:'m04',beard:'moustache',hair:0x301b15,
  top:0x9b301d,bottom:0x483d32,wear:['gansey','breeches','riding'],hat:{name:'peaked',tint:0x58422b,lean:.06}})
 const mule=beast(root,'horse',2,0,0,0,.82)
 const boat=part(root,m=>hull(m,3.9,6))
 return (o,t,dt,d)=>{
  const p=o.mule
  boat.visible=!!o.packet
  if(o.packet)place(boat,o)
  place(bike,o);place(mule.group,o.packet?o:p)
  bike.translateX(-.91);mule.group.translateX(.91)
  if(o.packet){bike.position.y=mule.group.position.y=.82;mule.group.translateZ(-.47)}
  const a=o.packet?0:t*6.35
  high.rotation.x=-a;low.rotation.x=-a*3.69
  rider.update(t,0,0,false,{tool:'hands'})
  for(const f of sides){
   rider.hold(f,palm.set(.25*f,1.05,-.26),along.set(1,0,0))
   rider.bones['thigh'+f].rotation.x=.54+f*.37*cos(a)
   rider.bones['calf'+f].rotation.x=-.88+f*.42*sin(a)
  }
  mule.update(t,dt,o.packet?0:o.v,{look:.26*sin(t)},d)
  muleShape(mule)
 }
}
// The landing has its own range. It must be there when a rower sets
// out, however far the sleeper has got in the night.
function landing({root,part,person}){
 const site=siteById.get('mr-amory'),{x,z,w,_y,to:[end]}=site.landing
 root.position.set(site.x,site.y+_y,site.z+z)
 const n=Math.ceil((x-end)/.27),step=(x-end)/n
 part(root,m=>{
  for(let i=0;i<n;i++)m.box('plain',[0xac7750,0x955f3e,0xae805f][i%3],end+step*(i+.5),-.16,0,step-.009,.16,w)
  for(const f of sides){
   m.box('plain',oak,(x+end)/2,-.34,f,x-end,.2,.19)
   for(let j=0;j<=10;j++){
    const a=end+.15+(x-end-.3)*j/10
    m.round('plain',oak,a,-2,1.21*f,.115,2.36)
    m.round('plain',lime,a,.36,1.21*f,.12,.07)
   }
  }
  const b=m.at(end+.16,0,-1.21)
  b.round('plain',green,0,.43,0,.085,3.3)
  b.round('plain',lime,0,1.8,0,.089,.58)
  b.round('plain',red,0,3.73,0,.28,.16,.22)
  b.round('wonderglass',0xffe3a6,0,3.89,0,.2,.52)
  root.userData.lamp={x:root.position.x+b.x,y:root.position.y+4.15,z:root.position.z+b.z,I:24}
  b.round('plain',red,0,4.41,0,.31,.22,.058)
  for(let i=0;i<3;i++)m.round('plain',0xc4a068,end+.16,.15+.041*i,1.21,.15,.039)
  m.tube('plain',brass,Array.from({length:17},(_,i)=>[end+.16+.117*sin(i*PI/8),.29+.117*cos(i*PI/8),1.37]),.023,6)
 })
 const wife=person(root,'goodwife',green,x,0,0)
 const pot=part(wife.group,m=>{
  m.round('plain',green,0,0,0,.105,.19,.122)
  m.round('plain',lime,0,.1,0,.116,.021,.118)
  m.round('plain',green,0,.19,0,.13,.04,.05)
  m.round('plain',brass,0,.23,0,.026,.03)
  m.tube('plain',green,[[-.08,.05,0],[-.16,.105,0],[-.21,.2,0],[-.25,.205,0]],.031,7)
  m.tube('plain',iron,[[.09,.16,0],[.19,.2,0],[.2,.08,0],[.09,.04,0]],.015,6)
 },.07,1,-.37)
 return ({hold},t)=>{
  const age=hold?.moored?t-hold.pause:-1
  wife.group.visible=age>=0&&age<180
  if(!wife.group.visible)return
  const left=180-age,walk=max(0,23-min(age,left)*1.6)
  wife.group.position.x=end+1.3+walk
  wife.group.rotation.y=left<15?-PI/2:walk?PI/2:2.67
  wife.update(t,walk?.94:0,0,false,{tool:'hands'})
  pot.rotation.z=walk?0:.32*(1+sin(t*1.6))
  for(const f of sides)wife.hold(f,palm.set(.19*f,1.1,-.36),along.set(1,0,0))
 }
}
const builders={circus,house,moose,band,postman,race,landing}
export function processions(g,scene,palette,renderer){
 const stage=sceneStage(scene,renderer)
 const home=siteById.get('mr-amory'),all=home?.landing?[...companies,'landing']:companies
 const live=new Map(),next=new Map()
 return {
  get landingLamp(){return live.get('landing')?.lamp},
  update(dt,camera){
   const q=camera.position,t=g.w.time
   for(const id of all){
    const last=next.get(id)
    if(last&&abs(last.t-t)<.5&&abs(q.x-last.x)+abs(q.z-last.z)<60)continue
    const o=id==='landing'?{x:home.x,z:home.z,hold:g.w.province.sites.state[home.id+'.drift']}:companyAt(id,g.w)
    const d=hypot(o.x-q.x,o.z-q.z)
    if(d>480)next.set(id,{x:q.x,z:q.z,t})
    else next.delete(id)
    let c=live.get(id)
    if(d>390){if(c){c.close();live.delete(id)}continue}
    if(!c){c=company(scene,palette,builders[id],stage,id,g);live.set(id,c)}
    c.o=o
    c.move(o,t,dt,d)
   }
  },
  offer(q,send){
   for(const {o} of live.values()){
    if(!o.ask||!canHelpCompany(q,o))continue
    const x=o.x-q.x,z=o.z-q.z
    if(hypot(x,z)>1.6&&x*sin(q.yaw)-z*cos(q.yaw)<.37*hypot(x,z))continue
    return {text:o.ask,go:()=>send('company',{id:o.id})}
   }
  }
 }
}
