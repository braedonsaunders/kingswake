import * as T from 'three'
import {Mason} from './portsMason.js'
import {band,norm} from './timbers.js'
import {markers} from './animalPose.js'
import {flies} from '../shared/flush.js'

// Shared vertex colours. One body and a pair of folded or beating wings,
// with the same marked feathers on the upper and lower surfaces.
const cache=new Map(),coat=new T.MeshStandardMaterial({vertexColors:true,roughness:.9})
const {sin,cos,PI}=Math
const ink=0x18191b,cream=0xf1e7d4
// A swimming bird rides low. Run cross sections from bill to tail,
// then turn them upright for the throat, crown and back of the neck.
function afloat(kind,hen,near){
 const key='afloat'+kind+hen+near
 if(cache.has(key))return cache.get(key)
 const swan=kind==='swan',canada=kind==='canadaGoose',long=swan||canada
 const n=near?24:8,loon=kind==='loon',saw=kind==='merganser',b=new Mason(),black=0x191e24,slate=0x30343c
 const snow=0xf0f1ec,ivory=0xe5e4de
 const cap=loon?0x142229:hen?0x926339:0x104737,bib=loon?black:saw?cream:hen?0x90603d:0x693620
 const back=canada?0x594d3e:swan?ivory:loon?black:saw?slate:hen?0x775338:0x796958,side=canada?0x927b62:swan?snow:loon?slate:saw?cream:hen?0xa87948:0xb5afa2
 // Each ring gives distance along the axis, centre, width and depth.
 function rings(rows,tone,up=false,x=0){
  // Smooth the neck, crown and bill at arm's length, retaining the
  // authored rings for the field marks and the cheaper distant mesh.
  const steps=near&&rows.length>5?3:1
  if(steps>1){
   const path=rows
   rows=Array.from({length:(path.length-1)*steps+1},(_,j)=>{
    const i=Math.floor(j/steps),t=j/steps-i
    if(!t)return path[i]
    return path[i].map((v,k)=>{
     const a=path[Math.max(0,i-1)][k],w=path[i+1][k],b=path[Math.min(path.length-1,i+2)][k]
     if(!k)return v+t*(w-v)
     const u=v+(w-v)*t*t*(3-2*t)+.5*t*(1-t)*((1-t)*(w-a)-t*(b-v))
     return k>1?Math.max(.0001,u):u
    })
   })
  }
  for(let j=1;j<rows.length;j++)band(b,'plain',n,(i,e)=>{
   const r=j-1+e,[d,h,w,l]=rows[r],a=i*2*PI/n,s=sin(a),c=cos(a)
   const [d0,h0,w0,l0]=rows[Math.max(0,r-1)],[d1,h1,w1,l1]=rows[Math.min(rows.length-1,r+1)]
   const q=(s*s*(w0-w1)+c*c*(l0-l1)+c*(h0-h1))/(d1-d0)
   const p=up?[x+s*w,d,h+c*l]:[x+s*w,h+c*l,d]
   return [p,norm(up?[s,q,c]:[s,c,q]),0,0,typeof tone==='number'?tone:tone(Math.round(r/steps),c,s),near?.985+.015*cos(i*PI/3):.94+.06*cos(i*PI/4)]
  })
 }
 const body=[[-.263,.058,.001,.001],[-.257,.059,.035,.042],[-.242,.062,.061,.073],[-.218,.065,.079,.092],[-.177,.061,.098,.103],[-.112,.05,.112,.11],[-.01,.043,.121,.108],[.082,.043,.109,.094],[.16,.05,.085,.072],[.234,.069,.042,.032],[.285,.08,.002,.002]]
 rings(body,(i,c)=>canada?i<4||c<-.21?cream:i>8?ink:c>.48?0x554e43:0x98816b:swan?i>7?ivory:snow:i<5?(loon&&c<.7?cream:bib):c<-.25?cream:c>.55?back:i>8?black:side)
 const rise=loon?.044:.016
 // A trumpeter carries the neck in a tall, open S on the water.
 let bodyEnds,neckEnds,headEnds,neck
 if(long){
  bodyEnds=b.batches.plain.count
  neck=[[.066,-.143,.075,.079],[.118,-.164,.064,.067],[.167,-.193,.048,.046],[.21,-.206,.036,.035],[.255,-.199,.03,.033],[.302,-.185,.028,.031],[.338,-.182,.027,.031],[.377,-.191,.028,.033],[.41,-.204,.035,.045],[.434,-.216,.043,.059],[.456,-.219,.037,.052],[.474,-.216,.022,.034],[.48,-.214,.0001,.001]]
  rings(neck,(i,c,s)=>canada?i===0?0x978670:i>7&&i<10&&Math.abs(s)>.46&&c<.57&&c>-.69?cream:ink:c<-.6&&i>=8&&i<10?ink:snow,true)
  neckEnds=b.batches.plain.count
  rings([[-.385,.394,.001,.0001],[-.381,.394,.013,.006],[-.372,.394,.02,.009],[-.337,.4,.024,.013],[-.296,.408,.021,.018],[-.27,.42,.026,.025],[-.242,.43,.032,.024]],(i,c)=>c<-.2&&c>-.69&&i<3?0x88342c:ink)
  for(const f of [-1,1]){
   for(const [r,c,dx,dy] of [[.0072,0x6c5337,0,0],[.0059,0x121212,.002,0],[.0016,snow,.007,.0022]]){
    const z=-.241,y=.444+dy
    rings([[z-r,y,.0001,.0001],[z-.707*r,y,.707*r,.707*r],[z,y,r,r],[z+.707*r,y,.707*r,.707*r],[z+r,y,.0001,.0001]],c,false,f*(.037+dx))
   }
  }
  headEnds=b.batches.plain.count
 }else{
 rings([[.092,-.162,.078,.076],[.134,-.166,.062,.06],[.15,-.163,.051,.05],[.154+rise*.34,-.163,.043,.045],[.162+rise*.42,-.164,.041,.045],[.17+rise*.57,-.166,.041,.048],[.19+rise,-.173,.052,.064],[.218+rise,-.181,.058,.071],[.242+rise,-.181,.052,.06],[.26+rise,-.183,.034,.042],[.268+rise,-.183,.001,.001]],
  (i,c,s)=>{
   if(loon)return i<3?black:i<5&&Math.abs(s)>.51&&c>-.61?cream:cap
   if(hen&&i===7&&c<.32)return 0x4c3423
   if(hen&&i===8)return 0xbf976a
   return i<3?bib:i<5&&!hen?cream:cap
  },true)
 const bill=loon?[[-.355,.219,.0001,.0001],[-.316,.217,.007,.006],[-.281,.214,.013,.011],[-.251,.213,.022,.015],[-.225,.212,.032,.021]]:
  [[-.335,.197,.001,.001],[-.327,.197,saw?.005:.026,.006],[-.301,.197,saw?.009:.029,.009],[-.265,.2,.019,.012],[-.24,.207,.024,.017],[-.222,.211,.029,.023]]
 rings(bill.map(([z,y,w,h])=>[z,y+rise,w,h]),(i,c)=>loon?c>.3?slate:black:saw?0xb74321:i===0?ink:c<0?0xb5721f:hen?0xb06934:0xeaa934)
 }
 if(near)for(const f of [-1,1]){
  const eye=(x,y,z,r,tone)=>rings([[z-r,y,.0001,.0001],[z-.7*r,y,.71*r,.71*r],[z,y,r,r],[z+.7*r,y,.71*r,.71*r],[z+r,y,.0001,.0001]].map(([d,h,w,l])=>[d,h+rise,w,l]),tone,false,f*x)
  if(!long){
   eye(.052,.227,-.205,.009,loon?0x981f10:0x745630)
   eye(.056,.227,-.205,loon?.005:.0069,0x110f0d)
   eye(.062,.23,-.208,.0016,cream)
   if(!loon)eye(saw?.009:.019,.202,-.29,.0027,ink)
  }
  if(loon){
   // Narrow black bars break up the paired white neck patches.
   for(let i=0;i<9;i++)band(b,'plain',2,(j,e)=>{
    const a=.72+.16*i+.068*e+.076*j
    return [[f*(.046-.001*j)*sin(a),.166+.013*j,-.164+(.047+.0007*j)*cos(a)],norm([f*sin(a),.04,cos(a)]),0,0,black]
   })
  }
  // The scapulars overlap the flight feathers. A loon wears paired
  // rows of white checks on the black mantle.
  for(let row=0;row<7;row++)for(let j=0;j<11;j++){
   const a=.14+row*.229,z=-.101+.025*j+.012*(row%2),salt=sin(row+2*j)
   const colour=loon?.92+.08*salt:.96+.04*salt
   band(b,'plain',3,(k,e)=>{
    const d=z+k*.012+.002*salt
    let i=5
    while(d>body[i+1][0])i++
    const [z0,h,w,l]=body[i],[z1,H,W,L]=body[i+1],t=(d-z0)/(z1-z0)
    const u=a+(e-.5)*[.23,.24,.18,.027][k]+salt*.018
    const x=(w+t*(W-w)+.002)*sin(u),y=h+t*(H-h)+(l+t*(L-l)+.002)*cos(u)
    let tint=row<3?back:side
    if(loon)tint=black
    else if(hen&&!long)tint=k===1?0x69462d:k===2?0x835936:0xab7847
    return [[f*x,y,d],norm([f*sin(u),cos(u),d*2.8]),0,0,tint,colour*(k===3?.85:1)]
   })
   if(loon&&j<10)band(b,'plain',3,(k,e)=>{
    const d=z+.01+.004*k
    let i=5
    while(d>body[i+1][0])i++
    const [z0,h,w,l]=body[i],[z1,H,W,L]=body[i+1],t=(d-z0)/(z1-z0)
    const u=a+(e-.5)*[.07,.15,.145,.048][k]*(1-.102*row)
    return [[f*(w+t*(W-w)+.005)*sin(u),h+t*(H-h)+(l+t*(L-l)+.005)*cos(u),d],
     norm([f*sin(u),cos(u),d*2.8]),0,0,row<4?0xe4e1cb:0xb2b5ad,colour]
   })
  }
 }
 const geo=b.batches.plain.geometry()
 if(long){
  const pos=geo.attributes.position,air=new T.Float32BufferAttribute(new Float32Array(pos.count*3),3)
  for(let i=0;i<pos.count;i++){
   if(i<bodyEnds||i>=headEnds){air.setXYZ(i,pos.getX(i),pos.getY(i),pos.getZ(i));continue}
   // Unroll the S along the line of flight. Turn the throat sections
   // across that line, then translate the skull and bill together.
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
   if(i>=neckEnds||y>=.41){air.setXYZ(i,x,y-.218,z-.244);continue}
   let j=1
   while(neck[j][0]<y)j++
   const [a,h]=neck[j-1],[b,H]=neck[j]
   const offset=z-h-(H-h)*(y-a)/(b-a),t=(y-.066)/.344
   const angle=1.33*Math.min(1,t*3.3,(1-t)*5)
   air.setXYZ(i,x,.066+.126*t+offset*sin(angle),-.143-.305*t+offset*cos(angle))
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
  if(near){
   // A cambered leading edge with rows of overlapping coverts above
   // and below the wrist. All of the vanes share one wing buffer.
   for(const up of [1,-1]){
    for(let j=0;j<3;j++)band(b,'plain',span.length-2,(i,e)=>{
     const [x,y,a,c]=span[i],u=(j+e)*.21
     const tint=swan?0xeeeae1:canada?0x75695d:main
     return [[f*x,y+up*sin(u*PI)*.013-.019*u,a+(c-a)*u],norm([f*.1,up,u-.41]),0,0,tint,.94-.14*u]
    })
    for(let layer=0;layer<2;layer++)for(let j=0;j<23;j++){
     const t=j/22,v=Math.max(0,(t-.62)/.38),u=t*5.76,i=Math.floor(u),part=u-i
     const [x,y,a,c]=span[i].map((n,k)=>n+(span[i+1][k]-n)*part)
     const feather=swan?0xebe8df:canada?0x4a413a:t>.64?0x484340:up<0?cream:0x36436a
     band(b,'plain',5,(l,e)=>{
      const k=l*.2,reach=layer?.61:1,width=(e-.5)*[.024,.025,.026,.025,.021,.004][l]
      const tip=(.022+.089*v)*k*reach
      const X=x+tip+width*(1-.67*v)
      const Z=a+(c-a)*(.12+.88*k*reach)+(.026-.067*v*v)*k*reach-width*v
      const Y=y+up*(.011*sin(PI*(.12+.88*k*reach))+.004*layer)-.021*k*reach+.002*cos(j*3)
      const colour=layer?(swan?0xf6f4ed:canada?0x756653:main):!swan&&!canada&&t<.61&&(l===4||l===2)?cream:feather
      return [[f*X,Y,Z],norm([f*(.34*e-.09),up,k-.52]),0,0,colour,(e?.98:.74)*(.93+.07*sin(1.72*j))]
     })
    }
   }
  }else for(const up of [1,-1])for(let j=0;j<5;j++)band(b,'plain',span.length-1,(i,e)=>{
   const [x,y,a,c]=span[i],k=j+e,u=[0,.18,.49,.58,.87,1][k]
   const colour=canada?i>4?0x302c28:k===4?0x4d4136:up<0?0xb6a792:0x776653:swan?k===5?0xcac9c3:up<0?0xd6d5cf:0xefede7:i>4?0x494340:up<0?cream:k===4||k===3?0x2c446d:k===5||k===2?cream:main
   return [[f*x,y+up*sin(u*PI)*.014-.017*u,a+(c-a)*u],norm([f*.19*up,up,u-.34]),0,0,colour,1]
  })
  cache.set(key,b.batches.plain.geometry())
 }
 return cache.get(key)
}
// Only stream a feather atlas inside the close ring. The shared hull and
// two feather fans remain usable while the packed geometry is in flight.
function plumage(kind,hen){
 if(kind==='mallard')return hen?'henDuck':'drake'
 if(kind==='merganser')return hen?'redheadDuck':'sawbill'
 if(kind==='swan')return 'trumpeter'
 if(kind==='canadaGoose')return 'honker'
 if(kind==='loon')return 'diver'
}
// Follow the neck's centreline from the shoulder up to the skull.
// The bill and eye travel rigidly, while the throat turns through the bend.
export function stretchNeck(geo,swan){
 if(geo.morphAttributes.position)return
 const pos=geo.attributes.position,normal=geo.attributes.normal
 const air=pos.clone(),tilt=normal.clone(),height=swan?.446:.377
 const curve=x=>{const v=Math.min(1,Math.max(0,x));return v*v*(3-2*v)}
 const rise=swan?1:.82
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i),z=pos.getZ(i)
  if(y<.095||z>-.063)continue
  const h=.06+(y-.06)/rise
  const bend=curve((y-.095)/.073)*curve((-z-.063)/.054)
  // Take oblique sections through the crook. A horizontal cut crosses
  // both the throat and the chin, pinching them together when unfolded.
  const s=y-z,low=height-.076+.144,high=height+.192
  const u=Math.max(0,Math.min(1,(s-low)/(high-low))),release=u*u*(3-2*u)
  // Hermite centreline. It enters vertically and exits along the bill.
  const axis=.144+.023*curve((.35-h)/.13)
  const centre=s<low?s-axis:height-.076*(1-release)+(high-low)*u*(1-u)**2
  const dy=(y-centre)*(1+1.42*u*(1-u))
  const neck=.126+.035*curve((h-.145)/.285)
  const Y=neck+dy+release*(.161-neck)
  const path=.161+.307+(y-(height-.048))*(swan?1.11:1.43)
  const Z=-path+release*(z-.307+path)
  air.setY(i,y+(Y-y)*bend);air.setZ(i,z+(Z-z)*bend)
  const turn=1.52*bend*(1-release)
  tilt.setY(i,normal.getY(i)*cos(turn)+normal.getZ(i)*sin(turn))
  tilt.setZ(i,normal.getZ(i)*cos(turn)-normal.getY(i)*sin(turn))
 }
 geo.morphAttributes.position=[air];geo.morphAttributes.normal=[tilt]
 geo.computeBoundingSphere()
}
const sizes={canadaGoose:1.25,swan:1.76,merganser:1.12}
export function little(kind,scale,k=0,detail=true,load){
 const swan=kind==='swan',canada=kind==='canadaGoose',long=swan||canada
 const group=new T.Group(),hen=k%2!==0,wings=[]
 const mesh=new T.Mesh(afloat(kind,hen,false),coat)
 const plumes=plumage(kind,hen)
 let close=false,skin,packed=false
 if(kind!=='loon'&&(canada||flies(kind)))for(const f of [-1,1]){
  const wing=new T.Mesh(flightFeathers(f,hen,false,swan,canada),coat)
  wing.position.set(.087*f,.11,-.073)
  group.add(wing);wings.push(wing)
 }
 group.add(mesh);group.scale.setScalar(scale*(sizes[kind]||1))
 group.name=kind
 const bones=long?markers(group,.241,.434,.135,.064):kind==='loon'?markers(group,.27,.32,.17,.085):markers(group,.169,.217,.135,.064)
 return {group,mesh,bones,dispose(){},update(t,dt,speed,want,d){
  if(detail&&plumes&&d<30&&!skin)skin=load(plumes)
  if(detail&&close!==(d<17)){
   close=d<17
   if(!packed)mesh.geometry=afloat(kind,hen,close)
   for(let i=0;i<wings.length;i++)wings[i].geometry=flightFeathers(i?1:-1,hen,close,swan,canada)
  }
  if(packed!==!!(close&&skin?.ready)){
   packed=!packed
   mesh.geometry=packed?skin.levels[0]:afloat(kind,hen,close)
   mesh.material=packed?skin.material:coat
   if(packed&&long)stretchNeck(mesh.geometry,swan)
   mesh.scale.setScalar(packed&&kind==='loon'?1.41:1)
  }
  const flap=want.beat||0
  const flight=want.air?1:flap
  if(long){
   mesh.morphTargetInfluences[0]=flight
   bones.head.position.z=packed?-.213-.307*flight:-.241-.244*flight
  }
  const phase=t*(swan?14:canada?19:32)+k*1.82
  for(let i=0;i<wings.length;i++){
   wings[i].visible=packed?flight>.02:!!flap||d<95
   if(!wings[i].visible)continue
   const f=i?1:-1,beat=sin(phase),wing=wings[i]
   if(packed){
    wing.position.set(f*.057,.096,-.046)
    wing.rotation.set(0,-f*(1.49*(1-flight)+.19*flight*Math.max(0,cos(phase))),f*(flap*1.08*beat-.08),'YXZ')
    const span=canada?1.2:swan?1.21:kind==='merganser'?.77:.91
    wing.scale.set(span*flight,1,flight)
    continue
   }
   wing.position.set(.087*f,.11,-.073)
   wing.rotation.set(0,-f*(1.49*(1-flap)+.23*flap*Math.max(0,cos(phase))),f*(flap*1.08*beat-.08),'YXZ')
   wing.scale.set(.72+.28*flap,1,.31+.69*flap)
   if(swan){
    wing.position.x=f*(.056+.031*flap)
    wing.position.y=.111-.001*flap
    wing.rotation.z+=f*.064*(1-flap)
   }
  }
  mesh.rotation.x=.04*sin(t*2)-.79*(want.dive||0)+.32*(want.rise||0)
  mesh.position.y=.012*sin(t*2.1+k)
  const crown=long?(packed?swan?.446:.377:.434):kind==='loon'?packed?.253:.32:kind==='merganser'?.177:.204
  bones.head.position.y=crown-(long?(crown-(packed?.161:.216))*flight:0)+mesh.position.y
  if(want.fall){group.rotation.z=want.fall*1.57;group.position.y=want.fall*.07}
 }}
}
