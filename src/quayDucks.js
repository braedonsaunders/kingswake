import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {Mason} from './portsMason.js'
import {band,norm} from './timbers.js'
import {markers} from './animalPose.js'
import {flies,floats} from '../shared/flush.js'

// Shared vertex colours. One body and a pair of folded or beating wings,
// with the same marked feathers on the upper and lower surfaces.
const cache=new Map(),coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
const {sin,cos,PI}=Math
function skin(key,draw){
 if(!cache.has(key)){
  const parts=[]
  function oval(colour,x,y,z,w,h,l,pitch=0,yaw=0){
   const g=new T.SphereGeometry(1,12,8).scale(w,h,l).rotateX(pitch).rotateY(yaw).translate(x,y,z)
   const c=new T.Color(colour),colors=[]
   for(let i=0;i<g.attributes.position.count;i++)colors.push(...c.toArray())
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));parts.push(g)
  }
  draw(oval)
  cache.set(key,mergeGeometries(parts))
  for(const p of parts)p.dispose()
 }
 return new T.Mesh(cache.get(key),coat)
}
const ink=0x18191b,cream=0xf1e7d4
// A swimming bird rides low. Run cross sections from bill to tail,
// then turn them upright for the throat, crown and back of the neck.
function afloat(kind,hen,near){
 const key='afloat'+kind+hen+near
 if(cache.has(key))return cache.get(key)
 const swan=kind==='swan',canada=kind==='canadaGoose',long=swan||canada
 const n=near?16:8,loon=kind==='loon',saw=kind==='merganser',b=new Mason(),black=0x191e24,slate=0x30343c
 const snow=0xf0f1ec,ivory=0xe5e4de
 const cap=loon?0x142229:hen?0x926339:0x104737,bib=loon?black:saw?cream:hen?0x90603d:0x693620
 const back=canada?0x594d3e:swan?ivory:loon?black:saw?slate:hen?0x775338:0x796958,side=canada?0x927b62:swan?snow:loon?slate:saw?cream:hen?0xa87948:0xb5afa2
 // Each ring gives distance along the axis, centre, width and depth.
 function rings(rows,tone,up=false,x=0){
  for(let j=1;j<rows.length;j++)band(b,'plain',n,(i,e)=>{
   const r=j-1+e,[d,h,w,l]=rows[r],a=i*2*PI/n,s=sin(a),c=cos(a)
   const [d0,h0,w0,l0]=rows[Math.max(0,r-1)],[d1,h1,w1,l1]=rows[Math.min(rows.length-1,r+1)]
   const q=(s*s*(w0-w1)+c*c*(l0-l1)+c*(h0-h1))/(d1-d0)
   const p=up?[x+s*w,d,h+c*l]:[x+s*w,h+c*l,d]
   return [p,norm(up?[s,q,c]:[s,c,q]),0,0,typeof tone==='number'?tone:tone(r,c,s),.89+.11*cos(i*PI/4)]
  })
 }
 const body=[[-.263,.058,.001,.001],[-.257,.059,.035,.042],[-.242,.062,.061,.073],[-.218,.065,.079,.092],[-.177,.061,.098,.103],[-.112,.05,.112,.11],[-.01,.043,.121,.108],[.082,.043,.109,.094],[.16,.05,.085,.072],[.234,.069,.042,.032],[.285,.08,.002,.002]]
 rings(body,(i,c)=>canada?i<4||c<-.21?cream:i>8?ink:c>.48?0x554e43:0x98816b:swan?i>7?ivory:snow:i<5?(loon&&c<.7?cream:bib):c<-.25?cream:c>.55?back:i>8?black:side)
 const rise=loon?.044:.016
 // A trumpeter carries the neck in a tall, open S on the water.
 let bodyEnds,headEnds
 if(long){
  bodyEnds=b.batches.plain.count
  const neck=[[.073,-.143,.077,.085],[.118,-.164,.066,.071],[.167,-.193,.048,.046],[.21,-.206,.036,.035],[.255,-.199,.03,.033],[.302,-.185,.028,.031],[.338,-.182,.027,.031],[.377,-.191,.028,.033],[.41,-.204,.035,.045],[.434,-.216,.043,.061],[.456,-.219,.035,.052],[.474,-.216,.021,.036],[.48,-.214,.0001,.001]]
  rings(neck,(i,c,s)=>canada?i===0?0x978670:i>7&&i<11&&Math.abs(s)>.51&&c<.6?cream:ink:c<-.6&&i>=8&&i<11?ink:snow,true)
  rings([[-.385,.394,.001,.0001],[-.375,.393,.021,.009],[-.337,.4,.025,.013],[-.296,.408,.021,.021],[-.27,.42,.026,.025],[-.242,.43,.032,.024]],(i,c)=>c<-.2&&c>-.69&&i<3?0x88342c:ink)
  for(const f of [-1,1]){
   for(const [r,c] of [[.008,ink],[.003,0x784628],[.0015,snow]]){
    const z=-.255
    rings([[z-r,.433,.0001,.0001],[z,.433,r,r],[z+r,.433,.0001,.0001]],c,false,f*(.035-.77*r))
   }
  }
  headEnds=b.batches.plain.count
 }else{
 rings([[.092,-.162,.078,.076],[.134,-.166,.062,.06],[.15,-.163,.051,.05],[.154+rise*.34,-.163,.043,.045],[.162+rise*.42,-.164,.041,.045],[.17+rise*.57,-.166,.041,.048],[.19+rise,-.173,.052,.064],[.218+rise,-.181,.058,.071],[.242+rise,-.181,.052,.06],[.26+rise,-.183,.034,.042],[.268+rise,-.183,.001,.001]],
  (i,c)=>i<3?bib:i<5&&(!hen||loon)&&(!loon||c>-.58)?cream:!loon&&hen&&i===7?0x52321e:cap,true)
 const bill=loon?[[-.355,.219,.0001,.0001],[-.316,.217,.007,.006],[-.281,.214,.013,.011],[-.251,.213,.022,.015],[-.225,.212,.032,.021]]:
  [[-.335,.197,.001,.001],[-.327,.197,saw?.005:.026,.006],[-.301,.197,saw?.009:.029,.009],[-.265,.2,.019,.012],[-.24,.207,.024,.017],[-.222,.211,.029,.023]]
 rings(bill.map(([z,y,w,h])=>[z,y+rise,w,h]),(i,c)=>loon?c>.3?slate:black:saw?0xb74321:i===0?ink:c<0?0xb5721f:hen?0xb06934:0xeaa934)
 }
 if(near)for(const f of [-1,1]){
  const eye=(x,y,z,r,tone)=>rings([[z-r,y,.0001,.0001],[z-.7*r,y,.71*r,.71*r],[z,y,r,r],[z+.7*r,y,.71*r,.71*r],[z+r,y,.0001,.0001]].map(([d,h,w,l])=>[d,h+rise,w,l]),tone,false,f*x)
  if(!long)eye(.052,.227,-.205,.009,loon?0x9c291c:0x151312)
  if(loon)eye(.058,.227,-.205,.005,ink)
  if(!long)eye(.061,.23,-.208,.0022,cream)
  // The scapulars overlap the flight feathers. A loon wears paired
  // rows of white checks on the black mantle.
  for(let row=0;row<7;row++)for(let j=0;j<11;j++){
   const a=.14+row*.229,z=-.101+.025*j+.012*(row%2),salt=sin(row+2*j)
   const colour=loon?.87+.12*salt:.91+.09*salt
   band(b,'plain',3,(k,e)=>{
    const d=z+k*.012+.002*salt
    let i=5
    while(d>body[i+1][0])i++
    const [z0,h,w,l]=body[i],[z1,H,W,L]=body[i+1],t=(d-z0)/(z1-z0)
    const u=a+(e-.5)*[.21,.2,.15,.025][k]+salt*.023
    const x=(w+t*(W-w)+.002)*sin(u),y=h+t*(H-h)+(l+t*(L-l)+.002)*cos(u)
    const tint=loon?k===1&&row<5&&j<10?row<3?0xd3d6cf:0x989ea2:black:row<3?back:side
    return [[f*x,y,d],norm([f*sin(u),cos(u),d*2.8]),0,0,tint,colour*(k===3?.77:1)]
   })
  }
 }
 const geo=b.batches.plain.geometry()
 if(long){
  const pos=geo.attributes.position,air=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3)
  for(let i=0;i<pos.count;i++){
   if(i<bodyEnds||i>=headEnds){air.setXYZ(i,pos.getX(i),pos.getY(i),pos.getZ(i));continue}
   // Stretch the neck forward but keep the skull and bill level.
   const y=pos.getY(i)-.113,z=pos.getZ(i)+.16,u=Math.min(y,.26)
   const a=Math.min(1,Math.max(0,u/.16))*1.31,b=a*Math.min(1,(.26-u)/.06)
   air.setXYZ(i,pos.getX(i),.113+u*cos(a)-.035*sin(a)+(z+.035)*sin(b)+(y-u),
    -.16-.035*cos(a)-u*sin(a)+(z+.035)*cos(b))
  }
  geo.morphAttributes.position=[air]
  geo.computeBoundingSphere()

 }
 if(loon)geo.scale(1.28,1.19,1.48)
 cache.set(key,geo)
 return geo
}
function flightFeathers(f,hen,near,swan,canada){
 const key='flight'+f+hen+near+swan+canada
 if(!cache.has(key)){
  const b=new Mason(),main=hen?0x805637:0x796f63
  const span=[[.003,.014,-.048,.086],[.066,.023,-.061,.115],[.126,.023,-.057,.131],[.186,.01,-.068,.126],[.238,.004,-.092,.116],[.286,0,-.083,.107],[.351,-.006,-.037,.092],[.406,-.024,.048,.061]]
  for(const up of [1,-1])for(let j=0;j<5;j++)band(b,'plain',span.length-1,(i,e)=>{
   const [x,y,a,c]=span[i],k=j+e,u=[0,.18,.49,.58,.87,1][k]
   const colour=canada?i>4?0x302c28:k===4?0x4d4136:up<0?0xb6a792:0x776653:swan?k===5?0xcac9c3:up<0?0xd6d5cf:0xefede7:i>4?0x494340:up<0?cream:k===4||k===3?0x2c446d:k===5||k===2?cream:main
   return [[f*x,y+up*sin(u*PI)*.014-.017*u,a+(c-a)*u],norm([f*.19*up,up,u-.34]),0,0,colour,1]
  })
  if(near)for(let i=0;i<9;i++)for(const up of [1,-1])band(b,'plain',2,(k,e)=>{
   const u=i/8,t=k*.5,x=.25+.12*u+t*.06
   const z=.065-.069*u+t*.06+(e-.5)*[.034,.024,.004][k]
   return [[f*x,-.009-t*(.01+.013*u),z],norm([f*.22*up,up,.15]),0,0,swan?i%2?0xf7f7f3:0xdbdbd6:i%2?0x383638:0x514941]
  })
  cache.set(key,b.batches.plain.geometry())
 }
 return cache.get(key)
}
function game(o,k){
 const grouse=k==='grouse',downy=k==='woodpecker'
 const dark=grouse?0x604335:ink,belly=grouse?0xbd9668:cream
 o(belly,0,.19,0,.113,.129,.207,-.24)
 o(dark,0,.28,-.134,.094,.104,.103)
 o(ink,0,.266,-.234,.039,.023,downy?.127:.056)
 for(const f of [-1,1]){
  o(belly,.071*f,.277,-.145,.028,.044,.082)
  o(ink,.09*f,.306,-.163,.014,.014,.014)
  o(0x6f5231,.054*f,.051,.027,.012,.063,.012,.2)
  o(0x62412a,.054*f,.011,0,.023,.009,.061)
  if(downy)o(ink,.089*f,.288,-.131,.015,.013,.081)
 }
 if(downy)o(0xce2822,0,.357,-.077,.056,.022,.034)
 if(grouse){
  for(let j=0;j<6;j++)o(0x6e4a2c,0,.376,-.096+j*.006,.045,.015,.073,-.48+j*.066)
  for(let i=-4;i<=4;i++){
   o(0x88644b,i*.026,.197,.258,.032,.021,.144,-.23,i*.18)
   o(ink,i*.039,.218,.343,.036,.022,.026,-.24,i*.18)
  }
 }else o(ink,0,.146,.271,.057,.025,.202,.22)
}
function small(o,k){
 const chip=k==='chipmunk',frog=k==='frog',fur=frog?0x648435:chip?0xab7441:0xa3451d
 o(fur,0,.105,.018,.09,.076,.152)
 o(frog?0xbcc367:cream,0,.072,-.027,.085,.044,.125)
 o(fur,0,.15,-.118,.076,.066,.081)
 for(const f of [-1,1]){
  o(fur,.071*f,.074,.075,.046,.062,.082,.34)
  o(fur,.062*f,.063,-.08,.021,.06,.028,-.24)
  o(frog?0x89994b:0x69331d,.091*f,.014,.061,.03,.016,.071)
  o(frog?0xaabb42:0xcd9154,.062*f,.165,-.158,.019,.02,.023)
  o(ink,.072*f,.165,-.161,.011,.012,.013)
  o(cream,.081*f,.17,-.168,.002,.002,.002)
  if(!frog)o(fur,.048*f,.211,-.089,.022,.037,.019,.34)
  if(chip)for(let j=0;j<3;j++)o(j===1?cream:0x301d16,f*(.038+.013*j),.17-.009*j,.022,.009,.009,.137)
 }
 if(!frog)o(0x482324,0,.14,-.193,.026,.021,.025)
}
const sizes={canadaGoose:1.77,swan:2.44,grouse:.96,woodpecker:.42,chickadee:.44,squirrel:.96,chipmunk:.74,frog:.34,merganser:1.17}
export function little(kind,scale,k=0,detail=true){
 const swan=kind==='swan',canada=kind==='canadaGoose',long=swan||canada
 const group=new T.Group(),hen=k%2!==0,wet=canada||floats(kind),wings=[]
 const mesh=wet?new T.Mesh(afloat(kind,hen,false),coat):skin(kind,o=>flies(kind)?game(o,kind):small(o,kind))
 let tail,close=false
 if(kind!=='loon'){
  if(canada||flies(kind))for(const f of [-1,1]){
   const wing=wet?new T.Mesh(flightFeathers(f,hen,false,swan,canada),coat):skin('wing'+kind+f,o=>{
    const main=kind==='grouse'?0x76503a:0x34353a
    o(main,.133*f,0,.015,.168,.036,.127)
    for(let i=0;i<8;i++){
     const u=i*.018
     o(i%2?main:0x423e37,(.286+u*.38)*f,0,u-.033,.031,.014,.148-u*.41,0,f*(1.03-u*3))
    }
    o(cream,.195*f,.028,.05,.098,.012,.056)
    o(main,.193*f,.035,.04,.097,.01,.041)
   })
   wing.position.set((wet?.087:.065)*f,wet?.11:.226,-.073)
   group.add(wing);wings.push(wing)
  }
  if(kind==='squirrel'||kind==='chipmunk'){
   tail=skin(kind+'tail',o=>{
    for(let i=0;i<9;i++){
     const a=i*.33,r=(kind==='chipmunk'?.028:.056)*(.6+.4*sin(a))
     o(i%2?0x98461f:0xa34c26,0,.137*(1-cos(a)),.13*sin(a),r,r,r*1.33)
    }
   })
   tail.position.set(0,.103,.142);group.add(tail)
  }
 }
 group.add(mesh);group.scale.setScalar(scale*(sizes[kind]||1))
 group.name=kind
 const bones=long?markers(group,.241,.434,.135,.064):kind==='loon'?markers(group,.27,.32,.17,.085):wet?markers(group,.169,.217,.135,.064):flies(kind)?markers(group,.134,.28,.083,.19):markers(group,.118,.15,.065,.098)
 return {group,mesh,bones,dispose(){},update(t,dt,speed,want,d){
  if(wet&&detail&&close!==(d<17)){
   close=d<17
   mesh.geometry=afloat(kind,hen,close)
   for(let i=0;i<wings.length;i++)wings[i].geometry=flightFeathers(i?1:-1,hen,close,swan,canada)
  }
  const flap=want.beat||0
  const flight=want.air?1:flap
  if(long){
   mesh.morphTargetInfluences[0]=flight
   bones.head.position.z=-.241-.275*flight
  }
  const phase=t*(swan?14:canada?19:32)+k*1.82
  for(let i=0;i<wings.length;i++){
   wings[i].visible=!!flap||d<95
   if(!wings[i].visible)continue
   const f=i?1:-1
   if(wet){
    const beat=sin(phase)
    wings[i].rotation.set(0,-f*(1.49*(1-flap)+.23*flap*Math.max(0,cos(phase))),f*(flap*1.08*beat-.08),'YXZ')
    wings[i].scale.set(.72+.28*flap,1,.31+.69*flap)
    if(swan){
     wings[i].position.x=f*(.057+.03*flap)
     wings[i].position.y=.087+.023*flap
     wings[i].rotation.z-=f*.18*(1-flap)
    }
    continue
   }
   wings[i].rotation.set(0,-f*1.39*(1-flap),f*(flap*1.03*sin(t*47)-.19),'YXZ')
   wings[i].scale.setScalar(.57+.43*flap)
  }
  if(tail)tail.rotation.x=.24+.28*sin(t*7)
  mesh.rotation.x=wet?.04*sin(t*2)-.79*(want.dive||0)+.32*(want.rise||0):.05*sin(t*3)
  mesh.position.y=wet?.012*sin(t*2.1+k):Math.min(speed,2)*.014*Math.abs(sin(t*14))
  bones.head.position.y=(long?.434-.228*flight:kind==='loon'?.32:wet?.217:flies(kind)?.28:.15)+mesh.position.y
  if(want.fall){group.rotation.z=want.fall*1.57;group.position.y=want.fall*(wet?.07:.04)}
 }}
}
