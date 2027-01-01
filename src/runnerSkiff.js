import {engine,foldEngine} from './iceEngines.js'
import {rigs,byTier} from '../shared/iceFleet.js'
import * as T from 'three'
import {tiers} from '../shared/ladder.js'
import {warmLayout} from './webgpu/warmLayout.js'
const {PI,sin,cos,abs,pow}=Math
const iron=0x24252a,brass=0xe5b45d,hide=0x54322a,red=0xa63925,cord=0xdabc82,tar=0x332821,ivory=0xffe3a4
const cache=new Map()
// Cambered cloth with panels sewn edge to edge. Give both sides normals so
// the sun catches the belly from either tack. Share the coachbuilder's finish.
export function boltOfCloth(nx,ny,at,dye){
 const positions=[],colors=[],index=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,p=at(u,v),col=new T.Color(dye(u,v,p))
  positions.push(...p)
  col.multiplyScalar(.957+.026*sin(i*5+j*13)+.017*cos(i*9-j*11))
  colors.push(col.r,col.g,col.b)
  if(i&&j){const b=j*(nx+1)+i;index.push(b-nx-2,b-nx-1,b,b-nx-2,b,b-1)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index);geo.computeVertexNormals()
 return geo
}
const canvas=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.87})
function cut(root,geo){
 const m=new T.Mesh(geo,canvas)
 m.castShadow=m.receiveShadow=true;root.add(m)
}
function stitch(shop,at,u,v,U,V,r,color,n=10){
 const path=[]
 for(let i=0;i<=n;i++)path.push(at(u+(U-u)*i/n,v+(V-v)*i/n))
 shop.pipe(color,path,r)
}
function blade(b,x,z,len,w,metal){
 const {rod,pipe,box}=b,d=len*.5
 // A raised horn, scarfed onto the straight sole. The dark arris at the
 // bottom of the shoe is the only thing that actually touches the sheet.
 for(const [y,r,c] of [[.035,.026,iron],[.076,.04,metal],[.14,.048,w]]){
  pipe(c,[[x,y+.05,z+d],[x,y,z+d*.78],[x,y,z-d*.57],[x,y+.04,z-d*.82],[x,y+.17,z-d]],r)
 }
 for(const k of [-.48,.54]){
  const p=z+k*d
  rod(iron,[x,.12,p],[x,.3,z],.03)
  box(metal,x,.144,p,.114,.12,.078)
  rod(brass,[x-.066,.15,p],[x+.066,.15,p],.016)
 }
}
function loft(shop,n,fold=false){
 const root=new T.Group(),b=shop(root),{rod,pipe,box,ring,shaped}=b
 const t=tiers[n],ash=t.wood.colour,oak=new T.Color(ash).multiplyScalar(.44),edge=t.metal.colour
 const r=rigs[byTier(n)],wide=n>3,twin=n>=7,height=twin?6.6:wide?5.7:3.77,axle=r.axle,nose=.48-r.half
 const mast=[.14,.36,-.78],peak=[.14,height,-.6]
 root.name=r.name
 for(const s of [-1,1]){
  const x=s*(fold?.49:r.blade)
  blade(b,x,axle,wide?2.87:2.1,oak,edge)
  rod(oak,[x,.3,axle],[s*.32,.41,-.64],.044)
  rod(ash,[x,.31,axle],[s*.29,.38,1.44],.04)
  for(const i of [-1,0,1])ring(cord,x+s*.025*i,.325,axle,.082,.012,1)
  // Bent gunwales, pinned through each rising rib.
  for(const [y,r,c] of [[.28,.045,oak],[.365,.054,ash],[.443,.024,red]]){
   pipe(c,[[0,y+.26,-1.73],[s*.22,y+.08,-1.18],[s*.38,y,-.34],[s*.4,y,1.17],[s*.3,y+.08,1.62]],r)
  }
  for(let j=0;j<10;j++){
   const z=-1.11+.29*j,x=s*(.392-.16*pow(Math.max(0,-z),2)-.08*Math.max(0,z-1.13))
   rod(oak,[.8*x,.235,z],[x,.458,z],.023)
   rod(brass,[x,.38,z],[x+s*.05,.38,z],.011,.015,7)
  }
  pipe(iron,[[s*.38,.35,.39],[s*.39,.59,.45],[s*.38,.35,.62]],.017)
  pipe(tar,[[s*.18,.47,-1.36],[s*.26,.39,-.86],[s*.32,.51,-.34]],.009)
  rod(cord,[x,.375,axle],fold?mast:peak,.008)
  rod(tar,[s*.27,.47,1.49],[0,.27,r.half-.04],.027)
 }
 if(!fold)rod(ash,[-r.width,.32,axle],[r.width,.32,axle],.074)
 ring(iron,0,.27,r.half-.04,.059,.017,2)
 for(let i=-3;i<=3;i++)box(i%2?oak:ash,i*.09,.269,.27,.086,.05,2.52)
 if(wide){
  // A bowed prow and a slatted stern rack, outboard handholds for hiking.
  for(const side of [-1,1]){
   const x=side*(fold?.52:r.blade)
   pipe(ash,[[0,.57,-r.half+.04],[side*.17,.58,-1.78],[side*.38,.42,-.42],[side*.69,.41,.92],[side*.6,.48,1.6],[side*.47,.5,2.46]],.066)
   pipe(oak,[[x,.35,axle],[x*.84,.64,.6],[x*.62,.59,.44],[x*.45,.39,.44]],.037)
   rod(oak,[0,.35,nose],[x,.33,axle],.046)
   rod(ash,[x,.33,axle],[side*.41,.34,r.half-.25],.05)
   rod(cord,[side*.47,.51,2.43],fold?mast:peak,.009)
   for(let j=0;j<3;j++)rod(j===1?brass:hide,[side*.48,.41,1.7+j*.35],[side*.48,.71,1.7+j*.35],.032)
   rod(oak,[side*.48,.69,1.69],[side*.48,.69,2.45],.036)
  }
  for(let j=0;j<10;j++)box(j%2?oak:ash,0,.38,1.53+j*.101,.98,.083,.096)
  for(const side of [-1,1])box(tar,.235*side,.536,2,.083,.19,.85)
  rod(ash,[0,.32,-.85],[0,.37,nose],.093)
  rod(tar,[0,.59,-r.half+.04],fold?mast:peak,.011)
 }
 for(const [dx,,z] of [[0,.6,.19],...r.berths]){
  const o=new T.Group(),{shaped,pipe,rod,finish}=shop(o)
  o.position.x=dx;root.add(o)
  shaped(oak,0,.419,z,.753,.108,.43,.038)
  shaped(hide,0,.504,z,.692,.118,.422,.055)
  shaped(0x853d28,0,.615,z+.19,.658,.274,.085,.04)
  for(const s of [-1,1]){
   pipe(cord,[[s*.295,.55,z-.18],[s*.315,.55,z],[s*.298,.55,z+.15]],.007)
   rod(brass,[s*.248,.67,z+.142],[s*.248,.67,z+.13],.013)
  }
  rod(iron,[-.32,.32,z-.57],[.32,.32,z-.57],.034)
  finish()
 }
 if(twin&&!fold){
  for(const side of [-1,1]){
   const x=side*r.blade
   for(const z of [-.53,2.12])pipe(oak,[[x,.39,axle],[x*.72,.58,(axle+z)*.5],[side*.6,.44,z]],.075)
   for(let j=0;j<5;j++)box(j%2?ash:oak,side*(.75+.132*j),.43,.98,.121,.06,1.13)
   pipe(edge,[[side*.56,.4,1.55],[x*.6,.57,1.55],[x,.38,.95]],.044)
   for(let j=0;j<5;j++)ring(cord,x*.79+.027*j,.32,axle,.079,.009,1)
   rod(ash,[side*.4,.43,1.89],[side*.41,.46,3.35],.072)
   rod(tar,[side*.39,.4,3.32],[0,.27,3.46],.036)
  }
  const jib=new T.Group(),j=shop(jib)
  jib.name='staysail';jib.position.set(-.055,0,-2.93);root.add(jib)
  j.rod(ash,[0,.34,0],[0,4.82,.19],.048,.026)
  const luff=(u,v)=>[.29*sin(PI*u)*(1-v),1.55+3.18*v+.23*u*(1-v),.19*v+u*1.99*(1-.92*v)]
  cut(jib,boltOfCloth(32,37,luff,(u,v)=>v<.08||u<.07||u>.91?0xd8ad64:v<.19?ivory:t.cloth.colour))
  for(const u of [0,.33,.66,1])stitch(j,luff,u,0,u,1,.008,cord)
  j.rod(oak,luff(0,0),luff(1,0),.027)
  j.finish()
  rod(tar,[-.055,4.81,-2.74],peak,.012)
  for(const side of [-1,1])rod(cord,[-.055,4.81,-2.74],[side*r.blade,.35,axle],.009)
  for(const at of r.mounts)swivel(root,shop,at)
 }
 const bag=twin?2.89:wide?2.02:1.493
 shaped(hide,0,.53,bag,wide?.82:.56,.26,wide?.65:.24,.062)
 for(const s of [-1,1]){
  box(tar,s*.168,.53,bag,.042,.28,wide?.67:.26)
  box(brass,s*.168,.541,bag+(wide?.34:.136),.052,.04,.024)
 }
 if(fold){b.finish();return root}
 rod(oak,mast,peak,.055,.029)
 for(const y of [.47,.5,.53,.56,1.73,3.49,3.54])ring(y>1?brass:cord,.14,y,-.78+(y-.36)*.053,.055,.01,2)
 for(let i=0;i<5;i++)ring(cord,-.197,.335+i*.013,-.729,.098+i*.008,.009,2)
 rod(tar,[0,.59,-1.7],fold?mast:peak,.009)
 const pivot=(name,x,y,z)=>{
  const o=new T.Group();o.name=name;o.position.set(x,y,z);root.add(o);return shop(o)
 }
 const steer=pivot('steering',0,0,nose)
 blade(steer,0,0,.94,ash,edge)
 steer.rod(iron,[0,.18,0],[0,.61,0],.039)
 for(const side of [-1,1]){
  pipe(tar,[[side*.161,.58,nose],[side*.203,.439,-1.02],[side*.203,.399,-.53],[side*.16,.38,-.237]],.009)
  ring(brass,side*.203,.439,-1.02,.022,.007)
  ring(brass,side*.203,.399,-.53,.022,.007)
 }
 steer.rod(brass,[-.18,.588,0],[.18,.588,0],.026);steer.finish()
 const bar=pivot('tiller',0,.817,-.237)
 bar.rod(iron,[0,-.49,0],[0,0,0],.029)
 bar.rod(iron,[-.183,-.437,0],[.183,-.437,0],.016)
 bar.rod(oak,[-.29,0,0],[.29,0,0],.033)
 for(const s of [-1,1]){
  bar.rod(hide,[s*.092,0,0],[s*.27,0,0],.04)
  for(let j=0;j<6;j++)bar.ring(j===5?brass:cord,s*(.098+.033*j),0,0,.039,.005,1)
 }
 bar.finish()
 // A stayed mast and a short balanced lug. The foot clears both heads.
 const sail=new T.Group(),a=shop(sail)
 sail.name='lug';sail.position.set(.14,0,-.71);root.add(sail)
 const sailAt=(u,v)=>[
  -.32*sin(PI*u)*(.33+.67*sin(PI*v))+.014*sin(31*u+v*3)*sin(PI*v),
  1.65+.11*u+v*(height-1.76-(wide?.88:.56)*u)-.055*sin(PI*u),
  -.465+.18*v+u*(wide?3.06-1.64*v:2.31-.56*v)]
 cut(sail,boltOfCloth(48,40,sailAt,(u,v)=>v<.1||v>.92||u<.035||u>.97?(wide?0x204653:red):v<.15||v>.88?ivory:u>.64&&u<.82&&v>.23&&v<.46?t.cloth.colour:new T.Color(ivory).lerp(new T.Color(t.cloth.colour),.26+.1*sin(PI*u*6))))
 for(let i=0;i<=6;i++)stitch(a,sailAt,i/6,0,i/6,1,i===0||i===6?.012:.004,i===0||i===6?cord:0xb99358)
 for(const v of [0,1]){
  const p=sailAt(0,v),q=sailAt(1,v)
  a.rod(oak,p,q,.028,.023)
  for(let j=0;j<=8;j++)a.ring(cord,...sailAt(j/8,v),.034,.006)
 }
 for(const [u,v,U,V] of [[.64,.23,.82,.23],[.64,.46,.82,.46],[.64,.23,.64,.46],[.82,.23,.82,.46]]){
  for(let i=0;i<7;i++){
   const q=i/7,r=(i+.57)/7
   a.rod(tar,sailAt(u+(U-u)*q,v+(V-v)*q),sailAt(u+(U-u)*r,v+(V-v)*r),.006)
  }
 }
 // Tie points along the reef band and two sheaves on the boom vang.
 for(let i=1;i<=n+3;i++){
  const u=i/(n+4),[x,y,z]=sailAt(u,.16)
  a.rod(cord,[x-.024,y,z],[x+.024,y,z],.017)
  for(const side of [-1,1])a.rod(cord,[x+side*.024,y,z],[x+side*.036,y-.117,z+.038],.006)
 }
 const [x,y,z]=sailAt(.48,0)
 sail.userData.block=[x,y-.073,z]
 a.rod(oak,[x,y,z],[x,y-.073,z],.038)
 a.ring(brass,x,y-.073,z,.036,.009,1)
 ring(brass,.14,.61,-.756,.042,.012,1)
 const sheet=pivot('sheet',.14,.61,-.756)
 for(const dx of [-.014,.014])sheet.rod(cord,[dx,0,0],[dx,1,0],.007)
 sheet.finish()
 a.finish()
 const flag=new T.Group();flag.name='burgee';flag.position.set(...peak);root.add(flag)
 cut(flag,boltOfCloth(12,4,(u,v)=>[.061*sin(u*9),-.16*(1-v)*(1-u)-.056*u,-.81*u],u=>u<.16?ivory:red))
 b.finish()
 return root
}
export function skiff(shop,n){
 if(rigs[byTier(n)]?.engine)return engine(shop,n,swivel)
 if(!cache.has(n))cache.set(n,loft(shop,n))
 const root=cache.get(n).clone(),sail=root.getObjectByName('lug'),flag=root.getObjectByName('burgee')
 const helm=root.getObjectByName('tiller'),runner=root.getObjectByName('steering')
 const jib=root.getObjectByName('staysail'),gun=root.getObjectByName('swivel')
 const sheet=root.getObjectByName('sheet'),up=new T.Vector3(0,1,0),line=new T.Vector3()
 let side=1
 return {root,trim(v,t,wind,steer,dt){
  const a=wind.yaw-v.yaw
  if(abs(sin(a))>.12)side=Math.sign(sin(a))
  const load=v.throttle||0,angle=side*(.28+load*(n>3?.42+.5*Math.max(0,cos(a)):.97*Math.max(0,cos(a))))+sin(t*8)*.044*(1-load)
  sail.rotation.y+=(angle-sail.rotation.y)*(1-Math.exp(-dt*3.6))
  if(jib)jib.rotation.y=sail.rotation.y*.63
  if(gun)gun.rotation.y=-(v.aim||0)
  const clew=sail.userData.block
  line.fromArray(clew).applyQuaternion(sail.quaternion).add(sail.position).sub(sheet.position)
  sheet.scale.y=line.length()
  sheet.quaternion.setFromUnitVectors(up,line.normalize())
  flag.rotation.y=-a+.13*sin(t*8)+.054*sin(t*21)
  runner.rotation.y=helm.rotation.y=-steer
 }}
}
export function warmSkiff(scene,shop){
 const sk=skiff(shop,1)
 const warmed=new Set()
 for(const model of [sk,skiff(shop,10),skiff(shop,13)])model.root.traverse(o=>{
  if(!o.isMesh||warmed.has(o.material))return
  warmed.add(o.material)
  const sample=new T.Mesh(o.geometry.clone(),o.material)
  sample.castShadow=sample.receiveShadow=true
  warmLayout(scene,sample)
 })
}

export function swivel(root,shop,at,powder=false){
 const o=new T.Group(),{rod,box,pipe,ring,finish}=shop(o)
 root.add(o);o.position.set(...at);o.name='swivel'
 rod(iron,[0,-.58,0],[0,0,0],.082,.046)
 for(const y of [-.45,-.18,-.09])ring(brass,0,y,0,.076,.012,2)
 if(powder){
  rod(iron,[0,0,.32],[0,0,-.83],.122,.081)
  for(const z of [.25,.13,-.51,-.8])ring(brass,0,0,z,z>0?.13:.088,.016)
  rod(0x09090b,[0,0,-.827],[0,0,-.835],.065)
 }else{
  box(hide,0,0,-.1,.155,.126,1.28)
  box(brass,0,.065,-.26,.056,.023,1)
  for(const s of [-1,1]){
   pipe(iron,[[0,0,-.56],[s*.48,.03,-.62],[s*.88,.025,-.36],[s*.92,.018,-.29]],.037)
   rod(cord,[s*.92,.018,-.29],[0,.078,.22],.009)
   rod(hide,[s*.06,0,.28],[s*.19,-.17,.41],.028)
  }
  rod(cord,[0,.09,.22],[0,.09,-.89],.019)
  rod(iron,[0,.09,-.85],[0,.09,-1.04],.059,.004)
  ring(brass,0,.16,.04,.048,.008)
 }
 finish();return o
}

export function stowedSkiff(shop,tier,powder){
 if(!rigs[byTier(tier)].engine)return loft(shop,tier,true)
 return foldEngine(shop,tier,swivel,powder)
}
