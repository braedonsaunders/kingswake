import {patrols} from './prizeWorks.js'
import {galeCloth,runnerSpar,grownMast} from './galeSpire.js'
import {roostCloth,prepareRoost} from './pinionRoost.js'
import {bankCloth,bankCourse} from './ironLedger.js'
import {quarters,sternRise} from './shipStern.js'
import {prizeRig} from './prizeRig.js'
import {markedSide,carriesBoat,jollyId,loweringSeconds} from '../shared/shipTrades.js'
import {lines} from './shipLines.js'
import {deckTent} from './deckTent.js'
import {envelope,relicRadius} from './balloon.js'
import {crewKey,watches} from '../shared/shipLife.js'
import {tiers} from '../shared/ladder.js'
import {weatherAt} from '../shared/skies.js'
import {bowStrike,wetBoards,greenWater,scuppers} from './webgpu/lakeWake.js'
import {ride} from './webgpu/lakeMotion.js'
import {rubbed,scars,sail} from './webgpu/placesShips.js'
import {plainly,vouched} from './webgpu/lightPlain.js'
import * as T from 'three'
import {snowOn} from './seasonView.js'
import {carry} from './optics.js'
import {Mason,pigments,sides,tau,iron,brass} from './portsMason.js'
import {skin} from './surfaces.js'
import {glazing} from './glazing.js'
import {armament,train,deckStores,watchStores,readyShot,railShelf} from './shipArms.js'
import {single,has} from './props.js'
import {hang,turns,lay} from './cordage.js'
import {burning,blaze} from './flames.js'
import {company,staffAngle,staffGrip} from './shipCompany.js'
export {berth} from './shipCompany.js'
import {away} from './figures.js'
import {peoples} from '../shared/peoples.js'
import {colours as flagsOfLake,flying} from '../shared/colours.js'
import {prizeCargo} from './prizeCargo.js'
import {customsCloth} from './customsGear.js'
import {courtCloth,courtPennant,witnessDrop,witnessFly} from './courtYard.js'
import {sedgeCloth} from './sedgeYard.js'
import {salvageCloth,boardLights} from './salvageYard.js'
import {rime,winterCloth,splitHem} from './lampYard.js'
import {crowCloth,crowSpar} from './blackWake.js'
import {heraldry,visualTrim,sailPlan} from './navyLoft.js'
import {deckFittings,shipCabin,companionway} from './shipCabin.js'
import {cabinOf} from '../shared/cabins.js'
import {mix,add,cross,norm,hash,band,moulding,lathe,slab,ringed,rail,wale,bead,scale} from './timbers.js'
export * from './timbers.js'
import {deckLoads,sweepSeats,sweepBay,machinery,quarterStores,form,stowage,lowerDeck,bowsprit,spars,shrouds,windlass,partners} from '../shared/hullDeck.js'
import {fittings,sinkingTime,pi,clamp,damp,liveries,gunAt,sailing,apparentWind,windAt,wrap} from '../shared/navy.js'
import {profile,carving,silverTears,rails,lanternCap,stitch,watchColours} from './shipCarving.js'
import {steamworks,openHold} from './workboats.js'

// The ships of the lake. Everything is measured from one set of lines: strakes
// lap over each other from keel to gunwale, bulwarks stand on them pierced for
// the guns, and decks, castles, spars and rigging follow the same curves. The
// iron and lanterns come out of the prop library, the crew are people.
const {sin,cos,abs,min,max,hypot,round,ceil,floor,sqrt}=Math
const {smoothstep,lerp}=T.MathUtils
const freezeLocal=o=>{o.traverse(m=>{m.updateMatrix();m.matrixAutoUpdate=false});return o}
export const oiled=0xa07853,dark=0x664632,pitch=0x2b221d,honey=0xcfae82,cream=0xe8d9b8,tarred=0x514841,red=0x7a3324
export const grain=[0x9c7450,0x8f6847,0xa87f5a,0x896243,0x966e4c]
// Materials are made once. Each ship only has its own timber, which carries
// the marks of her battles, and her own canvas.
let stores
export function yard(){
 if(stores)return stores
 const {palette}=pigments()
 const wood=(name,tone,bump,rough,grain)=>{
  const m=new T.MeshStandardMaterial({vertexColors:true,name:'Ship · '+name})
  m.kw=rubbed(name,tone,grain)
  return skin(m,'planks',{unit:[1.8,1.8],tone,own:.09,bump,rough})
 }
 palette.hull=wetBoards(wood('hull',[.98,.94,.91],.77,.59,.64))
 palette.oak=wood('oak',[.88,.8,.69],.55,.54,.56)
 palette.deck=wood('deck',[.71,.65,.55],.73,.74,.67)
 snowOn(palette.deck,false,'deck')
 palette.gilt=new T.MeshStandardMaterial({vertexColors:true,name:'Ship · gilt',color:0xffffff,metalness:.68,roughness:.32})
 return stores=palette
}
function scarred(material,hurt,holed,shots){
 const m=material.clone()
 m.defines={...material.defines}
 const damage=scars(hurt,holed,shots)
 m.kw={...material.kw,...damage}
 // A ball tears through the paint to bare wood.
 m.kw.colour=q=>damage.colour({...q,colour:material.kw.colour(q)})
 if(vouched(material.kw))plainly(m.kw,{hurt,shots:holed?shots:null},m.kw.colour)
 return m
}

const X=[1,0,0],Y1=[0,1,0]

// Also used by the Wakewrights while Sunday is still on the stocks.
export function plankGrain(j,i,side){
 return {row:floor(hash(j,i+side*9)*13),slide:hash(i,j),tone:.79+.39*hash(i*3+j,side)}
}
function* planking(b,s,k){
 const {H,B,half,width,sheer,wall,skinAt,outer,castle,guns,floorY,tall}=k
 const {glass,lights,counter}=cabinOf(s.hull),[,dye,trim]=liveries[s.fit.paint],{plain}=k,gilt=plain?'oak':'gilt'
 // Leave enough of the rubbed wood under lampblack to catch light.
 const coat=new T.Color(s.hunt==='needle'?0x20443f:s.hunt==='bellows'?0x562e28:s.hunt==='queen'?0x201f24:s.raidFit&&Number.isInteger(s.colour)?s.colour:dye)
 const paint=coat.lerp(new T.Color(0x8c6851),coat.r+coat.g+coat.b<.1?.125:.042).getHex()
 // Tar under the wales on the forge ships. The racers and
 // men of war pay for black lead all the way to the boot stripe.
 const black=k.h.steam||s.hull==='schooner'||k.h.kind==='war'||k.h.enemy
 const boards=s.hunt==='queen'?[0x352d2d,0x403231,0x3b3031]:k.twins?[0x41312b,0x493831,0x362b26]:s.fit.paint==='elf'?[0xc5ab83,0xcbb790,0xddc69e]:s.fit.paint==='orc'?[0x673c2d,0x814933,0x713726]:black||s.fit.paint==='dwarf'?[0x584037,0x644839,0x4a3830]:grain
 const bottom=j=>boards[j%boards.length]
 const ports=Array.from({length:guns},(_,i)=>gunAt(k.h,i)/half),battery=s.hull==='dreadnought'
 const count=k.steam?20:24,frames=Array.from({length:count+1},(_,i)=>{const f=i/count;return -1+2*(.62*f*f+.38*f)})
 // The two enclosed batteries share jambs. Set a frame at each edge of
 // a port and run the iron straps up the solid timber between each pair.
 const stations=battery?frames.filter(t=>abs(t)>ports.at(-1)+1/half)
  .concat(ports.flatMap(t=>[t-.76/half,t+.76/half])).sort((a,b)=>a-b):frames
 const gaps=battery&&stations.map((t,i)=>ports.some(p=>abs((t+stations[i+1])/2-p)<.01))
 const rows=clamp(round((2*H+B*.42)/(.21-.009*((k.wood||0)%4))),15,30)
 // Fair four strake edges into the sills and heads. The lashings, laps
 // and wales must leave the same opening as the planks themselves.
 const levels=battery&&new Map([[20,H-3.89],[23,H-2.67],[24,H-2.25],[27,H-1.03]])
 const plank=(side,t,j,pad)=>{
  if(!battery||!levels.has(j)||abs(t)>ports.at(-1)+1/half)return skinAt(side,t,j/rows,pad)
  const y=levels.get(j),bottom=skinAt(side,t,0)[1]
  const p=skinAt(side,t,(y-bottom)/(sheer(t)-bottom),pad)
  p[2]=t*half
  return p
 }
 const normal=(side,t,u)=>{
  const e=.004,a=min(.996,max(-.996,t)),p=skinAt(side,a,u),q=skinAt(side,a+e,u),v=min(.998,max(.02,u)),r=skinAt(side,a,v+.01),o=skinAt(side,a,v-.01)
  let n=norm(cross(add(q,p,-1),add(r,o,-1)))
  return n[0]*side<0?n.map(v=>-v):n
 }
 for(const side of sides){
  for(let j=0;j<rows;j++){
   yield
   const u=j/rows,v=(j+1)/rows,y=k.skinAt(1,0,u+.5/rows)[1]
   const low=y<.12,mark=low?pitch:j>=rows-2?paint:bottom(j+(side>0?1:0))
   const cut=battery&&j>=20&&j<27&&j!==23
   const lap=(start,count)=>band(b,'hull',count,(i,e)=>{
    const t=stations[start+i]
    return [plank(side,t,j,e?.034:0),[side*.2,-.98,0],half*t/1.8,.02,pitch,.5]
   })
   let from=0
   for(let i=1;i<stations.length;i++){
    if(cut&&gaps[i-1]){from=i;continue}
    // A strake is several planks long. Each is a plank of its own in the scan.
    const joint=(i*3+j*7)%19<3&&i<stations.length-2
    if(!joint&&i<stations.length-1&&!(cut&&gaps[i]))continue
    const start=from,{row,slide,tone}=plankGrain(j,i,side)
    band(b,'hull',i-from,(q,e)=>{
     const t=stations[start+q],N=normal(side,t,e?v:u)
     return [plank(side,t,j+e,e?0:.034),e?N:norm(add(N,[0,-.18,0])),half*t/1.8+slide,(row+.05+.9*e)/13,mark,tone*(e?.73:1.1)]
    })
    if(cut)lap(from,i-from)
    from=i
   }
   // The lap: each strake stands proud of the one below.
   if(y>-.5&&!cut)lap(0,stations.length-1)
  }
  yield
  // Wales and the gunwale strake.
  const sweep=(u,pad=.02)=>stations.map(t=>skinAt(side,t,u,pad)),out=[side,0,0]
  const belt=battery?stations.map(t=>mix(plank(side,t,23,.04),plank(side,t,24,.04),.5)):sweep(.74)
  moulding(b,'oak',black?0x3f2e25:dark,belt,out,scale(wale,1+.12*H),{ends:false})
  if(H>1.8)moulding(b,'oak',black?0x3f2e25:dark,sweep(.63),out,scale(wale,1+.1*H),{ends:false})
  moulding(b,'oak',dark,stations.map(t=>outer(side,t,0,.02)),out,scale(wale,1),{ends:false})
  moulding(b,gilt,trim,stations.map(t=>outer(side,t,.1,.012)),out,scale(bead,.72),{ends:false})
  // A short iron lip throws the water clear of the wale.
  for(const t of scuppers){
   const lip=(e,h,d)=>outer(side,t+e*.13/half,h,d)
   b.beam('plain',iron,lip(-1,.026,.078),lip(1,.026,.078),.041,.129)
   b.beam('plain',0x1e1918,lip(-1,.071,.05),lip(1,.071,.05),.087,.026)
   for(const e of sides)b.beam('plain',iron,lip(e,.024,.078),lip(e,.117,.078),.126,.029)
  }
  if(glass?.strake){
   const boot=stations.slice(1).map(t=>{
    const a=skinAt(side,t,0)[1],u=(.13-a)/(sheer(t)-a)
    return skinAt(side,t,Math.max(0,u),.045)
   })
   moulding(b,'oak',s.hunt==='queen'?0xb9714b:glass.cloth,boot,out,[[-.02,-.063],[.01,-.062],[.01,.06],[-.02,.06]],{ends:false})
   if(s.hunt==='queen')moulding(b,'brass',0xb07a55,sweep(.744,.102),out,scale(bead,.94),{ends:false})
   moulding(b,'oak',paint,sweep(battery?.946:.82,.035),out,scale(wale,1.32),{ends:false})
  }
  const skin=k.breaker||k.airship||k.twins?.134:0
  if(s.fit.frame==='reedbark'){
   // Overlapping bundles wired through the soft outside strake.
   for(let i=0;i<5;i++){
    const u=(battery?.82:.74)+i*.033
    moulding(b,'oak',i%2?0xada251:0x817d36,sweep(u,skin+.053),out,scale(wale,.72),{ends:false})
   }
   for(const t of frames)if(abs(t)<.98)b.tube('hemp',cream,[0,1,2,3].map(i=>skinAt(side,t,(battery?.78:.7)+i*.069,skin+.103)),.026,6)
  }
  if(s.fit.frame==='krakenplate'){
   // Lengths of arm armour, lapped aft like slates, with a pale sucker on each.
   for(const t of frames)if(abs(t)<.93)for(const [i,u] of [.56,.74].entries()){
    const level=battery?u*.9:u,at=t+i*.04
    const a=skinAt(side,at,level,skin+.05),to=skinAt(side,at+1.05/half,level+.07,skin+.09)
    b.beam('plain',i?0x3b2630:0x2a1c26,a,to,.075,.34)
    b.beam('plain',0x9a7f74,[to[0]+side*.04,to[1],to[2]-.09],[to[0]+side*.04,to[1],to[2]+.03],.03,.08)
   }
  }
  if(s.fit.frame==='iron'||k.step>=4){
   const straps=frames.filter((t,i)=>i>0&&i%2===0&&i<frames.length-1&&(!battery||abs(t)>ports.at(-1)+1/half))
   if(battery)for(let i=1;i<guns;i++)straps.push((ports[i-1]+ports[i])*.5)
   for(const t of straps){
    const c=[.5,.6,.7,.8,.9,1].map(u=>skinAt(side,t,u,skin+.05))
    moulding(b,'oak',0x54463d,c,[side,0,0],[[-.02,-.07],[.014,-.07],[.014,.07],[-.02,.07]],{up:[0,0,1]})
    for(const u of [.68,.95])b.box('plain',0x55504c,...skinAt(side,t,u,skin+.066),.03,.035,.035)
   }
   for(const u of [.6,battery?.922:.86])moulding(b,'plain',iron,sweep(u,skin+.04),out,[[-.02,-.08],[.014,-.08],[.014,.08],[-.02,.08]],{ends:false})
  }
 }
 // The bulwarks: courses of planks, broken by the gun ports.
 const wide=(k.lower?.51:.26)/half
 const low=k.lower?.27:.43,high=k.lower?1.07:.89
 const cuts=[...new Set([...Array.from({length:35},(_,i)=>-1+2*i/34),...lights.flatMap(({a,b})=>[a/half,b/half]),...ports.flatMap(t=>[t-wide,t+wide])])].sort((a,b)=>a-b)
  .filter((t,i,a)=>ports.some(p=>abs(abs(t-p)-wide)<1e-9)||!ports.some(p=>abs(t-p)<wide+.015))
 for(const side of sides){
  const tops=cuts.map(wall),most=max(...tops),course=.19
  for(let j=0;j*course<most;j++)for(const face of [1,-1]){
   if(face>0)yield
   const row=(j*5+(side>0?3:0)+(face>0?0:6))%13
   for(let i=1;i<cuts.length;i++){
    const t0=cuts[i-1],t1=cuts[i],hole=ports.some(p=>abs((t0+t1)/2-p)<wide*.5)
    const light=lights.find(o=>half*(t0+t1)*.5>o.a&&half*(t0+t1)*.5<o.b)
    const slope=(width(t1)-width(t0))/max(.0001,half*(t1-t0))
    for(const [bottom,top] of light?[[0,light.y-sheer(t1)],[light.head-sheer(t0),9]]:hole?[[0,low],[high,9]]:[[0,9]]){
     // Clip each end independently. On a rising quarter, cutting
     // both ends to the higher sill exposes a triangle of lining.
     const y0=max(light&&bottom?light.head-sheer(t1):bottom,j*course)
     const y1=min(light&&top<9?light.y-sheer(t0):top,(j+1)*course)
     if(y1-y0<.004||y0>max(tops[i],tops[i-1])-.004)continue
     band(b,'hull',1,(q,e)=>{
      const t=q?t1:t0,h=e?y1:y0
      const height=!light?h:bottom?max(h,light.head-sheer(t)):min(h,light.y-sheer(t))
      const y=min(height,tops[i-1+q]),p=outer(side,t,y,face>0?0:-.1)
      const f=(y/course-j)
      const stripe=k.h.steam&&j>=2&&j<(s.hull==='tug'?3:5)&&t<.58
      const colour=face>0?stripe?0x4b4036:paint:j*course>=.2?0xb5835a:0x8a5c3a
      return [p,norm([side*face,(.12-.18*f)*face,-slope*face]),half*t/1.8+hash(j,side)*3,(row+.05+.9*f)/13,colour,.78+.39*hash(j,floor(half*(t0+t1)/7.1+j*.55))-.18*f-(face<0&&y<.1?.3:0)]
     })
    }
   }
  }
  const out=[side,0,0],line=(y,pad)=>cuts.map((t,i)=>outer(side,t,y(tops[i],t),pad))
  moulding(b,'oak',oiled,line(y=>y,-.05),out,scale(rail,1),{ends:true})
  moulding(b,gilt,trim,line(y=>y-.12,.004),out,scale(bead,.8),{ends:false})
  // A row of panels under the rail of the quarterdeck.
  for(let i=0;i<cuts.length;i++)if(cuts[i]>.64&&i%2===0){
   const t=cuts[i]
   if(lights.some(o=>half*t>o.a-.1&&half*t<o.b+.1))continue
   const p=outer(side,t,.2,.012),q=outer(side,t,tops[i]-.17,.012)
   moulding(b,gilt,trim,[p,q],out,[[-.02,-.035],[.02,-.03],[.02,.03],[-.02,.035]],{up:[0,0,1]})
  }
  // Timber heads inside, one between every pair of ports.
  for(let t=-.86;t<.98;t+=.88/half){
   if(ports.some(p=>abs(p-t)<wide+.1/half))continue
   const y=wall(t)-.04,a=outer(side,t,t>.6?floorY-sheer(t):-.02,-.15),c=outer(side,t,y,-.15)
   b.beam('oak',dark,a,c,.1,.12)
  }
  for(const p of ports){
   const at=(t,y,pad)=>outer(side,t,y,pad),z=wide*half
   // Over a low rail the gun simply looks out.
   if(wall(p)<high+.05){for(const e of sides)b.beam('oak',dark,at(p+e*(wide+.035/half),0,-.05),at(p+e*(wide+.035/half),wall(p)+.05,-.05),.15,.09);continue}
   for(const y of [low-.03,high+.03]){
    const c=at(p,y,-.05);b.box('oak',dark,c[0],c[1]-.035,c[2],.15,.07,z*2+.16)
   }
   for(const e of sides){
    const a=at(p+e*(wide+.035/half),low,-.05),c=at(p+e*(wide+.035/half),high,-.05)
    b.beam('oak',dark,a,c,.15,.07)
   }
   // The lid, triced up on its rope, red inside.
   const hinge=at(p,high+.07,.03),lift=.24,reach=k.lower?.81:.47,o=side
   const q=[[hinge[0],hinge[1],hinge[2]+z+.02],[hinge[0]+o*reach,hinge[1]+lift,hinge[2]+z+.02],[hinge[0]+o*reach,hinge[1]+lift,hinge[2]-z-.02],[hinge[0],hinge[1],hinge[2]-z-.02]]
   slab(b,'hull',paint,side>0?q:[q[3],q[2],q[1],q[0]],.05,red)
   for(const e of sides){
    const a=add(hinge,[0,.012,e*z*.6]),c=add(a,[o*reach*.8,lift*.8+.004,0]);b.beam('plain',iron,a,c,.067,.028)
    b.tube('brass',0xb18751,[add(a,[0,0,-.068]),add(a,[0,0,.068])],.036,7)
    b.cord([add(a,[o*reach*.86,lift*.86,0]),at(p+e*wide*.6,wall(p)-.035,.024)],.014,cream,5)
   }
  }
 }
 yield
 // The transom: planked across, tumbling home to the taffrail.
 const W=width(1),lift=y=>.012*max(0,y-H),back=y=>half+.015+lift(y)
 // The counter drops below the rail on the shallow workboats. Stop
 // the sternpost and transom planks at the foot of the glass.
 const keel=skinAt(1,1,0)[1],limit=(counter-keel)/(sheer(1)-keel)
 const under=[...Array(rows).keys()].filter(j=>k.skinAt(1,1,j/rows)[1]<counter)
 for(const j of under){
  const u=j/rows,v=min((j+1)/rows,limit)
  band(b,'hull',6,(q,e)=>{
   const p=skinAt(1,1,e?v:u),t=q/3-1
   p[0]*=t;p[2]+=.019+.098*(1-t*t)
   return [p,norm([t*.124,-.27,1]),p[0]/1.8+hash(j),(j*5%13+.05+.9*e)/13,p[1]<.15?pitch:bottom(j),e?.73:1]
  })
 }
 // Fashion pieces close the corners, and the sternpost carries the rudder.
 for(const side of sides){
  const arc=Array.from({length:21},(_,i)=>add(skinAt(side,1,.05+i*.0475),[-side*.018,0,.018]))
  const rail=[[-.106,-.092],[.047,-.092],[.106,-.038],[.106,.065],[.048,.112],[-.106,.112]]
  moulding(b,'oak',dark,arc,[side,0,0],rail,{up:[0,0,1]})
  moulding(b,'oak',oiled,arc.map(p=>add(p,[side*.109,0,.017])),[side,0,0],scale(bead,.64),{up:[0,0,1]})
 }
 const post=[[0,-H*.97,half-.05],[0,0,half-.054],[0,counter,half-.028]]
 moulding(b,'oak',dark,post,X,[[-.11,-.28],[.11,-.28],[.11,.07],[.076,.11],[-.076,.11],[-.11,.07]],{up:[0,0,1]})
 // Knees join the rounded counter to the sternpost behind the rudder.
 for(const e of sides){
  const q=[[e*.084,-H*.95,half+.03],[e*.084,-H*.95,half*.9],[e*.084,counter,half-.03],[e*.084,counter,half+.05]]
  b.face('oak',dark,...(e>0?q:q.reverse()),.8)
 }
 const crown=x=>floorY+sternRise(k.people,x/W),edge=y=>W-.03*(y-sheer(1))
 const base=floorY-.13,spans=W<1.2?8:12
 const full=ceil((max(crown(0),crown(W*.5),crown(W))-base)/.19)
 for(let j=0;j<full;j++)band(b,'hull',spans,(i,e)=>{
  const y=base+(j+e)*.19,x=(2*i/spans-1)*edge(y),Y=min(y,crown(x))
  return [[x,Y,back(Y)],norm([0,-.2,1]),x/1.8+hash(j,5),(j*7%13+.05+.9*(Y-sheer(1)-j*.19)/.19)/13,Y>floorY-.05||j<1?paint:0x9c6a44,.85+.2*hash(j,2)]
 })
 for(let j=0;j<full;j++)band(b,'hull',spans,(i,e)=>{
  const y=max(floorY,base+(j+e)*.19),x=(2*i/spans-1)*edge(y),Y=max(floorY-.02,min(y,crown(x)))
  return [[x,Y,back(Y)-.09],[0,.2,-1],x/1.8,(j*7%13+.1+.8*e)/13,0xb5835a,.8]
 })
 const across=(y,n=13,z=0)=>Array.from({length:n},(_,i)=>{const x=(i*2/(n-1)-1)*(W+.03),Y=typeof y==='function'?y(x):y;return [x,Y,back(Y)+z]})
 moulding(b,'oak',oiled,across(crown,17,-.045),[0,0,1],scale(rail,1.05,1.2))
 moulding(b,gilt,trim,across(x=>crown(x)-.13,17,.01),[0,0,1],scale(bead,1.1),{ends:false})
 moulding(b,gilt,trim,across(floorY+.02,3,.01),[0,0,1],scale(bead,1.2),{ends:false})
 moulding(b,'oak',dark,across(counter-.02,3,.02),[0,0,1],scale(wale,1.5))
 moulding(b,gilt,trim,across(counter+.13,3,.02),[0,0,1],scale(bead,.9),{ends:false})
 if(glass?.table&&k.people==='human'){
  for(const e of sides){
   for(const h of [floorY+.18,counter-.12]){
    const wave=Array.from({length:41},(_,i)=>{
     const x=i/40*W*.81+W*.13,y=h+.073*sin(i*pi/5)
     return [e*x,y,back(y)+.077]
    })
    b.tube('gilt',trim,wave,.028,7)
   }
   for(let i=1;i<6;i++){
    const x=e*W*(.27+.117*i),y=floorY+.64-.28*(x/W)**2
    b.tube('gilt',trim,[[x,y-.069,back(y)+.105],[x,y+.069,back(y)+.105]],t=>.052*(1-abs(2*t-1)*.84),8)
   }
  }
 }
 if(plain)return {ports,back,crown,W}
 yield
 // The crest carved in the middle of the taffrail, between scrolls.
 const cy=floorY+(k.people==='orc'?.1:tall?.67:.55),R=k.people==='orc'?.11:tall?.34:.26,z=back(cy)+.05
 const disc=b.at(0,cy,z)
 moulding(disc,gilt,trim,Array.from({length:25},(_,i)=>{const a=i*tau/24;return [R*cos(a),R*sin(a),0]}),[0,0,1],scale(bead,.9),{up:X,ends:false})
 if(s.fit.crest!=='plain')for(let i=0;i<16;i++){
  const a=i*tau/16,l=s.fit.crest==='star'?(i%4===0?.94:i%2===0?.55:.2):i%2?.6:.92,w=s.fit.crest==='star'?.1:.08
  if(l<.3)continue
  const p=[cos(a),sin(a)],q=[-sin(a),cos(a)],r=R*.3
  for(const e of sides)disc.face(gilt,trim,...(e>0?[[p[0]*r+q[0]*w*R,p[1]*r+q[1]*w*R,0],[p[0]*r,p[1]*r,.05],[p[0]*R*l,p[1]*R*l,.01]]:[[p[0]*r,p[1]*r,.05],[p[0]*r-q[0]*w*R,p[1]*r-q[1]*w*R,0],[p[0]*R*l,p[1]*R*l,.01]]),undefined,e>0?1:.72)
 }
 for(const [r,h] of [[.3,.03],[.2,.06]])disc.face(gilt,trim,...[0,1,2,3].map(i=>[cos(i*pi/2+pi/4)*R*r,sin(i*pi/2+pi/4)*R*r,h]))
 if(k.people==='human')for(const e of sides){
  const curl=Array.from({length:22},(_,i)=>{const f=i/21,a=pi*.1+f*tau*1.25,r=R*(.62-.46*f);return [e*(R*1.75+r*cos(a)),cy-.03+r*sin(a),z-.01]})
  const tail=[[e*W*.86,cy-.2,z],[e*W*.68,cy-.13,z],[e*(R*1.75+R*.9),cy-.05,z]]
  b.tube(gilt,trim,[...tail,...curl],f=>.035*(1-.45*f)*(.5+f*2>1?1:.5+f*2),7)
 }
 return {ports,back,crown,W}
}

function* decks(b,s,k,ports){
 const {L,H,half,width,sheer,castle,floorY,quarter,beam,steps,run:flight,stairs}=k
 const cargo=deckLoads(s)
 // Ground-in dirt around the stowage. The boots of the watch wear a
 // lighter track along either side of the centreline.
 function wear(x,z){
  if(!cargo||z>half*quarter)return 1
  let soil=0
  for(const p of cargo){
   const dx=max(0,abs(x-p.x)-p.w),dz=max(0,abs(z-p.z)-p.d)
   soil=max(soil,1/(1+2*dx*dx+dz*dz))
  }
  const walk=abs(x)-min(1.32,beam*.45)-.21*sin(z*.77)
  return .69+.34/(1+3*walk*walk)-.32*soil+.098*hash(x*13,z*4)
 }
 // Straight planks fore and aft, cut off along the waterway.
 const board=(x0,x1,z0,z1,y,edge,n)=>{
  const row=floor(hash(x0*7,z0)*13),slide=hash(x0*3,z1)
  band(b,'deck',n,(i,e)=>{
   const z=z0+(z1-z0)*i/n,w=edge(z/half),x=clamp(e?x1:x0,-w,w)
   return [[x,y(x,z/half),z],[-.03*x/beam,1,0],z/1.8+slide,(row+.06+.88*e)/13,honey,(.8+.3*hash(x0,z0*3))*wear(x,z)]
  })
 }
 const c=cabinOf(s.hull),a=lowerDeck(s.hull),well=k.h.open
 function* lie(edge,y,from,to){
  const plank=.19,n=ceil(beam/plank)
  for(let i=-n;i<n;i++){
   if(i%4===0)yield
   const x0=i*plank,x1=x0+plank,near=min(abs(x0),abs(x1))
   // Butts are shifted from one plank to the next.
   let z=from
   const step=4.2+hash(i)*1.6
   while(z<to-.01){
    const end=to-z<step*1.35?to:min(to,z+(z===from?step*hash(i,7)+.8:step))
    if(edge(z/half)>near||edge(end/half)>near){
     const holes=from===c.z?(c.low?[[c.x,c.w,c.z,c.z+c.run+.18]]:[]):[
      ...a?[[a.x,.54,a.z-a.run,a.z]]:[],
      ...well?[[0,well.w*k.B,(well.at-well.d)*L,(well.at+well.d)*L]]:[]]
     for(const [x,w,u,v] of holes)if(z<v&&end>u&&x0<x+w&&x1>x-w){
      if(z<u)board(x0,x1,z,u,y,edge,max(1,ceil((u-z)/1.1)))
      if(x0<x-w)board(x0,x-w,max(u,z),min(v,end),y,edge,2)
      if(x1>x+w)board(x+w,x1,max(u,z),min(v,end),y,edge,2)
      z=min(end,v)
     }
     if(z<end)board(x0,x1,z,end,y,edge,max(1,ceil((end-z)/1.1)))
    }
    z=end
   }
  }
 }
 const deck=(x,t)=>sheer(t)+.05*(1-(x/max(.4,width(t)))**2)-.01
 yield* lie(t=>max(0,width(t)-.13),deck,-half*.985,half*quarter)
 yield* lie(t=>width(t)-.1-k.inward(castle),(x,t)=>floorY+.03*(1-(x/beam)**2),half*quarter,half+.12)
 yield
 // Beams and shadow under the planks, so that no gap at the bow shows the lake.
 for(let i=0;i<26;i++){const t0=-.99+(quarter+.99)*i/26,t1=-.99+(quarter+.99)*(i+1)/26,a=max(.02,width(t0)-.06),c=max(.02,width(t1)-.06),y0=sheer(t0)-.05,y1=sheer(t1)-.05;if(t1*half>-L*.32&&t0*half<L*.27)continue;b.face('oak',0x3a2a1e,[-a,y0,half*t0],[-c,y1,half*t1],[c,y1,half*t1],[a,y0,half*t0])}
 // Waterways along the sides.
 for(const side of sides){
  const run=Array.from({length:22},(_,i)=>-.95+(quarter+.95)*i/21)
  moulding(b,'oak',dark,run.map(t=>[side*(width(t)-.13),sheer(t)+.02,half*t]),[side,0,0],[[-.12,-.03],[.06,-.03],[.06,.1],[-.03,.1],[-.12,.02]])
 }
 const z=half*quarter,W=width(quarter)-.12,footY=sheer((z-flight)/half)
 // The stairs: treads housed in two strings, with rails.
 for(const {x:cx,w:stair} of stairs){
  for(let i=0;i<steps;i++)b.box('oak',honey,cx,footY+.03+(floorY-footY)*(i+1)/steps-.045,z-flight+(i+.5)*flight/steps,stair*2-.04,.045,flight/steps+.025)
  for(const e of sides){
   const x=cx+e*stair,a=[x,footY+.06,z-flight-.02],c=[x,floorY-.03,z-.02]
   b.beam('oak',dark,a,c,.07,.26)
   const foot=[x,footY,z-flight+.05],top=[x,floorY,z-.02]
   for(const p of [foot,top])lathe(b,'oak',oiled,p[0],p[1],p[2],[[.05,0],[.05,.24],[.032,.27],[.046,.36],[.032,.5],[.044,.72],[.05,.74],[.05,.86],[.066,.88],[.05,.94],[.0,.97]],14)
   b.tube('hemp',cream,hang(add(foot,[0,.84,0]),add(top,[0,.84,0]),.05,8),.02,7)
  }
 }
 // Balustrade along the break, open at the head of every flight.
 const gaps=[-W-.02,...stairs.flatMap(o=>[o.x-o.w,o.x+o.w])]
 if(c.low)gaps.push(c.x-c.w-.09,c.x+c.w+.09)
 gaps.push(W+.02)
 for(let g=0;g<gaps.length;g+=2){
  const from=gaps[g]+.04,to=gaps[g+1]-.04,posts=max(3,round((to-from)/.24))
  if(to-from<.15)continue
  for(let i=0;i<=posts;i++){
   const thick=i===0||i===posts
   lathe(b,'oak',thick?dark:oiled,from+(to-from)*i/posts,floorY+.02,z+.05,thick?[[.055,0],[.055,.8],[.07,.82],[.07,.86],[.04,.9]]:[[.036,0],[.036,.07],[.02,.1],[.034,.2],[.04,.27],[.026,.42],[.018,.55],[.034,.62],[.034,.72]],thick?14:10)
  }
  moulding(b,'oak',oiled,[[from-.06,floorY+.76,z+.05],[to+.06,floorY+.76,z+.05]],[0,0,1],scale(rail,.72,.9))
 }
 // The bottom of the open well sits on top of the lower deck beams.
 // openHold measures its load from .55 below the upper rim.
 const {w,d,hole,x=0,open,flush}=stowage(s.hull),hz=L*hole,hy=deck(0,hz/half)-.005
 const m=b.at(x,hy,hz),lip=flush?.02:.15
 if(k.sealed){
  // A flush inspection hatch beside the companion, dogged to its seat.
  const hatch=b.at(-x,deck(-x,hz/half),hz),w=.46,d=.41
  hatch.round('plain',iron,0,0,0,w+.11,.05,d+.11,24)
  hatch.round('gilt',brass,0,.05,0,w+.06,.035,d+.06,24)
  hatch.round('plain',0x235052,0,.085,0,w-.02,.014,d-.02,24)
  for(let i=0;i<10;i++){
   const a=i*tau/10
   hatch.round('brass',brass,(w-.055)*cos(a),.09,(d-.055)*sin(a),.036,.029,.036,6)
  }
  for(const v of sides)hatch.beam('gilt',brass,[-.22,.112,v*.15],[.22,.112,-v*.15],.043)
 }else if(!open&&!a){
  for(const e of sides){m.box('oak',dark,e*w,0,0,.1,lip,d*2+.1);m.box('oak',dark,0,0,e*d,w*2-.1,lip,.1)}
  m.face('plain',0x090706,[-w,lip*.3,d],[w,lip*.3,d],[w,lip*.3,-d],[-w,lip*.3,-d])
  const nx=round(w*2/.135),nz=round(d*2/.135)
  for(let i=1;i<nx;i++)m.box('oak',oiled,-w+w*2*i/nx,lip*.65,0,.05,.04,d*2-.1)
  for(let i=1;i<nz;i++)m.box('oak',oiled,0,lip*.7,-d+d*2*i/nz,w*2-.1,.04,.05)
 }
 return {deck,quarterZ:z,run:flight,hold:open?{w,d,z:hz,y:hy+.55}:null}
}

export function castRam(b,from,to,radius){
 // A cast ram: three blades on a ribbed snout, bolted over the stem.
 const metal=0x8a6038,snout=t=>radius*(1-.62*t),line=t=>mix(from,to,t)
 b.tube('brass',metal,[0,.2,.4,.6,.8,1].map(line),snout,14)
 for(const t of [.05,.3,.56,.8]){
  b.tube('brass',metal,[line(t),line(t+.035)],snout(t)+.035,16)
  const [x,y,z]=line(t+.017),r=snout(t)+.034
  for(let i=0;i<8;i++){
   const a=(i+.5)*pi/4,p=u=>[x+cos(a)*u,y+sin(a)*u,z]
   b.tube('plain',iron,[p(r-.03),p(r+.023)],.03,6)
  }
 }
 for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const q=(t,r)=>add(line(t),[dx*r,dy*r,0]),lip=radius<.27?.32:.54
  slab(b,'brass',metal,[q(.12,.12),q(.5,lip),q(1.06,lip*.56),q(1.1,.04)],.07)
  b.tube('brass',brass,[q(.5,lip),q(1.06,lip*.56),q(1.1,.04)],.038,8)
 }
}
export function chainClaw(b){
 b.beam('oak',dark,[0,0,-.3],[0,1.5,-.3],.16,.16);b.beam('oak',oiled,[0,1.44,-.5],[0,1.62,.95],.13,.15)
 for(let i=0;i<9;i++)b.at(0,1.5-i*.075,.86,i%2*pi/2).tube('plain',iron,Array.from({length:11},(_,j)=>[.026*cos(j*tau/10),.048*sin(j*tau/10),0]),.0095,5)
 for(let i=0;i<4;i++)b.at(0,.72,.86,i*pi/2+.4).tube('plain',iron,[[0,.12,0],[.02,-.06,0],[.1,-.2,0],[.2,-.18,0],[.24,-.06,0],[.22,.0,0]],q=>.022*(1.15-.8*q),7)
}
function bow(b,fine,s,k){
 const {H,half,width,sheer,wall,L}=k,[,paint,trim]=liveries[s.fit.paint],f=sqrt(L/14)
 // The stem follows the ends of the planking and stands up past the rail.
 // Whatever reaches out ahead of it is measured in metres from there.
 const nose=u=>{const p=k.skinAt(1,-1,u);return [0,p[1],p[2]-.05]},rise=sheer(-1)+wall(-1),ahead=(y,z)=>[0,y,-half-z*f]
 const stem=[[0,-H*.75,-half*.82],[0,-H*.42,-half*.885],nose(0),nose(.35),nose(.7),nose(1),ahead(sheer(-1)+wall(-1)*.55,.13),ahead(rise+.16,.2)]
 moulding(b,'oak',dark,stem,X,[[-.1,-.2],[.1,-.2],[.1,.1],[.05,.17],[-.05,.17],[-.1,.1]],{up:[0,0,-1]})
 if(s.figurehead==='eagle'||s.raidFit==='dread'){
  const scale=s.raidFit==='dread'?3.52:f*.96
  const spar=H+.5+2.22*(.3*half+.59*scale)/(.77*half)
  const y=min(sheer(-1)-.21*scale,spar-1.19*scale-.19)
  b.beam('oak',dark,[0,y-.55*scale,-half+.15],[0,y,-half-.61*scale],.188*scale,.273*scale)
  b.round('brass',brass,0,y-.063*scale,-half-.59*scale,.281*scale,.112*scale,.329*scale,14)
  b.put('eagle',0,y+.048*scale,-half-.59*scale,pi,scale)
  if(s.tideKnot)silverTears(b,.58*scale,y-.065*scale,-half-.59*scale)
 }else carving(b,s,k,rise)
 rails(b,s,k,fine)
 profile(b,s,k)
 if(k.ram||s.fit.frame==='beak'&&s.raidFit!=='ram'||s.hull==='frigate'){
  const long=s.hull==='frigate',fitted=s.fit.frame==='beak'
  const reach=(long?2.8:1.5)+(fitted?k.breaker?1.63:.67:0)
  castRam(b,[0,.24,-half*.9],ahead(.48,reach),long?.58:fitted?.41:.3)
  if(fitted)for(const e of sides){
   const p=ahead(.48,reach)
   b.beam('brass',brass,[e*.46,.34,-half],[e*.12,p[1],p[2]],.083,.13)
  }
 }
 if(k.h.steam){
  for(const e of sides){
   const at=k.skinAt(e,-.84,.88,.045)
   b.tube('plain',iron,[at,add(at,[e*.095,0,-.04])],.11,12)
   if(k.h.plant==='tug'){
    const braid=t=>Array.from({length:29},(_,i)=>{
     const q=-.98+i*.064
     return [e*(width(q)+.082),sheer(q)+.06+t,q*half]
    })
    for(const t of [0,.082])b.tube('hemp',tarred,braid(t),.083,9)
    for(const q of [-.84,-.43,.44,.81]){
     const l=half*q,x=e*(width(q)+.14),y=sheer(q)
     b.tube('hemp',0x977b58,[[x,y-.51,l],[x,y+.1,l],[x-e*.12,y+.48,l]],.152,12)
     for(const j of [-.44,.02])b.round('plain',iron,x,y+j,l,.163,.06,.163,12)
    }
   }
  }
  return
 }
 // Sweep the head rails into the carved breast.
 for(const e of sides){
  const p=k.skinAt(e,-.88,.88,.03)
  b.tube('plain',iron,[p,add(p,[e*.05,0,-.03])],.09,12)
  const path=Array.from({length:11},(_,i)=>{
   const a=i/10,t=-.68-a*.32
   return [e*(width(t)+.1),sheer(t)+wall(t)-.28+.94*a**4,half*t-.52*a**5]
  })
  b.tube('oak',paint,path,t=>.095*f*(1+.52*t),7)
  b.tube('oak',trim,path.map(([x,y,z])=>[x,y+.1*f,z]),.045*f,6)
 }
 if(s.hull==='crown'||k.enemy){
  const {heel,tip,r}=bowsprit(k.h)
  b.tube('oak',oiled,[heel,mix(heel,tip,.5),tip],t=>r*(1-.52*t),12)
  b.cord([nose(.4),mix(heel,tip,.93)],.026,tarred,6)
  for(const e of sides)b.cord([[e*width(-.84),sheer(-.84)+.35,-half*.84],mix(heel,tip,.9)],.02,tarred,5)
 }
}
function* standing(b,fine,s,k,made){
 const {masts,L,H,half,width,sheer,wall,floorY,quarter}=k,[,paint,trim]=liveries[s.fit.paint]
 // Put the foremast at the tail of every batch. When it breaks we can
 // shorten those draws without splitting the healthy rig into more meshes.
 let cuts
 for(let i=masts.length-1;i>=0;i--){
  yield
  if(!i)cuts=[b,fine].map(m=>Object.fromEntries(Object.entries(m.batches).map(([key,g])=>[key,g.used])))
  const {z,height,r,forestay,width:yard}=made[i],position=masts[i][0],t=position*2
  const foot=t>quarter?floorY:H,lean=y=>z+(k.rake||0)*(y-foot)
  const neck=[0,height*.72,lean(height*.72)],top=[0,height,lean(height)]
  if(!yard&&!k.h.steam){
   b.tube('oak',dark,[[0,foot-.12,z],top],r*1.12,10)
   for(const y of [foot,height-.24])b.round('plain',iron,0,y,z,r*1.23,.15,r*1.23,10)
   b.beam('oak',oiled,[0,height-.18,z],[0,height+.12,z+1.23],r*1.4)
   b.cord([[0,height+.12,z+1.18],[0,height-.7,z+1.18],[0,height-.2,z]],.028,tarred,6)
   b.put('block',0,height-.75,z+1.18,0,1.3)
   continue
  }
  const stays=shrouds(s.hull,masts[i],height),gauge=clamp(.006+height*.00067,.014,.025)
  if(k.h.steam){
   b.tube('oak',honey,[[0,foot-.12,z],neck,top],f=>r*(1.08-.58*f),14)
   for(const a of [foot,foot+.25,height-.14])b.round('brass',brass,0,a,z,r*1.21,.085,r*1.21,12)
   for(const line of stays)b.cord(line,.016,tarred,6)
   continue
  }
  b.tube('oak',s.hunt==='queen'||s.hunt==='warden'?0x45332c:oiled,Array.from({length:9},(_,j)=>mix([0,foot-.1,z],neck,j/8)),f=>r*(1.45-.55*f*f),14,
   ([x,y],d)=>.72+.22*min(1,d)+.14*sin(2*y+x*8))
  b.tube('oak',s.hunt==='queen'||s.hunt==='warden'?0x534034:honey,[[0,height*.655,lean(height*.655)-r*1.6],[0,height*.8,lean(height*.8)-r*1.5],[0,height*.985,lean(height*.985)-r*1.4]],f=>r*(.84-.42*f),12)
  if(s.hunt==='needle')grownMast(b,fine,made[i],foot,lean)
  // Partners at the deck, iron hoops and woolding, cap and truck.
  const collar=r*partners(s.hull)
  b.round(s.hull==='swift'?'brass':'oak',s.hull==='swift'?brass:dark,0,foot-.02,z,collar,.13,collar*.9,14)
  for(const y of [.62,.7])b.box('oak',dark,0,height*y,lean(height*y)-r*.8,r*3.1,r*1.5,r*5)
  for(const f of [.22,.42,.6,.8]){
   const y=foot+(height*.68-foot)*f
   b.cord(turns(0,y,lean(y),r*(1.45-.55*f*f*.8),.017,5),.017,cream,6)
   for(const e of [-.03,.2])b.tube('plain',iron,[[0,y+e,lean(y+e)],[0,y+e+.022,lean(y+e+.022)]],r*(1.45-.55*f*f*.8)+.012,14)
  }
  lathe(b,'gilt',trim,0,height*.985,lean(height*.985)-r*1.4,[[r*.5,0],[r*1.25,.03],[r*1.25,.07],[r*.6,.1],[r*.9,.16],[r*.6,.24],[0,.27]],12)
  yield
  // A fighting top high above the yard.
  if((k.kind==='war'&&height>16||k.enemy)&&made[i].cut!=='lateen'){
   const y=height*.915,w=clamp(height*.055,.62,1.15),crown=s.hunt==='queen'?b.at(0,0,lean(y)-z-r*1.4):b
   lathe(crown,'oak',s.hunt==='queen'||s.hunt==='warden'?0x443125:oiled,0,y,z,[[r*1.3,-.35],[w*.78,-.02],[w,0],[w,.07],[w*.98,.08]],20)
   lathe(crown,'deck',honey,0,y,z,[[w,.075],[.05,.08]],20)
   for(let i=0;i<14;i++){const a=i*tau/14;crown.beam('oak',paint,[sin(a)*w*.96,y+.05,z+cos(a)*w*.96],[sin(a)*w*1.08,y+.68,z+cos(a)*w*1.08],w*.44,.03)}
   for(const [h,q] of [[.12,.99],[.68,1.09]])crown.tube(h>.5?'oak':'gilt',h>.5?dark:trim,Array.from({length:21},(_,i)=>[sin(i*tau/20)*w*q,y+h,z+cos(i*tau/20)*w*q]),.032,7)
  }
  yield
  // Shrouds from the channels to the hounds, with ratlines between.
  const n=stays.length/2,span=min(.34*n,L*.1)
  const ports=Array.from({length:k.guns},(_,j)=>gunAt(k.h,j)),jamb=k.lower?.64:.4
  for(const side of sides){
   yield
   const at=i=>stays[i+(side>0?n:0)][0]
   const a=at(0),c=at(n-1),ys=min(a[1],c[1])-.02
   const edge=(z,u)=>[side*(width(z/half)+u),ys,z]
   slab(b,'oak',dark,[edge(c[2]+.22,.2),edge(a[2]-.22,.2),edge(a[2]-.22,-.1),edge(c[2]+.22,-.1)][side>0?'slice':'reverse'](),.07)
   const lines=[]
   for(let i=0;i<n;i++){
    const p=at(i),d=norm(add(neck,p,-1)),scaleEye=clamp(k.B*.136,.9,1.12),e=add(p,d,.49*scaleEye)
    b.put('deadeye',...p,0,scaleEye,null,Math.asin(d[2]),-side*Math.asin(abs(d[0])))
    const port=ports.find(v=>abs(p[2]-v)<jamb)
    const u=port==null?p[2]:port+(p[2]<port?-jamb:jamb),t=u/half
    // Fasten the straps beside the jambs, leaving the lid free to swing.
    const eye=[side*(width(t)+.076),ys-.045,u]
    b.beam('plain',iron,add(p,[0,-.016,0]),eye,.044,.034)
    b.beam('plain',iron,eye,[side*(width(t)-.031),sheer(t)+.18,u],.047,.035)
    const head=stays[i+(side>0?n:0)][1]
    // A short lanyard carries the shroud all the way to its chainplate.
    b.cord([e,head],gauge,i%3?tarred:0x665544,6)
    lines.push([e,head])
   }
   const rungs=floor((height*.7-a[1])/.38)
   for(let i=1;i<rungs;i++){
    const f=i*.38/(height*.72-a[1])
    if(f>.9)break
    const p=lines.map(([e,h])=>mix(e,h,f));p[0][2]-=.02
    fine.cord(p.map((q,j)=>add(q,[side*.012,-.012*(j%2),0])),.0085,cream,4)
   }
   // Pin rail with the falls made fast to it.
   const ry=max(sheer((a[2]+span*.3)/half)+.86,ys-.09)
   const pin=(z,u)=>[side*(width(z/half)-u),ry+.055,z]
   slab(b,'oak',dark,[pin(c[2]+.2,.08),pin(a[2]-.2,.08),pin(a[2]-.2,.2),pin(c[2]+.2,.2)][side>0?'slice':'reverse'](),.055)
   for(let i=0;i<5;i++){
    const pz=a[2]+i*(span+.2)/5,rx=width(pz/half)-.14
    lathe(fine,'oak',oiled,side*rx,ry-.17,pz,[[.008,0],[.014,.03],[.014,.2],[.022,.225],[.017,.27],[.024,.33],[.0,.35]],8)
    const y=ry-.03
    if(ports.some(v=>abs(v-pz)<jamb))continue
    for(let q=0;q<3;q++){
     const w=.055+.018*q,h=.34+.07*q+.05*hash(i,q)
     fine.cord(Array.from({length:13},(_,j)=>{const a=j/12*tau;return [side*(rx-.045-.018*q)+.01*sin(a*3),y-h/2+h/2*cos(a),pz+w*sin(a)]}),.0125,cream,5)
    }
    // Its line goes up to the block it works.
    if(i%2===0)b.cord([[side*rx,ry+.12,pz],[side*r*1.3,height*(.64+.02*i),lean(height*(.64+.02*i))-.1+.05*i]],.0125,cream,4)
   }
   // Backstay.
   const bz=s.hull==='mackinaw'&&z>0?c[2]:min(half*quarter-2.36,c[2]+.34),q=min(.97,bz/half),back=[side*(width(q)-.02),sheer(q)+wall(q)+.02,min(bz,half*.97)]
   b.cord([back,top],gauge*.85,tarred,5)
   if(s.pale)rime(fine,back,top,24)
   b.put('block',...add(back,norm(add(top,back,-1)),.05),0,clamp(k.B*.132,.8,1.21),null,0,side*.14)
  }
  const next=made[i+1]
  if(next?.width){
   b.cord([top,[0,next.height*.72,next.z+(k.rake||0)*(next.height*.72-H)]],gauge*1.07,tarred,6)
   b.cord([[0,height*.74,lean(height*.74)],[0,H+2.5,next.z-next.r*1.6]],.022,tarred,6)
  }
  if(forestay){
   b.cord(forestay,gauge*1.13,tarred,6)
   b.cord([neck,[0,H+wall(-1)*.8,-half*1.03]],gauge*1.27,tarred,7)
   b.put('block',0,H+wall(-1)+.35,-half*1.0+.06,0,1.1,null,.5)
  }
 }
 return [b,fine].map((m,i)=>Object.keys(m.batches).map(key=>cuts[i][key]||0))
}

// --- Canvas -------------------------------------------------------------------
const woven={}
function* weave(){
 const n=512,c=document.createElement('canvas');c.width=c.height=n
 const g=c.getContext('2d'),im=g.createImageData(n,n),h=new Float32Array(n*n)
 for(let y=0;y<n;y++){
  if(!(y%8))yield
  for(let x=0;x<n;x++){
   const seam=abs((x%64)-3),row=abs(y%128-20)
   h[y*n+x]=.05*(sin(x*pi/2)*.5+sin(y*pi/2)*.5)+1.6*Math.exp(-((seam-3)**2)/3)+(x%64<7?.7:0)+.9*Math.exp(-(row*row)/5)*(.6+.4*sin(x*.5))
    +1.1*sin(x*.041+2*sin(y*.0245))*sin(y*.0491+1.3)+.5*sin(x*.19+y*.03)*sin(y*.0982)
  }
 }
 for(let y=0;y<n;y++){
  if(!(y%8))yield
  for(let x=0;x<n;x++){
   const at=(a,b)=>h[((b+n)%n)*n+(a+n)%n],dx=(at(x-1,y)-at(x+1,y))*.33,dy=(at(x,y-1)-at(x,y+1))*.33,l=127/hypot(dx,dy,1),i=(y*n+x)*4
   im.data[i]=128+dx*l;im.data[i+1]=128+dy*l;im.data[i+2]=128+l;im.data[i+3]=255
  }
 }
 g.putImageData(im,0,0)
 const t=woven.map=new T.CanvasTexture(c)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
}
const loom=weave()
function weaveMap(){
 while(!woven.map)loom.next()
 return woven.map
}
// A ship should tell you how she fights while her colours are still
// the only part you can see over the next headland.
function device(g,role,ink,trim){
 const fill=(path,c=ink)=>{g.fillStyle=c;g.fill(new Path2D(path))}
 const disc=(x,y,r,c=ink)=>{
  g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
 }
 const both=draw=>{g.save();draw();g.scale(-1,1);draw();g.restore()}
 if(role==='dread'){
  both(()=>fill('M0 38 L-39 75 -109 111 -70 58 -160 70 -98 29 -183 15 -113 -2 -209 -61 -87 -36 -34 -3 0 -24Z'))
  fill('M-58 -65 L-83 -135 -32 -102 0 -159 32 -102 83 -135 58 -65Z',trim)
  fill('M-25 5 L-25 -39 20 -39 48 -23 21 -21 0 45 -2 85 26 144 0 129 -31 144 -15 73Z',trim)
  disc(9,-31,4,'#21151c')
 }else if(role==='ram'){
  both(()=>fill('M0 100 L-42 49 -48 5 -103 -81 -130 -59 -118 -14 -86 -33 -94 -11 -134 26 -169 -6 -177 -81 -115 -138 -34 -111 0 -54Z'))
  fill('M-18 -60 H18 L0 149Z',trim)
 }else if(role==='mortar'){
  disc(-14,28,98)
  fill('M13 -62 L57 -112 94 -81 49 -38Z')
  fill('M95 -94 L94 -152 117 -127 165 -154 142 -116 187 -93 132 -96 111 -69Z',trim)
  fill('M-83 22 Q-78 -36 -22 -44 Q-58 -19 -83 22Z',trim)
 }else if(role==='fire'){
  fill('M0 -167 Q100 -84 61 -16 L118 -53 Q141 89 0 146 Q-143 110 -101 -66 L-56 -10 Q-88 -76 0 -167Z')
  fill('M5 117 Q-83 60 -23 -11 L-10 18 22 -75 Q76 39 5 117Z',trim)
 }else if(role==='boarders'){
  both(()=>fill('M-131 139 L-94 79 -134 52 -109 36 -79 59 106 -142 136 -150 128 -118 -55 77 -27 111 -47 125 -75 93 -107 152Z'))
  disc(0,-8,44,trim)
  disc(0,-8,23,'#21151c')
 }else if(role==='pack'){
  for(const x of [-92,0,92]){
   g.save();g.translate(x,x?0:-45)
   fill('M-32 -49 L0 38 32 -49 27 58 0 121 -27 58Z')
   disc(0,-84,24,trim);g.restore()
  }
 }else{
  fill('M-172 15 L-94 -32 -10 -5 122 -127 76 -15 186 -8 74 17 99 99 -7 23 -62 64 -105 47Z')
  fill('M-121 11 L-76 -14 9 9 -68 23Z',trim)
 }
}
const dye=(colour,fallback)=>Number.isInteger(colour)?'#'+(colour&0xffffff).toString(16).padStart(6,'0'):fallback
// Paint a single, reusable stern cloth. A change at the halyard never
// rebuilds the boat, resets a sail or changes the victory pennants.
export function paintFlag(m,id){
 const g=m.map.image.getContext('2d'),p=peoples[id],paint=dye(p.dye),trim=dye(p.trim)
 const mark=flagsOfLake[id].mark
 g.save()
 g.setTransform(.5,0,0,.5,0,0)
 g.fillStyle=paint;g.fillRect(0,0,512,512)
 g.fillStyle=trim;g.strokeStyle=trim
 for(const y of [12,482])g.fillRect(0,y,512,18)
 for(const x of [13,481])g.fillRect(x,0,18,512)
 g.translate(256,256);g.scale(.9,1.28)
 if(mark==='rings'){
  for(const r of [45,94,146]){
   g.lineWidth=21;g.beginPath();g.arc(0,0,r,0,2*pi);g.stroke()
  }
 }else if(mark==='quill'){
  g.fill(new Path2D('M-144 146L128 -166Q15 -147 -9 -77L-17 -101L-52 -41L-91 -33L-95 30Z M-123 151L148 -158Q144 -57 99 -37L136 -41L90 15L31 25L68 40L-29 73Z'))
 }else if(mark==='reeds'){
  g.lineWidth=17
  g.stroke(new Path2D('M-160 13Q0 153 160 13 M-160 13Q0 -97 160 13 M-92 -119L46 140 M92 -119L-46 140 M0 -141V134'))
  for(const x of [-91,0,91]){g.beginPath();g.ellipse(x,x?-118:-141,21,40,-x*.005,0,2*pi);g.fill()}
 }else heraldry(g,mark,trim,'#fff6d2')
 g.restore()
 m.map.needsUpdate=true
}
function ensign(s){
 if(patrols[s.hunt]||s.hunt==='raid'||s.hunt==='bellows'||s.hunt==='needle')return canvasFor(s,true,256)
 if(s.hunt==='assize'){
  const m=canvasFor(s,true,256)
  if(witnessFly(s)){
   const g=m.map.image.getContext('2d')
   g.setTransform(.5,0,0,.5,0,0)
   courtPennant(g,s.post)
   m.map.needsUpdate=true
  }
  return m
 }
 const m=canvasFor(s,false,256),c=m.map.image,g=c.getContext('2d')
 const paint=dye(s.colour,'#631821'),trim=dye(s.raidTrim,'#ecb54a')
 g.setTransform(.5,0,0,.5,0,0)
 g.clearRect(0,0,512,512)
 g.save()
 const fly=s.raidFit==='dread'?'L512 0 455 134 512 256 455 378 512 512':s.raidFit==='mortar'?'L512 0 512 512':'L512 0 329 256 512 512'
 g.clip(new Path2D('M0 0 '+fly+' H0 Z'))
 g.fillStyle=paint;g.fillRect(0,0,512,512)
 g.fillStyle=trim
 for(const y of [14,481])g.fillRect(0,y,512,17)
 for(const x of [19,38])g.fillRect(x,0,8,512)
 g.translate(s.raidFit==='dread'?262:203,256);g.scale(s.raidFit==='dread'?.977:.704,1.08)
 device(g,s.raidFit,'#fff4cf',trim)
 g.restore()
 m.map.needsUpdate=true
 return m
}

function cloth(s,badge,size){
 const steps=sew(s,badge,size)
 let step
 do step=steps.next()
 while(!step.done)
 return step.value
}
function* sew(s,badge,size){
 const [,paint,trim,base]=liveries[s.fit.paint],c=document.createElement('canvas'),n=512
 const bolt=fittings.cloth[s.fit.cloth]
 const court=s.hunt==='assize',customs=s.hunt==='gold'||s.hunt==='toll'
 const signature=patrols[s.hunt]?.cloth||s.hunt==='needle'&&galeCloth||s.hunt==='bellows'&&roostCloth||s.hunt==='raid'&&bankCloth||watchColours(s)
 const marked=signature||court||customs||s.hunt==='warden'||s.hunt==='tongs'
 const canvas=court?'#421420':bolt?.tier?'#'+bolt.colour.toString(16).padStart(6,'0'):base
 c.width=c.height=size
 const g=c.getContext('2d');g.scale(size/n,size/n)
 let seed=547;const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 g.fillStyle=canvas;g.fillRect(0,0,n,n);g.fillStyle='rgba(250,246,236,.34)';g.fillRect(0,0,n,n)
 const crow=s.hunt==='queen'
 if(crow){g.fillStyle='#191b22';g.fillRect(0,0,n,n);g.fillStyle='#7e2923';g.fillRect(0,0,21,n)}
 else if(signature)signature(g,badge,s)
 else if(customs)customsCloth(g,s.hunt,badge)
 else if(court)courtCloth(g,badge)
 else if(s.pale)winterCloth(g,badge,r)
 else if(s.hunt==='warden')salvageCloth(g,badge,s.post)
 else if(s.hunt==='tongs')sedgeCloth(g,badge,s.post)
 else stitch(g,s,paint,trim,canvas,badge)
 // A doubled hem and contrasting sailmaker's marks on the foot.
 if(!signature&&!court&&!crow&&bolt?.tier){
  g.save()
  g.globalAlpha=.87;g.fillStyle=canvas;g.fillRect(0,446,n,32)
  g.fillStyle=trim
  for(const y of [447,473])g.fillRect(0,y,n,3)
  for(let x=27;x<n;x+=64)for(let i=0;i<bolt.tier;i++){
   g.save();g.translate(x+i%5*6-9,454+Math.floor(i/5)*6)
   g.rotate(Math.PI/4);g.fillRect(-2,-2,4,4);g.restore()
  }
  g.restore()
 }
 // The builder's device still shows through the tar. Cambric has
 // a pale selvedge and a finer lap than the eight broad flax panels.
 if(!signature&&s.fit.cloth==='hemp'&&!s.hunt){
  g.fillStyle='rgba(62,32,14,.44)';g.fillRect(0,0,n,n)
  g.fillStyle='#583722'
  for(const x of [7,n-21])g.fillRect(x,0,14,n)
 }else if(!signature&&s.fit.cloth==='silk'&&!s.hunt){
  g.fillStyle='rgba(255,252,230,.29)';g.fillRect(0,0,n,n)
  g.fillStyle='#fff9dc'
  for(const x of [9,25,n-30,n-14])g.fillRect(x,0,5,n)
  for(let x=32;x<n;x+=64)g.fillRect(x,0,1,n)
 }
 if(!signature&&s.fit.rig==='lateen'&&!s.hunt){
  g.fillStyle=trim
  for(let i=0;i<3;i++)g.fillRect(0,12+i*11,n,6)
 }
 // No two cloths of a sail were ever quite the same bolt.
 for(let i=0;i<8;i++){g.fillStyle=i%2?`rgba(120,84,44,${.03+r()*.07})`:`rgba(255,250,232,${.03+r()*.09})`;g.fillRect(i*64,0,64,n)}
 // Theirs are sewn from two people's sheets, turn about.
 if(!marked&&s.fit.paint==='pie')for(let i=0;i<8;i+=2){g.fillStyle='#23272d';g.fillRect(i*64,0,64,n)}
 if(!court&&s.fit.paint==='warden'&&s.hunt!=='warden'){
  for(const x of [32,456]){
   g.fillStyle=trim;g.fillRect(x,0,24,n)
   g.fillStyle='#872c29';g.fillRect(x+5,0,14,n)
  }
 }
 if(badge&&!marked&&!crow&&!s.pale){
  if(s.fit.paint==='pie'){g.fillStyle='#e6e0cf';g.beginPath();g.ellipse(n*.5,n*.49,176,222,0,0,7);g.fill();g.strokeStyle='#15181d';g.lineWidth=7;g.stroke()}
  g.save();g.globalAlpha=.9;g.translate(n*.5,n*.495);g.scale(.77,1.09)
  if(s.raidFit)device(g,s.raidFit,dye(s.raidTrim,'#eeb444'),dye(s.colour,'#651814'))
  else{
   const mark=s.fit.crest==='yard'?({elf:'fir',orc:'tusks',dwarf:'anvil'})[s.fit.paint]||'sun':s.fit.crest
   heraldry(g,mark,s.fit.paint==='warden'?trim:paint,trim)
  }
  g.restore()
 }
 if(!signature&&!court&&!customs){
  g.globalAlpha=.88;g.fillStyle=crow?'#791c19':paint;g.fillRect(0,n-34,n,20);g.fillStyle=crow?'#a84934':trim;g.fillRect(0,n-41,n,3);g.globalAlpha=1
 }
 // Paint cracks where the canvas folds, and lets the weave through.
 g.save();g.globalCompositeOperation='source-atop'
 for(let i=0;i<900;i++){
  if(i%225===0)yield
  const x=r()*n,y=r()*n,l=4+r()*26
  g.strokeStyle=canvas;g.globalAlpha=.1+r()*.25;g.lineWidth=.4+r()*.9;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(r()-.5)*9,y+l/2,x+(r()-.5)*7,y+l);g.stroke()
 }
 g.restore()
 yield
 // Weather: rain runs, mildew along the foot, a brown bloom under the yard.
 for(let i=0;i<120;i++){
  const x=r()*n,y=r()*n*.7,l=40+r()*200,w=2+r()*9,q=g.createLinearGradient(0,y,0,y+l)
  q.addColorStop(0,'rgba(92,66,36,0)');q.addColorStop(.2,`rgba(92,66,36,${.05*r()+.015})`);q.addColorStop(1,'rgba(92,66,36,0)');g.fillStyle=q;g.fillRect(x,y,w,l)
 }
 for(let i=0;i<46;i++){
  const low=i<28,x=r()*n,y=low?n-r()*r()*170:r()*r()*110,R=14+r()*58,q=g.createRadialGradient(x,y,1,x,y,R),a=.04+.09*r()
  q.addColorStop(0,low?`rgba(70,62,44,${a})`:`rgba(104,68,34,${a})`);q.addColorStop(1,'rgba(80,60,40,0)');g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)
 }
 for(let i=0;i<8;i++){
  // The double thickness of each lap stays dark in transmitted light.
  const x=i*64
  g.fillStyle='rgba(85,58,32,.18)';g.fillRect(x,0,7,n)
  g.fillStyle='rgba(60,38,20,.36)';g.fillRect(x+.5,0,1.1,n);g.fillRect(x+6,0,.9,n)
  const fold=g.createLinearGradient(x+7,0,x+64,0)
  fold.addColorStop(0,'rgba(80,52,25,.11)');fold.addColorStop(.28,'rgba(255,249,230,.13)');fold.addColorStop(1,'rgba(80,52,25,.045)')
  g.fillStyle=fold;g.fillRect(x+7,0,57,n)
 }
 // Extra layers carry the pull of the sheets into the clews.
 for(const x of [0,n]){
  g.save();g.translate(x,n);if(x)g.scale(-1,1)
  g.lineWidth=1;g.strokeStyle='rgba(62,46,27,.55)';g.fillStyle='rgba(83,59,32,.18)'
  g.setLineDash([2,1.5])
  for(const d of [86,51]){
   g.beginPath();g.moveTo(0,-d);g.lineTo(d*.49,-d*.61);g.lineTo(d*.83,0);g.lineTo(0,0);g.fill();g.stroke()
  }
  g.restore()
 }
 // Reef bands with their points, a doubled hem, and a patch or two.
 for(const y of [92,204]){
  g.fillStyle='rgba(74,48,26,.17)';g.fillRect(0,y,n,12);g.fillStyle='rgba(60,38,20,.33)';g.fillRect(0,y,n,.9);g.fillRect(0,y+11,n,.9)
  for(let x=16;x<n;x+=32){g.strokeStyle='rgba(66,48,30,.85)';g.lineWidth=1.7;g.beginPath();g.moveTo(x,y+6);g.quadraticCurveTo(x+2*r(),y+17,x+(r()-.5)*7,y+27+r()*5);g.stroke()}
 }
 g.fillStyle='rgba(70,46,24,.24)';for(const [x,y,w,h] of [[0,0,n,10],[0,n-12,n,12],[0,0,9,n],[n-9,0,9,n]])g.fillRect(x,y,w,h)
 g.fillStyle='rgb(136,106,68)';for(const [x,y,w,h] of [[0,0,2.8,n],[n-2.8,0,2.8,n],[0,n-2.8,n,2.8]])g.fillRect(x,y,w,h)
 g.fillStyle='rgba(70,48,26,.45)';for(let i=0;i<n;i+=3){g.fillRect(0,i,2.8,.8);g.fillRect(n-2.8,i,2.8,.8);g.fillRect(i,n-2.8,.8,2.8)}
 if(!signature&&!customs&&!court&&!crow&&!s.pale)for(let i=0;i<2;i++){
  const x=70+r()*320,y=250+r()*150,w=26+r()*20
  g.save();g.translate(x,y);g.rotate((r()-.5)*.08);g.fillStyle='rgba(236,222,188,.5)';g.fillRect(0,0,w,w*.8);g.strokeStyle='rgba(60,36,18,.6)';g.lineWidth=1;g.setLineDash([3,2]);g.strokeRect(1.5,1.5,w-3,w*.8-3);g.restore()
 }
 if(crow)crowCloth(g,badge,r)
 if(s.pale)splitHem(g,r)
 const map=new T.CanvasTexture(c)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return map
}
export function canvasFor(s,badge,size,map=cloth(s,badge,size)){
 const normalMap=weaveMap()
 const m=new T.MeshLambertMaterial({name:'Ship · canvas',map,normalMap,alphaTest:.47,side:T.DoubleSide,color:0xfff9ed})
 m.normalScale.setScalar(.59)
 m.emissive.setHex(s.pale?0x92dffa:0xffeed2);m.emissiveMap=map;m.emissiveIntensity=0
 // Sun behind a sail shows through it.
 m.defines={...m.defines,KW_LEAF:1,KW_CLOTH:1}
 const veil=m.userData.veil={value:0}
 m.kw=sail(veil)
 return m
}
function tatter(map,stage,seed,burnt=false){
 const n=map.image.width/512,c=map.image.getContext('2d')
 let k=seed*7919+13|0
 const r=()=>((k=Math.imul(k,1664525)+1013904223>>>0)/4294967296)
 c.save();c.setTransform(n,0,0,n,0,0);c.setLineDash([])
 // Splits run with the seams and open out to the foot. Strike out the
 // same tears in reverse order when the sailmaker sews on a patch.
 for(let j=0;j<stage*5;j++){
  const edge=j%4===1,x=16+r()*480,y=edge?508:r()*468,d=6+r()*15
  // Scorch follows the split and trails up the weave. Smaller embers
  // catch in it, with pale islands of sound canvas between them.
  const saved=k
  if(burnt)for(let i=0;i<15;i++){
   const u=x+d*(r()-.5)*2.4,v=y+d*(r()*3-2.2),w=d*(.24+r()*1.68)
   const g=c.createRadialGradient(u,v,0,u,v,w)
   g.addColorStop(0,'#201007be');g.addColorStop(.5,'#59301d69');g.addColorStop(1,'#79350700')
   c.fillStyle=g;c.fillRect(u-w,v-w,w*2,w*2)
  }
  k=saved
  c.beginPath()
  for(let i=0;i<24;i++){
   const a=i*tau/24,q=.51+r()*.62
   c.lineTo(x+cos(a)*d*q*(edge?2.1:1),y+sin(a)*d*q*(edge?4:1.4)-(i===18?d*(edge?5:2):0))
  }
  c.closePath();c.strokeStyle=burnt?'#1e1411ef':'#563b2485';c.lineWidth=burnt?6:3;c.stroke()
  c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.fill()
  c.globalCompositeOperation='source-over'
 }
 c.restore();map.needsUpdate=true
}
// One sail or flag. Its corners are where the ropes lead: everything between
// them bellies out, ripples along the free edge and shakes when it is slack.
export function sailcloth(parent,material,kind,width,height,detail,panel=-1,offset=0){
 const n=kind==='rime'?44:detail?22:10,m=detail?16:7,geo=new T.PlaneGeometry(1,1,n,m),mesh=new T.Mesh(geo,material)
 mesh.name=kind==='flag'?'Pennant':kind
 geo.boundingSphere=new T.Sphere(new T.Vector3(),hypot(width,height)+.4)
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
 const pos=geo.attributes.position,uv=panel<0?geo.attributes.uv:geo.attributes.uv.clone()
 // A tile changes where we sample the bolt, never where a rope ends.
 if(panel>=0)for(let i=0;i<uv.count;i++)geo.attributes.uv.setXY(i,(panel%2+.003+.994*uv.getX(i))/2,(1-floor(panel/2)+.003+.994*uv.getY(i))/2)
 pos.setUsage(T.DynamicDrawUsage);geo.attributes.normal.setUsage(T.DynamicDrawUsage)
 // Use the previous baked cloth on moving frames and zero local motion
 // when a distant sail keeps its shape for several frames.
 const last=pos.clone()
 geo.setAttribute('lastSail',last)
 let prev=0,changed=false,first=true
 const corner=i=>new T.Vector3().fromBufferAttribute(pos,i)
 return {mesh,left:()=>corner(m*(n+1)),right:()=>corner(m*(n+1)+n),draw(t,open,wave,side,depth=1){
  if(changed){last.copyArray(pos.array);last.needsUpdate=true;changed=false}
  if(prev&&t-prev<(detail?.028:.11)&&t>=prev)return
  prev=t
  mesh.visible=mesh.matrixWorldAutoUpdate=kind==='flag'||open>.11
  if(!mesh.visible)return
  for(let j=0;j<pos.count;j++){
   const u=uv.getX(j),v=1-uv.getY(j)
   const rip=v*(.016*sin(v*11+u*5-t*3.6)+.006*sin(33*u+2.5*t))
   // Fullest a third of the way up from the foot, flat along the yard.
   const belly=sin(pi*u)**.8*sin(v*2.62)*(.17+.08*wave)*open
   let x,y,z
   if(kind==='flag'){
    const flutter=u*(.035+.115*wave)
    x=width*u*open
    y=-height*v*(1-.63*u)-width*(1-open)*u*.88+sin(u*4-t*5)*flutter-height*.18*u
    z=sin(u*9-t*8)*flutter*1.64
   }else if(kind==='rime'){
    z=width*u
    x=v*(side*(.23+.58*wave)+.14*sin(u*18+v*4-t*1.3)+.032*sin(32*u+t*.82))
    y=width*.462*u-height*v*(.78+.14*sin(13*u)+.06*cos(9*u))+rip
   }else if(kind==='silk'){
    const arch=sin(pi*u)*v**2,flex=sin(v*pi)*(.093+.131*wave)
    y=-height*u+.082*height*arch*open
    z=width*(u*v*open-u*.28+.225*arch*open)
    x=side*width*u*open*(flex+rip*v*(1.76-wave))
   }else if(kind==='wing'){
    // The foot broadens aft. Reef against the raked luff.
    y=-height*u
    z=width*(u*v*open-u*.28)
    x=side*width*u*open*(.14*sin(v*pi)+rip*v)
   }else if(kind==='lateen'){
    y=-height*(u*.49+v*(1-u)*open)
    z=width*(u*1.04+v*(1-u)*open*.13-.71)
    x=side*width*(belly+rip*open*(1-u))
   }else{
    const tilt=kind==='lug'?.18:0,slack=.012*sin(u*pi*9+1)*sin(v*pi)*(1-min(1,wave*2+.3))
    x=(u-.5)*width*(.9+v*.1-.045*sin(pi*v))
    const fall=(.95-.9*u)*tilt
    y=-height*(fall+v*(1-fall)*open)+width*.065*v*v*sin(u*pi)*open
    z=-width*(belly*depth+rip*open+slack)
   }
   pos.setXYZ(j,x+offset,y,z)
  }
  if(first){last.copyArray(pos.array);last.needsUpdate=true;first=false}
  changed=true;pos.needsUpdate=true
  geo.computeVertexNormals()
 }}
}
// A rope between two moving points.
const tied=new T.BufferGeometry()
{
 const p=[],q=[],uv=[],col=[],ix=[]
 for(let e=0;e<2;e++)for(let i=0;i<=6;i++){const a=i*Math.PI/3;p.push(cos(a),e,sin(a));q.push(cos(a),0,sin(a));uv.push(i/6,e*60);col.push(1,1,1)}
 for(let i=0;i<6;i++)ix.push(i,i+7,i+1,i+1,i+7,i+8)
 for(const [n,a,s] of [['position',p,3],['normal',q,3],['uv',uv,2],['color',col,3]])tied.setAttribute(n,new T.Float32BufferAttribute(a,s))
 tied.setIndex(ix);tied.userData.shared=true
}
const from=new T.Vector3(),to=new T.Vector3()
export function tether(parent,r){
 const m=new T.Mesh(tied,yard().hemp)
 m.castShadow=false;m.name='Sheet';parent.add(m)
 return (a,b)=>{
  to.subVectors(b,a);const l=to.length()
  m.position.copy(a);m.scale.set(r,l,r);m.quaternion.setFromUnitVectors(from.set(0,1,0),to.divideScalar(l||1))
 }
}
const ropeMat=new T.Matrix4(),ropeQuat=new T.Quaternion(),ropeScale=new T.Vector3(),upY=new T.Vector3(0,1,0)
function tetherPool(parent){
 const list=[]
 let mesh=null
 const add=r=>{
  const i=list.length;list.push(r)
  return (a,b)=>{
   if(!mesh)return
   to.subVectors(b,a);const l=to.length()
   ropeQuat.setFromUnitVectors(upY,to.divideScalar(l||1))
   ropeMat.compose(a,ropeQuat,ropeScale.set(r,l,r))
   mesh.setMatrixAt(i,ropeMat)
  }
 }
 const finish=()=>{
  if(!list.length)return
  mesh=new T.InstancedMesh(tied,yard().hemp,list.length)
  // Running rigging is 1-3 cm thick: sub-texel in shadow maps.
  mesh.castShadow=false;mesh.receiveShadow=false;mesh.name='Sheet';mesh.matrixAutoUpdate=false;mesh.frustumCulled=false
  parent.add(mesh)
 }
 const commit=()=>{if(mesh)mesh.instanceMatrix.needsUpdate=true}
 return {add,finish,commit}
}

function* rigging(root,b,s,k,made,badge,plain,detail,tie,own){
 const {B,half,width,sheer,wall}=k,[,paint,trim]=liveries[s.fit.paint],parts=[],flags=[],palette=yard()
 const tallest=max(...made.map(q=>q.height))
 const coloursOfWar=s.raidFit?ensign(s):null
 if(coloursOfWar)own.push(coloursOfWar.map,coloursOfWar)
 const fore=new T.Group()
 root.add(fore)
 const answer=witnessFly(s)
 const flag=(at,material,w,h,parent=root)=>{
  const g=new T.Group();g.position.set(...at);parent.add(g)
  flags.push({flag:g,cloth:sailcloth(g,answer&&parent===fore?badge:coloursOfWar||material,'flag',w,h,detail,s.hunt==='queen'&&material===plain?flags.length:-1)})
 }
 const v=new T.Vector3(),q=new T.Vector3(),corner=new T.Vector3()
 for(const [index,{z,height,r,width:wide,cut:rig,head,fall,offset=0}] of made.entries()){
  yield
  const parent=index?root:fore
  if(!wide&&!k.h.steam)continue
  const span=wide||height*.75,streamer=s.hunt==='queen'&&height===tallest
  flag([0,height-.02,z+(k.rake||0)*(height-k.H)-r*1.4],plain,offset?2.74:streamer?10.8:span*(coloursOfWar?.52:.38),streamer?.68:height*(coloursOfWar?.087:.066),parent)
  if(k.h.steam)continue
  // In port take the loose sheets and braces to the pins between
  // the shrouds. A clew led straight aft can foul the top step.
  const stays=shrouds(s.hull,k.masts[index]),first=stays[0][0][2],last=stays[stays.length/2-1][0][2]
  const belay=(side,f)=>{
   const u=lerp(first,last,f),t=u/half
   return new T.Vector3(side*(width(t)-.14),max(sheer(t)+.98,stays[0][0][1]+.01),u)
  }
  const tiers=s.hull==='crown'?3:s.hull==='frigate'&&index<2?2:1
  // Every course has its own yard. Upper yards shorten towards the truck.
  for(let level=0;level<tiers;level++){
  const W=wide*(1-level*.2),Y=head-fall*(tiers-level-1)/tiers,S=fall/tiers*(tiers>1?.89:1)
  const wing=rig==='wing',late=rig==='lateen'||wing,group=new T.Group()
  group.position.set(0,Y,z+(k.rake||0)*(Y-k.H)-r*(late?0:1.7));parent.add(group)
  const l=wing?[0,0,0]:late?[0,0,W*-.71]:[offset-W*.5,rig==='lug'?-S*.18-.02:0,0],e=wing?[0,-S,-W*.28]:late?[0,-S*.49,W*.33]:[offset+W*.5,0,0]
  const b=new Mason(),thick=r*.82
  b.tube('oak',s.hunt==='queen'||s.hunt==='warden'?0x4e3c31:oiled,[l,mix(l,e,.25),mix(l,e,.5),mix(l,e,.75),e],t=>thick*(1-.5*abs(2*t-1)**1.6),12,([x,y],d)=>.88+.14*cos(x+y*4)+.08*sin(d*5))
  for(const [end,o] of [[l,.02],[e,.98]])b.tube('plain',iron,[mix(l,e,o-.006),mix(l,e,o+.006)],thick*.66,10)
  yield
  // The furled part of the sail lies along the yard under its gaskets.
  const roll=new Mason(),d=norm(add(e,l,-1)),bulge=t=>(.5+.5*min(1,min(t,1-t)*9))*(.9+.1*sin(t*W*5.1)+.07*sin(t*W*11.7))
  if(s.pale)rime(b,l,e,22)
  const lines=Math.round(W/.8)
  const long=hypot(...add(e,l,-1)),on=t=>[(t-.5)*long,0,0]
  roll.tube('canvas',s.hunt==='queen'?0x252128:liveries[s.fit.paint][3],Array.from({length:29},(_,i)=>on(.03+.94*i/28)),t=>bulge(t),12)
  for(let i=0;i<=lines;i++){
   const t=.04+.92*i/lines
   b.cord(ringed(mix(l,e,t),d,thick*(1-.4*abs(2*t-1)),.011,2),.011,i%3?cream:0xae895f,4)
   roll.cord(ringed(on(t),X,bulge((t-.03)/.94)*.98,.012,1),.055,cream,4)
  }
  yield
  // Lifts from the masthead, and the parrel that holds the yard to the mast.
  if(!late)for(const end of [l,e])b.cord([mix(end,[0,0,0],.03),[0,min(height-Y,S*.42+.6),r*.6]],.014,tarred,5)
  else b.cord([mix(l,e,.45),[0,height-Y,0]],.018,tarred,5)
  if(!late)b.cord(turns(0,-.04,r*1.7,r*1.05,.022,2),.022,cream,6)
  const spar=freezeLocal(b.finish(palette));group.add(spar)
  const bundle=roll.finish(palette);bundle.name='Furled';for(const ch of bundle.children)freezeLocal(ch);group.add(bundle)
  bundle.quaternion.setFromUnitVectors(new T.Vector3(1,0,0),new T.Vector3(...d))
  const middle=mix(l,e,.5)
  const marked=height===tallest&&(!level||s.hunt!=='queen'&&s.hunt!=='assize')
  const panel=s.hunt==='queen'&&!marked?(index===0?level:index+1):-1
  const sail=sailcloth(group,marked?badge:plain,s.hunt==='needle'&&wing?'silk':rig,W,S,detail,panel,offset)
  if(!late)sail.mesh.position.z=-thick*.7
  sail.mesh.matrixAutoUpdate=false;sail.mesh.updateMatrix()
  // Sheets from both clews to the rail, or to the yard below.
  const ropes=[],anchor=[]
  if(late){const t=clamp((z+W*.45)/half,-.8,.6-2.2/half);ropes.push(tie(.016));anchor.push([width(t)-.07,sheer(t)+wall(t),half*t])}
  else for(const side of sides){
   const t=clamp((z+W*.34)/half,-.8,.6-2.2/half)
   ropes.push(tie(.017));anchor.push([side*(width(t)-.1),sheer(t)+wall(t)+.03,half*t])
   const f=clamp((z-W*.3)/half,-.86,.6-2.2/half)
   ropes.push(tie(.013));anchor.push([side*(width(f)-.1),sheer(f)+wall(f)+.03,half*f])
  }
  // Braces from the yardarms aft.
  if(!late)for(const side of sides){
   const t=clamp((z+W*.75)/half,-.6,.6-2.2/half)
   ropes.push(tie(.012));anchor.push([side*(width(t)-.12),sheer(t)+wall(t)+.02,half*t])
  }
  const ends=[l,e].map(p=>new T.Vector3(...p)),pin=anchor.map(p=>new T.Vector3(...p))
  const fast=pin.map((p,i)=>belay(Math.sign(p.x),i>3?.84:i%2?.19:.52))
  parts.push((t,o,g,a,side,dt,moored,down)=>{
   const lead=moored?fast:pin
   if(!index&&fore.broken){
    for(let i=0;i<ropes.length;i++)ropes[i](pin[i],pin[i])
    if(!fore.visible)return
    o*=.47
   }
   // Leave a clear run for the stovepipe even at full canvas.
   const bank=s.hunt==='raid'&&index===1
   const target=wing?-a*.29:late?-a*.41:bank?clamp(-a*.81,-bankCourse.brace,bankCourse.brace):-a*.81
   // A braced yard still has a little play at its sling. Its sheets
   // take up the movement from the same matrix as the sail.
   group.rotation.z=damp(group.rotation.z,-root.rotation.z*.075,3,dt)
   group.rotation.y+=wrap(target-group.rotation.y)*(1-Math.exp(-dt*5.3))
   sail.draw(t,o,g,side,bank?bankCourse.depth:1)
   const fat=lerp(thick*1.25,thick*1.93,1-o)
   bundle.scale.set(1,fat,fat);bundle.visible=bundle.matrixWorldAutoUpdate=!down&&o<.97
   bundle.position.set(middle[0],middle[1]-fat*.55*(1-o)-thick*.3,middle[2]-(late?0:thick*.6))
   if(!ropes.length||!index&&fore.broken)return
   group.updateMatrix()
   const loose=o<.13
   const clew=(p,on)=>v.copy(loose?on:p).setZ((loose?on:p).z+(late?0:-thick*.7)).applyMatrix4(group.matrix)
   if(late){ropes[0](clew(wing?sail.right():sail.left(),ends[1]),lead[0]);return}
   for(let i=0;i<2;i++){
    corner.copy(clew(i?sail.right():sail.left(),ends[i]))
    ropes[i*2](corner,lead[i*2]);ropes[i*2+1](corner,lead[i*2+1])
    ropes[4+i](q.copy(ends[i]).applyMatrix4(group.matrix),lead[4+i])
   }
  })
  }
 }
 if(s.pale){
  const veil=sailcloth(root,plain,'rime',7.37,4.19,true)
  veil.mesh.position.set(0,9.42,half*.78+2.28)
  parts.push((t,o,g,a,side)=>veil.draw(t,1,g,side))
 }
 // The ensign on its staff over the stern, batched with the hull.
 // In a lull the fly drops farther than the hoist. Keep it above
 // the heads of the signal party even with the wind over the stern.
 const hoist=answer?.hoist??min(k.lower?2.77:2.11,B*(coloursOfWar?.47:.31))
 const staff=answer?.height??max(4.2,2.08+hoist*1.71)
 const y=k.floorY+(answer?0:.2),z0=half+.12,tip=[0,y+staff,half+(answer?1.24:1.15)]
 if(!answer){
  b.tube('oak',paint,[[0,y,z0],mix([0,y,z0],tip,.5),tip],t=>staff*.012*(1-.45*t),10)
  lathe(b,'gilt',trim,tip[0],tip[1]-.02,tip[2],[[.02,0],[.055,.03],[.055,.07],[.02,.1],[.0,.16]],10)
 }
 flag([0,tip[1]-.08,tip[2]],badge,answer?.fly??hoist*1.76,hoist)
 const colours=flags.at(-1).flag,stern=flags.at(-1).cloth.mesh,home=stern.material
 let borrowed,aloft='',hand=0,drop=0
 let open=1,heading
 return Object.assign((t,s,docked,helm,dt,worldTime)=>{
  if(answer){
   const lit=root.userData.signalling&&!s.struck&&!s.lost&&!s.ruse?.stage
   drop=damp(drop,witnessDrop(s,lit),5,dt)
   const down=max(drop,hand*(staff-1.45))
   colours.position.set(0,tip[1]-.08-down,tip[2]-down*1.03/staff)
   home.emissiveIntensity=lit?.61+.16*sin(worldTime*6):.075
  }
  const up=flying(s)
  if(up!==aloft){
   if(up){
    if(!borrowed){borrowed=canvasFor(s,false,256);own.push(borrowed.map,borrowed)}
    paintFlag(borrowed,up)
   }
   aloft=up
   stern.material=up?borrowed:home
  }
  const f=sailing(s,worldTime),side=clamp(sin(f.rel)*5,-1,1),air=apparentWind(s,f.wind)
  // Cloth streams along +x. In a lull it hangs before it fills on the new
  // tack, instead of flipping as the wind passes through zero.
  const angle=pi/2-air.rel,tension=clamp(air.speed/5,0,1)
  if(heading==null)heading=angle
  else if(air.speed>.18)heading+=wrap(angle-heading)*(1-Math.exp(-dt*(4+10*tension)))
  for(const {flag,cloth} of flags){flag.rotation.y=heading;cloth.draw(t,.09+.91*sqrt(tension),clamp(air.speed/11,0,1),1)}
  open=k.h.steam?.02:docked?damp(open,s.examine?.095:1,5.75,dt):.073+(helm?.6:.927)*s.canvas
  if(s.hunt==='queen'&&!docked&&s.canvas>0)open=min(1,open*1.84)
  if(s.hunt==='needle'&&!docked&&s.canvas>0){
   // Silk opens quickly and picks up the sky as the leech tightens.
   open=min(1,open*(1.4+.35*tension))
   for(const m of [badge,plain])m.color.setRGB(1-.22*tension,.87+.11*tension,.69+.29*tension)
  }
  const trimmed=docked?-.92:visualTrim(s,f)
  for(const run of parts)run(t,s.winterCamp?0:open,clamp(f.top/12,0,1),trimmed,side,dt,!s.active&&s.port||s.winterCamp,s.winterCamp)
 },{fore,lower:k=>{hand=k;colours.position.y=tip[1]-.08-k*(staff-1.45);colours.position.z=tip[2]-k*(staff-1.45)*1.03/staff;colours.visible=colours.matrixWorldAutoUpdate=k<.985}})
}

// --- Fighting and working gear --------------------------------------------------
// Keep the hostile fittings outboard or on the hold coaming. Captured
// ships get an ordinary deck and the same routes as the civilian hull.
function raider(b,s,k,deck,lights){
 const {half,H,B,width,sheer,wall}=k,role=s.raidFit
 const bronze=s.raidTrim??0xdbad54,paint=s.colour??0x652229
 if(role==='ram'){
  // A riveted ice knife with a bronze cutting edge below the tug's stem.
  const p=t=>[0,.41+t*.24,-half+.91-t*3.63]
  for(const e of sides){
   const cheek=[[e*.042,1.07,-half-.16],[e*.036,.66,-half-2.81],[e*.052,-.14,-half-2.1],[e*.739,-.17,-half+.89]]
   slab(b,'plain',iron,e>0?cheek:cheek.reverse(),.066)
   for(let j=0;j<4;j++){
    const t=-.98+j*.047,x=width(t)
    b.beam('plain',paint,[e*(x+.11),sheer(t)+.37,t*half],[e*.096,.311,-half-.64+j*.25],.22,.13)
    b.beam('brass',bronze,[e*(x+.135),sheer(t)+.38,t*half],[e*.1,.356,-half-.64+j*.25],.048)
   }
  }
  b.tube('brass',bronze,[p(0),p(.48),p(1)],t=>.33-.259*t,10)
  b.beam('brass',bronze,[0,.689,-half-2.824],[0,-.15,-half-2.115],.129)
 }
 if(deck.hold&&(role==='mortar'||role==='fire')){
  const {w,d,z,y}=deck.hold
  const bed=b.at(0,y+.61,z)
  for(const e of sides){
   bed.box('oak',paint,e*(w-.153),0,0,.156,.25,2*d)
   bed.box('brass',bronze,e*(w-.154),.228,0,.165,.042,2*d)
  }
  if(role==='mortar'){
   // The shells come up from the well in a little pair of sheers.
   const boom=bed.at(0,0,-d+.96)
   for(const e of sides){
    boom.beam('oak',dark,[e*(w-.2),.05,0],[e*.22,3.16,-.21],.19)
    boom.cord([[e*(w-.2),.22,2.91],[e*.26,3.1,-.21]],.031,cream,6)
    boom.put('block',e*.26,2.65,-.19,.04,1.07)
    boom.cord([[e*.26,2.688,-.19],[e*.19,1.266,-.19]],.022,cream,6)
    boom.box('oak',oiled,e*.215,1.193,-.19,.048,.14,.424)
   }
   boom.box('oak',paint,0,3.04,-.194,1.41,.183,.237)
   boom.box('oak',dark,0,1.13,-.19,.48,.071,.46)
   lathe(boom,'plain',iron,0,1.2,-.19,[[0,0],[.142,.064],[.19,.17],[.173,.29],[.081,.37],[.06,.417],[0,.417]],12)
   boom.cord([[0,1.608,-.19],[.06,1.741,-.21],[.163,1.685,-.28]],.019,cream,5)
  }else{
   // A floating pyre of split cordwood, pitch and bundles of reeds.
   for(const e of sides)for(const v of [-1,1]){
    bed.box('oak',dark,e*(w-.25),.14,v*(d-.27),.11,1.37,.111)
    bed.cord([[e*(w-.25),1.39,v*(d-.27)],[0,1.63,v*(d-.27)],[-e*(w-.25),1.39,v*(d-.27)]],.032,cream,6)
   }
   for(let i=0;i<12;i++){
    const v=(i-5.5)*.344
    for(let j=0;j<3;j++)bed.tube('oak',j?oiled:dark,[[-w+.2+j*.17,.162+j*.301,v],[w-.2-j*.17,.162+j*.301,v]],.168,7)
   }
   for(const v of [-1.56,0,1.56]){
    bed.put('keg',0,.927,v,0,.941)
    for(const e of sides)bed.put('hay',e*.663,.925,v,pi/2,.84)
    bed.put('embers',.24,.929,v+.461,.28,.56)
    lights.push(['halo',.24,y+1.67,z+v+.461,2.4])
   }
  }
 }
 if(role==='boarders'||role==='pack'||role==='cutter'){
  for(const e of sides){
   const z=half*(role==='boarders'?-.67:role==='pack'?-.813:-.52),t=z/half,x=e*(width(t)+.056)
   const y=sheer(t)+wall(t)
   if(role==='boarders'){
    const rail=b.at(x,y,z,e*pi/2)
    for(const u of [-1.06,-.41,.41,1.06]){
     rail.beam('oak',dark,[u,-.42,-.136],[u,1.58,.451],.068)
     rail.tube('plain',iron,[[u,1.47,.423],[u,1.72,.568],[u,1.733,.783],[u,1.56,.871]],.056,7)
    }
    for(const u of [-.735,.735])for(let j=0;j<6;j++)rail.box('oak',j%2?oiled:paint,u,-.16+j*.29,-.055+j*.087,.72,.056,.071)
    for(const u of [-1,0,1])rail.put('shield',u*.79,-.843,.182,0,.812)
   }else if(role==='pack'){
    // Each boat in the pack carries a row of iron teeth on the rail.
    for(let j=0;j<6;j++){
     const v=z+j*.394,q=v/half,u=width(q),h=sheer(q)+wall(q)
     const root=[e*(u-.073),h-.13,v],tip=[e*(u+.418),h+.39,v-.39]
     b.tube('plain',iron,[root,tip],t=>.097*(1-t)+.005,6)
     b.beam('brass',bronze,root,mix(root,tip,.27),.139)
    }
   }else{
    for(let j=0;j<3;j++){
     const q=t+j*.057,h=sheer(q)+wall(q),v=q*half
     b.beam('oak',paint,[e*(width(q)-.074),h-.197,v],[e*(width(q)+.303),h+.68,v+.613],.088)
     b.beam('brass',bronze,[e*(width(q)+.294),h+.654,v+.61],[e*(width(q)+.42),h+.91,v+.713],.126,.039)
    }
   }
  }
 }
 if(role!=='dread')return
 // Two black belts of iron close over the lower batteries. A row of
 // brass studs picks out each plate between the open ports.
 for(const e of sides){
  for(const y of [H-.794,H-2.49,H-4.18]){
   const belt=[]
   for(let j=0;j<=36;j++){
    const t=j/36*1.56-.78
    belt.push([e*(width(t)+.061),y+.81*t*t,t*half])
   }
   moulding(b,'plain',0x202127,belt,[e,0,0],scale(wale,1.85,1.31),{ends:true})
   b.tube('gilt',bronze,belt.map(([x,h,z])=>[x+e*.133,h,z]),.049,7)
  }
  for(let i=1;i<k.guns;i++){
   const z=(gunAt(k.h,i)+gunAt(k.h,i-1))/2,t=z/half
   for(const h of [H-1.64,H-3.28]){
    const plate=b.at(e*(width(t)+.047),h,z,e*pi/2)
    plate.box('plain',0x302d31,0,-.737,0,.781,1.49,.139)
    for(const j of [-1,0,1])plate.box('gilt',bronze,0,j*.373,.075,.112,.108,.056)
   }
  }
  // Overhanging quarter galleries with a lantern on each outer corner.
  for(let i=0;i<=10;i++){
   const t=.59+i*.04,u=t+.04,x=width(t)+.34,X=width(u)+.34
   const h=k.floorY-3.381+.322*t
   for(const v of [0,1.87]){
    const a=[e*x,h+v,t*half],c=[e*X,h+v,u*half]
    b.beam('oak',paint,a,c,.245,1.06)
    b.beam('gilt',bronze,add(a,[e*.53,.042,0]),add(c,[e*.53,.042,0]),.082)
   }
   b.beam('oak',dark,[e*(x-.361),h-1.291,t*half],[e*(x+.32),h,t*half],.211)
   b.beam('gilt',bronze,[e*(x+.346),h,t*half],[e*(x+.346),h+1.86,t*half],.081)
   if(i%5===0){
    b.put('sternlamp',e*x,h+1.991,t*half,0,1.592)
    lights.push(['halo',e*x,h+2.54,t*half,3.66])
   }
  }
 }
 const aft=b.at(0,k.floorY-4.929,half+.092)
 for(const h of [-1.42,-.15]){
  const w=B*.674
  aft.box('oak',paint,0,h,0,w,1.245,.23)
  for(let j=-5;j<=5;j++){
   const x=j*w/11
   aft.panel('cabin',cream,x,h+.13,.121,w/11-.114,.978)
   aft.box('gilt',bronze,x,h+.08,.15,.062,1.104,.083)
   aft.box('oak',dark,x,h+.76,.163,w/11,.073,.081)
  }
  aft.box('gilt',bronze,0,h+.031,.21,w+.142,.084,.151)
 }
}

// Goshawk carries the jolly boat right over the keel, on two fitted chocks.
// An oar, a patch of canvas and its needle case lie across the thwarts.
// The lashings come off with the stores. Both the stowed boat and
// the rowing skiff take their lines, tholes and seats off this mould.
export function jollyBoat(boat,chocks=boat){
 const water=.5
 const outline=(e,t,r)=>{
  const u=Math.sin(Math.PI*t)**.67
  return [e*(.025+.65*u)*(.5+r*.5),.215+.56*r+.206*(1-u),4.62*(t-.5)]
 }
 for(const e of sides){
  const rail=[]
  for(let i=0;i<18;i++){
   const p=(t,r)=>outline(e,(i+t)/18,r)
   rail.push(p(0,1))
   if(i===17)rail.push(p(1,1))
   for(let j=0;j<=4;j++){
    const a=j*.25,c=a+.25,skin=j===4
    const q=skin?[p(0,0),p(1,0),p(1,0),p(0,0)]:[p(0,a),p(1,a),p(1,c),p(0,c)]
    if(skin){q[2][0]=0;q[3][0]=0}
    if(e>0)q.reverse()
    boat.face('oak',j===3?0x315868:cream,...q)
    boat.face('oak',j===3?0x315868:honey,...q.reverse())
   }
  }
  boat.tube('oak',dark,rail,.044,7)
  for(const j of [.31,.69]){
   const p=outline(e,j,0)
   if(!chocks)continue
   if(e===1)chocks.box('oak',dark,0,0,p[2],1.28,.16,.146)
   chocks.beam('oak',oiled,[e*.56,.071,p[2]],[e*.41,.45,p[2]],.137,.146)
   boat.cord([[e*.583,.09,p[2]],outline(e,j,1),outline(-e,j,1)],.018,cream,5)
  }
 }
 for(const j of [.22,.4,.62,.8]){
  const [x,y,z]=outline(1,j,.72)
  boat.box('oak',oiled,0,y,z,x*2,.053,.21)
 }
 if(!chocks){
  const at=(side,t,u,pad=0)=>{
   const [x,y,z]=outline(side,(t+1)*.5,u)
   return [x+side*pad,y-water,z]
  }
  for(const e of sides)boat.box('brass',brass,e*.661,.769,.04,.058,.1,.061)
  for(let i=-3;i<=3;i++)boat.box('oak',honey,i*.089,.257,0,.086,.034,3.1-.22*abs(i))
  boat.put('coil',0,.3,-1.75,.4,.47)
  boat.put('case',.13,.31,-1.08,.23,.39)
  boat.box('oak',dark,0,.91,-1.86,.48,.075,.27)
  boat.put('shiplamp',0,.985,-1.86,0,.56)
  const seatDrop=[.62,.8].map(t=>outline(1,t,.72)[1]-water-.4)
  return {half:2.31,floor:.291-water,seatDrop,at,within(t,y,pad=0){
   const base=at(1,t,0)
   return at(1,t,clamp((y-base[1])/.56,0,1),pad)[0]
  }}
 }
 boat.tube('oak',honey,[[-.46,.8,.91],[.26,.86,-1.71]],.035,9)
 boat.beam('oak',honey,[-.46,.8,.91],[-.49,.855,1.46],.145,.036)
 for(let i=0;i<10;i++)boat.box('canvas',i%3?cream:0xc9af81,.28,.673+.022*Math.cos(i),.1+i*.092,.55,.069,.121)
 boat.put('case',.2,.768,.53,.91,.38)
}
function shipBoat(root,b,k,deck,palette,tie){
 const m=new Mason(),rack=quarterStores[k.hull]?.find(([kind])=>kind==='boat')
 let x,y,z
 if(k.hull==='frigate'){
  x=0;z=-4.74;y=deck.deck(x,z/k.half)
 }else if(rack){
  x=rack[1];z=rack[2];y=k.floorY+.016
 }else{
  // Narrow weather decks have no space beside the hatch. Crooked
  // davits carry the chocks out clear of the guns and the watch.
  z=k.half*.45;x=-k.B/2-1.02
  y=Math.max(k.floorY,k.sheer(.45)+k.wall(.45))+.36
  for(const side of sides){
   const v=z+side*.878,t=v/k.half,u=-k.width(t)+.08
   b.beam('oak',dark,[u,k.sheer(t)-.24,v],[x-.61,y+.065,v],.134,.17)
   b.beam('oak',oiled,[u,k.sheer(t)+.27,v],[u,y+1.71,v],.13,.14)
   b.beam('oak',oiled,[u,y+1.53,v],[x-.06,y+2,v],.12,.13)
   b.beam('oak',dark,[u,y-.02,v],[x-.41,y+.045,v],.12,.12)
   b.box('brass',brass,x-.04,y+1.69,v,.13,.31,.16)
  }
 }
 jollyBoat(m.at(x,y,z),b.at(x,y,z))
 const boat=m.finish(palette);boat.name='Jolly boat';root.add(boat)
 // The port and starboard slings use the same moving lines as the sheets.
 // Lift the keel out of its chocks, swing clear, then pay out both falls.
 const outside=x< -k.B/2,lines=sides.map(()=>[tie(.018),tie(.018),tie(.023)])
 const head=new T.Vector3(),clasp=new T.Vector3(),rail=new T.Vector3()
 let was
 return (s,t,skiffs)=>{
  const d=s.davits,down=!!skiffs?.[jollyId(s)],moving=d?.at!=null
  boat.visible=!down
  if(!moving&&down===was)return
  was=moving?undefined:down
  const f=moving?clamp((t-d.at)/loweringSeconds,0,1):0
  const clear=outside&&d?.x<0?.47:1.75
  const across=smoothstep(f,.19,.55),drop=smoothstep(f,.52,1)
  const u=lerp(x,d?.x??x,across),v=lerp(z,d?.z??z,across)
  const h=lerp(y+clear*smoothstep(f,0,.24),-.5-root.position.y,drop)
  boat.position.set(u-x,h-y,v-z)
  for(const [i,side] of sides.entries()){
   const a=v+side*.878
   if(!moving&&(!outside||down)){
    for(const place of lines[i])place(head,head)
    continue
   }
   head.set(u-.04,y+1.71+max(0,clear-.47)*smoothstep(f,0,.18),a)
   for(const [j,e] of sides.entries())lines[i][j](clasp.set(u+e*.52,h+.82,a),head)
   // A purchase from each block to the standing part of the rig.
   if(moving)lines[i][2](rail.set(outside?x-.06:0,outside?y+2:y+4.3,z+side*.878),head)
   else lines[i][2](head,head)
  }
 }
}
function henCoop(box){
 for(const h of [0,.66])box.box('oak',oiled,0,h,0,.84,.06,1.36)
 for(const side of sides){
  for(let j=-5;j<=5;j++)box.box('oak',honey,side*.364,.06,j*.124,.029,.6,.03)
  for(let j=-3;j<=3;j++)box.box('oak',honey,j*.119,.06,side*.627,.03,.6,.029)
  box.put('hen',0,.062,side*.306,side*1.4,1.05)
 }
}
function skylight(sky){
 sky.box('oak',dark,0,0,0,1.02,.16,1.58)
 for(const e of sides){
  sky.face('cabin',0xe4e3bf,[0,.41,-.77],[e*.5,.16,-.77],[e*.5,.16,.77],[0,.41,.77])
  sky.face('oak',honey,[-.52,.16,e*.77],[.52,.16,e*.77],[0,.41,e*.77])
  for(let j=-3;j<=3;j++)sky.beam('oak',oiled,[0,.41,j*.256],[e*.5,.16,j*.256],.05)
 }
 sky.box('brass',brass,0,.413,0,.054,.022,1.62)
}

function sparRack(m,d){
 for(const e of sides){
  const z=e*d*.66
  m.box('oak',dark,0,0,z,.72,.13,.15)
  for(const j of sides)m.box('oak',oiled,j*.31,.09,z,.072,.29,.15)
  m.cord([[-.32,.12,z],[-.27,.36,z],[-.11,.525,z],[.11,.525,z],[.27,.36,z],[.32,.12,z]],.023,cream,6)
 }
 for(const [x,y] of [[-.128,.246],[.128,.246],[0,.425]]){
  m.tube('oak',x?oiled:honey,[[x,y,-d],[x,y,0],[x,y,d]],t=>.119-.033*abs(2*t-1),9)
  for(const e of sides)m.tube('plain',iron,[[x,y,e*(d-.22)],[x,y,e*(d-.15)]],.098,9)
 }
}
// Under the weather cloth each rolled hammock is lashed into its own
// pocket. The net hangs outboard so it never narrows a gangway.
function hammockRails(b,fine,k){
 for(const e of sides){
  const n=floor(k.L*.135),dz=k.L*.152/n
  const at=(i,y=0,x=0)=>{
   const t=.653+i*dz/k.half
   return k.outer(e,t,k.wall(t)+y,x-.043)
  }
  for(let i=0;i<=n;i++){
   b.beam('plain',iron,at(i,-.085),at(i,.415),.036)
   if(i===n)continue
   const cloth=[0xb09a78,0x897257,0xb29c77][i%3]
   // A waxed cover stretched from stanchion to stanchion. The lacing
   // pulls a crease into the folded skirt at every point of attachment.
   const fold=(j,h,r)=>{
    const sag=sin(pi*j/8),pin=j%2?.019:-.018
    return at(i+j/8,h-.041*sag+pin*.34,r+Math.sign(r)*(pin+.014*sag))
   }
   const section=[[-.13,.039],[-.143,.302],[-.083,.383],[.109,.374],[.16,.311],[.148,.232],[.156,.211],[.137,.023],[-.13,.039]]
   for(let j=1;j<section.length;j++)for(let u=0;u<8;u++){
    const p=(k,v)=>fold(k,section[v][1],section[v][0])
    const q=[p(u,j-1),p(u,j),p(u+1,j),p(u+1,j-1)]
    b.face('canvas',j===6?0x6e543f:cloth,...(e<0?q:q.reverse()),j===3?.96:.68)
   }
   for(let j=0;j<4;j++){
    const t=i+j*.25
    fine.cord([at(t,.4,.092),at(t+.137,.22,.191),at(t+.25,.01,.145)],.012,tarred,4)
    fine.cord([at(t,.01,.145),at(t+.126,.22,.191),at(t+.25,.4,.092)],.012,tarred,4)
   }
   b.cord([at(i,.407),at(i+.5,.376),at(i+1,.407)],.023,tarred,5)
   for(const j of [0,4,8])fine.cord(section.map(([r,h])=>fold(j,h,r*1.22)),.017,cream,5)
  }
 }
}
function quarterGear(b,fine,k,hull){
 const stores=quarterStores[hull]
 if(!stores)return
 for(const [kind,x,z,,d] of stores){
  const m=b.at(x,k.floorY+.016,z)
  if(kind==='boat'&&!carriesBoat(hull))jollyBoat(m)
  if(kind==='spars')sparRack(m,d)
  if(kind==='light')skylight(m)
  if(kind==='coop')henCoop(m)
 }
 hammockRails(b,fine,k)
 // A flush grating over each vent, laid level with the surrounding planks.
 for(const e of sides){
  const z=k.L*.426,x=e*(k.lower?1.69:1.05)
  const m=b.at(x,k.floorY+.032,z)
  m.box('plain',0x201812,0,0,0,.8,.018,1.21)
  for(let i=-4;i<=4;i++)m.box('oak',dark,i*.095,.016,0,.039,.029,1.25)
  for(let i=-6;i<=6;i++)m.box('oak',oiled,0,.018,i*.099,.815,.031,.036)
  for(const f of sides){
   m.box('oak',dark,f*.429,0,0,.068,.059,1.35)
   m.box('oak',dark,0,0,f*.635,.815,.059,.07)
  }
 }
 // Coils either side of the flagstaff. Leave room to strike the colours.
 for(const e of sides){
  const x=e*k.width(1)*.51,z=k.half-.73
  const t=b.at(x,k.floorY+.053,z)
  for(let i=0;i<2;i++)t.cord(turns(0,i*.049,0,.294-i*.052,.025,1,0,19),.026,cream,5)
  t.cord([[.28,.058,.06],[.39,.043,.29],[.329,.225,.438],[.31,.478,.553]],.024,cream,5)
  t.box('oak',dark,.31,0,.539,.126,.55,.121)
  t.box('brass',brass,.31,.477,.532,.32,.056,.055)
 }
}

// One hinge for a paddle or a long sweep. Solve for the shaft line
// through the live palm and the fixed pin, in the ship's own frame.
const palm=new T.Vector3(),axis=new T.Vector3(),dir=new T.Vector3()
const wrists=new WeakMap(),toShip=new T.Matrix4()
function pull(list,s,i,e,pin,reach,m,root){
 if(!s)return false
 const person=list?.population?.live?.get(crewKey(s,i)),hand=person?.hand,at=person?.person?.at
 if(hand?.clip!=='row'||!at||!list.throng)return false
 if(root){
  // The near actor has a live skeleton. Read it after this frame's pose,
  // just as for the sponge and rammer on the gun deck.
  const g=list.throng.actor(hand)?.group
  if(!g)return false
  let pair=wrists.get(g)
  if(!pair){pair=[g.getObjectByName('hand1'),g.getObjectByName('hand-1')];wrists.set(g,pair)}
  const wrist=pair[e<0?0:1]
  if(!wrist)return false
  palm.set(0,-.085,0).applyMatrix4(wrist.matrixWorld).applyMatrix4(toShip.copy(root.matrixWorld).invert())
 }else{
  if(!list.throng.palm(hand,-e,palm))return false
  palm.applyAxisAngle(axis.set(0,1,0),at.lyaw)
  palm.x+=at.lx;palm.y+=at.ly;palm.z+=at.lz
 }
 dir.subVectors(pin,palm).normalize()
 m.position.copy(palm).addScaledVector(dir,reach)
 m.quaternion.setFromUnitVectors(axis.set(e,0,0),dir)
 return true
}
// The sitting banks lie between the sides of the open hold and the
// planking. The travelling oar passes through the middle of each port.
function sweepBank(root,b){
 const {inner,outer,run}=sweepBay,w=outer-inner
 for(const e of sides){
  const c=e*(outer+inner)*.5
  b.box('deck',oiled,c,-.052,0,w,.08,2*run)
  b.box('oak',dark,c,1.406,0,w,.07,2*run)
  b.box('oak',dark,e*inner,.007,0,.059,1.406,2*run)
  for(const f of sides)b.box('oak',dark,c,0,f*run,w,1.42,.074)
  for(const h of [.16,1.19])b.box('oak',honey,e*(inner+.05),h,0,.069,.059,2*run)
  b.box('oak',oiled,e*outer,0,0,.079,.64,2*run)
  b.box('oak',oiled,e*outer,1.075,0,.079,.34,2*run)
  for(let j=-4;j<=4;j++){
   const z=j*1.43
   for(const f of sides)b.box('oak',oiled,e*outer,.64,z+f*.487,.079,.436,.52)
   b.box('oak',dark,c,1.328,z+.62,w,.08,.126)
   b.box('oak',dark,e*(outer-.048),0,z+.62,.117,1.38,.126)
   if(j%3===0)b.put('shiplamp',e*(inner+.137),.88,z+.53,0,.62)
  }
 }
 const o=new Mason(),reach=1.1
 o.tube('oak',honey,[[-reach-.1,0,0],[0,0,0],[5.58,0,0]],t=>.038+.026*sin(pi*t),9)
 const profile=[[-.15,-.012],[0,-.04],[.15,-.012],[.15,.012],[0,.04],[-.15,.012]]
 moulding(o,'oak',honey,[[5.42,0,0],[5.8,0,0],[7.1,0,0],[7.62,0,0]],[0,0,1],profile,{up:[0,1,0]})
 const bank=new T.InstancedMesh(o.batches.oak.geometry(),yard().oak,sweepSeats.length)
 bank.name='Sweeps';bank.castShadow=bank.receiveShadow=true;bank.frustumCulled=false
 bank.release=()=>bank.geometry.dispose()
 root.add(bank)
 const pins=sweepSeats.map(({pin,x,y,z,side:e})=>{
  const [u,v,w]=pin
  b.tube('plain',iron,[[u-.24*e,v,w],[u+.24*e,v,w]],.208,9)
  b.box('oak',dark,x,y+.31,z,.74,.115,.47)
  return new T.Vector3(...pin)
 })
 const m=new T.Object3D()
 let ship,watch
 bank.onBeforeRender=()=>{
  for(let i=0;i<bank.count;i++){
   const {side:e,seat}=sweepSeats[i]
   if(!pull(watch,ship,seat,e,pins[i],reach,m,root))continue
   if(e<0)m.rotateY(pi)
   m.updateMatrix();bank.setMatrixAt(i,m.matrix)
   bank.instanceMatrix.needsUpdate=true
  }
 }
 return (s,t,list)=>{
  ship=s;watch=list
  if(s.winterCamp){bank.count=0;return}
  const beat=t*tau/2.7*(s.burst?1.65:1),work=s.oars||clamp(s.speed/3,0,1)
  let n=0
  for(const [i,{side:e,seat}] of sweepSeats.entries()){
   if(seat>=s.crew)break
   if(!pull(list,s,seat,e,pins[i],reach,m)){
    m.position.copy(pins[i])
    m.rotation.set(0,e*sin(beat)*.49*work,-e*(.126+.11*cos(beat)*abs(work)),'YXZ')
   }
   if(e<0)m.rotateY(pi)
   m.updateMatrix()
   bank.setMatrixAt(n++,m.matrix)
  }
  bank.count=n;bank.instanceMatrix.needsUpdate=true
 }
}
function* fitout(root,b,fine,s,k,deck,lights,tie){
 const {L,B,H,half,width,sheer,wall,floorY,tall}=k,[,paint,trim]=liveries[s.fit.paint],f=sqrt(L/14)
 const y=(x,z)=>deck.deck(x,z/half)
 const wheel=helmPoint(k,s.hull),[,wy,,staff]=wheel,wz=wheel[2]+.09,helm=new T.Group()
 helm.position.set(0,wy,wheel[2]);root.add(helm)
 if(staff){
  // An oak lever through the deck onto the tiller head. The fork
  // under the handgrip lets the master get both hands on the bar.
  const a=new Mason(),u=b.at(0,floorY,wheel[2])
  u.box('oak',dark,0,0,0,.42,.12,.38)
  for(const e of sides){
   u.box('plain',iron,0,.06,e*.14,.42,.23,.047)
   u.tube('brass',brass,[[0,.17,e*.16],[0,.17,e*.18]],.044,9)
   a.beam('oak',oiled,[0,.84,0],[e*.14,1.12,0],.05)
   a.tube('oak',oiled,[[0,1.12,0],[e*.312,1.12,0]],.032,10)
   a.round('oak',0xb57d39,e*.301,1.075,0,.044,.09,.044,10)
   a.tube('oak',cream,ringed([e*.184,1.12,0],[1,0,0],.031,.007,11),.007,5)
  }
  lathe(a,'oak',dark,0,0,0,[[.073,-.055],[.067,.16],[.034,.78],[.038,.95],[.057,1.05],[.045,1.18],[0,1.19]],10)
  for(const y of [.2,.244,.78,1.04,1.16])a.round('oak',0xa66836,0,y,0,y<.3?.071:.054,.029,undefined,10)
  u.box('oak',dark,0,.07,0,.38,.115,.252)
  for(const e of sides)u.round('brass',brass,e*.146,.19,0,.024,.014,.024,7)
  helm.add(freezeLocal(a.finish(yard())))
 }else{
  for(const e of [-.17,.2])b.tube('oak',dark,[[0,floorY,wz+e],[0,wy-.1,wz+e]],t=>.075-.02*t,8)
  b.box('oak',dark,0,floorY,wz+.02,.34,.07,.62)
  b.at(0,wy,wz).tube('oak',oiled,[[0,0,-.24],[0,0,.27]],.085,14)
  b.cord(ringed([0,wy,wz+.12],[0,0,1],.085,.014,5),.014,cream,6)
  const rim=single('helm',{close:true})
  rim.rotation.y=pi;rim.position.y=-.58;freezeLocal(rim)
  helm.add(rim)
 }
 const bx=.74
 b.put('binnacle',bx,floorY,wz-.02)
 const card=new T.Group(),needle=new Mason(),rose=new Mason()
 card.position.set(bx,floorY+1.0+.04*cos(.42),wz-.02+.04*sin(.42));card.rotation.x=.42;card.matrixAutoUpdate=false;card.updateMatrix();root.add(card)
 rose.round('plain',cream,0,-.006,0,.17,.006,.17,32,true,1)
 for(let i=0;i<32;i++){const q=i*tau/32,l=i%8===0?.1:i%4===0?.065:.025;rose.at(0,.001,0,q).box('plain',0x33251c,0,0,.16-l/2,i%8?.004:.012,.001,l,1)}
 const dial=freezeLocal(rose.finish(yard()));dial.traverse(o=>{if(o.isMesh)o.castShadow=false});card.add(dial)
 for(const e of sides)needle.face('plain',e<0?0xa83020:0x2c2a28,...(e<0?[[-.014,.009,0],[.014,.009,0],[0,.009,-.145]]:[[.014,.009,0],[-.014,.009,0],[0,.009,.145]]))
 lathe(needle,'brass',brass,0,.004,0,[[.014,0],[.012,.012],[0,.018]],10)
 const point=needle.finish(yard());point.traverse(o=>{if(o.isMesh)o.castShadow=false});for(const ch of point.children)freezeLocal(ch);card.add(point)
 yield
 // Great lanterns over the stern.
 const spots=k.lower?[-1,-.52,0,.52,1]:tall?[-1,0,1]:[-1,1],glow=[]
 for(const e of spots){
  const W=width(1),x=e*W*.93,z=half+.32,base=e?floorY+(k.people==='elf'?1.71:1.12):floorY+1.72,q=(e?1:1.25)*(.86+.12*f)
  if(e&&k.people==='elf'){
   b.tube('oak',cream,[[x,floorY+.52,half-.055],[x,base-.34,half-.08],[x,base,z]],.05,7)
   b.tube('oak',honey,[[x,base+.41,z],[x,base+1.02,z+.07],[x*.84,base+1.44,z+.19]],t=>.088-.079*t,8)
  }
  b.tube('plain',iron,[[x,base-.42,half-.074],[x,base-.36,half+.26],[x,base-.18,z],[x,base+.02,z]],.026,8)
  b.tube('plain',iron,[[x,base-.1,half-.041],[x,base-.24,half+.24],[x,base-.18,z]],.012,6)
  b.put('sternlamp',x,base,z,pi/6,q)
  b.box('plain',iron,x,base-.48,half+.033,.087,.425,.058)
  lanternCap(b,s,x,base,z,q)
  if(s.hunt==='queen'&&abs(e)===1)lathe(b,'ruby',0xe7331a,x,base,z,[[.131*q,.179*q],[.17*q,.497*q]],6)
  glow.push([x,base+.33*q,z])
  lights.push(['halo',x,base+.35*q,z,5.6],['wick',x,base+.2*q,z,.17,.35])
 }
 // A lantern in the waist and one at the bulkhead.
 const mz=spars(s.hull).reduce((a,b)=>a.height>b.height?a:b).z,hang=[-.62,H+2.5,mz]
 b.tube('plain',iron,[[0,H+2.3,mz],[-.3,H+2.52,mz],[-.62,H+2.56,mz],hang],.014,7)
 const lamp=(x,y,z,q)=>{b.put('shiplamp',x,y-.5*q,z,hash(z)*3,q);lights.push(['wick',x,y-.4*q,z,.05*q,.1*q],['halo',x,y-.25*q,z,3])}
 const swing=new T.Group(),lantern=single('shiplamp')
 swing.position.set(...hang);root.add(swing)
 lantern.position.y=-.525;lantern.scale.setScalar(1.05);swing.add(lantern)
 const wick=burning([['wick',0,-.42,0,.052,.105],['halo',0,-.26,0,3]])
 swing.add(wick)
 lamp(k.door-.78,floorY-.05+(tall?0:.8),deck.quarterZ-.22,.72)
 // Ship's bell in its belfry on the break of the quarterdeck.
 const bz=deck.quarterZ+.05,bxx=k.beam<2.55?k.door:width(.6)-.54,by=k.beam<2.55?cabinOf(s.hull).top-.55:floorY
 for(const e of sides)b.tube('oak',dark,[[bxx+e*.2,by+.76,bz],[bxx+e*.2,by+1.3,bz]],.03,8)
 b.tube('oak',dark,[[bxx-.24,by+1.31,bz],[bxx,by+1.36,bz],[bxx+.24,by+1.31,bz]],.04,8)
 b.put('bell',bxx,by+.93,bz,0,.95)
 yield
 // Windlass abaft the bow gun, clear of the foremast.
 quarterGear(b,fine,k,s.hull)
 if(s.hull==='frigate'){
  b.put('barrel',1.39,y(1.39,-1.31),-1.31,.1,.94)
  b.put('mug',1.45,y(1.39,-1.31)+.82,-1.3,.8,1.1)
 }
 if(s.hull==='dreadnought'){
  // A pair of cutters on one set of skids. Leave both gangways and
  // the space between the boats and the battery open to the watch.
  for(const v of [5.37,7.03])b.box('oak',dark,0,y(0,v),v,3.57,.145,.187)
  for(const e of sides){
   jollyBoat(b.at(e*.89,y(e*.89,6.2),6.2))
   const u=e*1.661
   b.box('oak',oiled,u,y(u,6.2),6.2,.137,1.18,.149)
   b.box('brass',brass,u,y(u,6.2)+1.16,6.2,.148,.084,.157)
   if(e>0)b.cord([[u,y(u,6.2)+1.097,6.2],[0,y(0,6.2)+1.201,6.2],[-u,y(u,6.2)+1.096,6.2]],.028,cream,6)
  }
  b.put('capstan',0,y(0,-10.8),-10.8,.24,1.232)
  for(const v of [-3.43,11.75]){
   const rack=b.at(0,y(0,v),v)
   for(const e of sides){
    rack.box('oak',dark,0,0,e*.44,2.531,.356,.094)
    rack.box('brass',brass,e*1.22,0,0,.084,.368,.964)
   }
   for(let j=-1;j<=1;j++){
    rack.put('barrel',j*.789,0,0,.11*j,1.012)
    rack.cord([[j*.789,.242,-.447],[j*.789,.91,-.27],[j*.789,.91,.27],[j*.789,.242,.447]],.023,cream,6)
   }
  }
 }
 const cz=windlass(s.hull),cw=min(1,width(-.54)*.8)
 if(cz)b.put('windlass',0,y(0,cz),cz,pi,cw)
 yield
 // Catheads and the anchor.
 const az=-L*.39,ax=max(width(az/half)+.5,B*.34),ay=sheer(az/half)+wall(az/half)
 for(const e of sides){
  const a=[e*(ax-1.3),ay-.12,az],c=[e*(ax+.02),ay+.16,az]
  b.beam('oak',dark,a,c,.17,.17);b.beam('oak',dark,[e*(width(az/half)-.02),ay-.62,az],mix(a,c,.75),.13,.11)
  b.tube('plain',iron,[mix(a,c,.985),add(c,[e*.012,0,0])],.12,4)
  b.put('block',e*(ax-.06),ay-.27,az,0,.85)
 }
 const hook=new T.Group(),iron1=single('anchor');iron1.scale.setScalar(.82*f);iron1.rotation.y=pi/2;freezeLocal(iron1);hook.add(iron1);root.add(hook)
 b.put('anchor',-ax+.02,ay-.32-1.7*.82*f,az,pi/2,.82*f)
 const cable=tie(.032),stowed=ay-.32-1.7*.82*f
 hook.position.set(ax-.02,stowed,az)
 // Leave the companion clear. The spare line hangs from the belaying pins.
 // Rolled hammocks along the rail keep out musket shot.
 if(s.fit.hold==='hammocks')for(const e of sides)for(let i=0;i<floor(L*.46/1.24);i++)for(const [o,u,q] of [[-.13,0,0],[.12,.01,.4],[0,.2,.2]]){
  const from=-L*.24+i*1.24+q,at=j=>{const z=from+j,t=z/half;return [e*(width(t)-k.inward(.9)-.05+o),sheer(t)+wall(t)+.14+u,z]}
  b.tube('canvas',[0xd9c7a2,0xcbb890,0xe0d2b4][(i+(u>0?1:0))%3],[0,.03,.1,.6,1.08,1.16,1.19].map(at),q=>[.03,.085,.112,.118,.112,.085,.03][round(q*6)],10)
  for(const j of [.16,.42,.7,1])b.cord(ringed(at(j),[0,0,1],.116,.009,1),.009,cream,4)
 }
 // What hangs over the stern for whoever is chasing.
 const W=width(1),kit=s.fit.stern,tz=half+.03
 if(kit==='keg')for(const e of sides){
  for(const q of [-.16,.16])b.beam('oak',dark,[e*W*.5+q,floorY+.4,tz-.75],[e*W*.5+q,floorY+.2,tz+.6],.07,.1)
  b.put('barrel',e*W*.5,floorY+.72,tz-.42,0,.62,0xb06a50,pi/2);b.put('barrel',e*W*.5,floorY+.62,tz+.16,0,.62,0xb06a50,pi/2)
 }else if(kit==='claw'){
  chainClaw(b.at(W*.45,floorY,tz))
 }else for(const e of sides)for(let i=0;i<3;i++){
  const x=e*(W*.32+i*.3);b.put('keg',x,floorY+.08,tz-.32,i,.42)
  b.box('oak',dark,x,floorY+.02,tz-.32,.36,.06,.4)
 }
 const oars=[],sweeps=k.sweeps?sweepBank(root,b):null
 if(!sweeps&&!k.steam)for(const e of sides){
  const o=new Mason()
  for(const z of [-.16,0,.16]){
   const a=[-e*B*.1,.42,z*L],c=[e*B*.74,-H-.18,z*L],d=norm(add(c,a,-1))
   o.tube('oak',honey,[a,mix(a,c,.12),mix(a,c,.75)],t=>.03+.022*min(1,t*5),9)
   const p=mix(a,c,.74),q=mix(a,c,1.02)
   moulding(o,'oak',honey,[p,mix(p,q,.25),mix(p,q,.6),q],[0,0,1],[[-.11,-.012],[0,-.03],[.11,-.012],[.11,.012],[0,.03],[-.11,.012]],{up:[e,1,0]})
   o.cord(ringed(mix(a,c,.36),d,.05,.013,4),.013,cream,5)
  }
  const m=o.finish(yard());m.position.set(e*B*.44,H+.42,0);for(const ch of m.children)freezeLocal(ch);m.visible=m.matrixWorldAutoUpdate=false;root.add(m);oars.push(m)
 }
 // The rudder, hung on iron pintles, and its tiller head under the counter.
 const rudder=new T.Group(),r=new Mason()
 // Oak staves housed in a thicker leading post. Their trailing edges
 // follow a swept line and the ironwork turns on the same helm axis.
 const cap=min(.93*H,cabinOf(s.hull).counter-.54-B*.03),foot=-.89*H
 const reach=v=>.43+.19*min(1,H/2)+.24*sin(v*pi*.91)-.24*v**4
 const bladePoint=(v,u,e)=>[e*(.09-.036*u),lerp(foot,cap,v)-H*.7,.09+u*reach(v)]
 const levels=12
 for(const e of sides){
  for(let j=0;j<4;j++)band(r,'oak',levels,(i,q)=>{
   const u=(j+q)/4
   return [bladePoint(i/levels,u,e),[e,0,.05],i/6,q*.16,j%2?0x885133:dark,q?.72:1]
  })
  for(const v of [.17,.69,.94]){
   const a=bladePoint(v,0,e),d=bladePoint(v,.94,e),y=a[1]
   r.beam('plain',0x544b42,[e*.107,y,0],add(d,[.024*e,0,0]),.133,.039)
   b.beam('plain',iron,[e*.115,y+H*.7-.111,half-.22],[e*.115,y+H*.7-.111,half+.034],.08,.029)
   for(const u of [.1,.46,.78])r.box('plain',0xc49661,...add(bladePoint(v,u,e),[.044*e,-.021,0]),.026,.044,.044)
  }
 }
 for(const v of [.17,.69,.94]){
  const y=bladePoint(v,0,1)[1]
  lathe(r,'plain',iron,0,y,0,[[.069,-.175],[.082,-.068],[.136,-.059],[.136,.061],[.073,.078]],10)
  b.round('plain',0x987040,0,H*.7+y-.157,half+.02,.14,.083,.14,10)
 }
 for(let i=0;i<levels;i++){
  const v=i/levels,t=(i+1)/levels
  r.face('oak',dark,bladePoint(v,1,1),bladePoint(t,1,1),bladePoint(t,1,-1),bladePoint(v,1,-1))
 }
 for(const v of [0,1]){
  const e=v?1:-1
  r.face('oak',oiled,bladePoint(v,0,-e),bladePoint(v,1,-e),bladePoint(v,1,e),bladePoint(v,0,e))
 }
 r.box('oak',dark,0,foot-H*.7,.071,.196,cap-foot,.118)
 const bladeMesh=freezeLocal(r.finish(yard()));rudder.add(bladeMesh);rudder.position.set(0,H*.7,half+.02);root.add(rudder)
 const p=new T.Vector3(),q=new T.Vector3()
 return {helm,wheel,glow,swing,update(s,t,dt,far,day,list,worldTime){
  swing.rotation.x=damp(swing.rotation.x,-root.rotation.x*.86,4,dt)
  swing.rotation.z=damp(swing.rotation.z,-root.rotation.z*.86,4,dt)
  wick.visible=!s.unlit&&day<.75
  helm.rotation.z=staff?staffAngle(s.rudder):-s.rudder*1.07;rudder.rotation.y=s.rudder*.51
  card.visible=card.matrixWorldAutoUpdate=far<45
  if(card.visible)point.rotation.y=s.yaw+.018*sin(t*2.31)
  hook.rotation.z=damp(hook.rotation.z,-root.rotation.z*.72,3.5,dt)
  hook.rotation.x=damp(hook.rotation.x,-root.rotation.x*.72,3.5,dt)
  hook.position.y=damp(hook.position.y,s.anchor&&!s.yard?-2.6-1.7*f:stowed,2.2,dt)
  cable(p.set(hook.position.x,ay+.02,az),q.set(hook.position.x,hook.position.y+1.64*.82*f,az))
  sweeps?.(s,worldTime,list)
  const row=!!s.oars
  oars.forEach((o,i)=>{o.visible=o.matrixWorldAutoUpdate=row;if(!row)return;const e=i?1:-1
   o.rotation.y=sin(t*3.9)*e*.43*s.oars;o.rotation.z=cos(t*3.9)*e*.169})
 }}
}

function nameboard(root,b,s,k,back){
 const {H,L,B,floorY,sheer}=k,w=k.width(1)*1.15,h=.2+B*.03,y=cabinOf(s.hull).counter-.24-h/2,z=k.half+.07
 const c=document.createElement('canvas');c.width=1024;c.height=128
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.55,metalness:.1,name:'Ship · name'}))
 m.position.set(0,y,z+.03);m.receiveShadow=true;m.matrixAutoUpdate=false;m.updateMatrix();root.add(m)
 if(s.hull==='frigate'){
  const d=cabinOf(s.hull),name=m.clone()
  name.scale.set(1.43/w,.171/h,1);name.position.set(d.x,d.sill+2.21,d.z-.232)
  name.rotation.y=pi;name.updateMatrix();root.add(name)
 }
 const trim=liveries[s.fit.paint][2],loop=[[-w/2,y-h/2,z+.02],[w/2,y-h/2,z+.02],[w/2,y+h/2,z+.02],[-w/2,y+h/2,z+.02]]
 for(let i=0;i<4;i++)moulding(b,'gilt',trim,[loop[i],loop[(i+1)%4]],[0,0,1],scale(bead,.8),{up:i%2?X:Y1})
 let now
 return {material:m.material,name(name){
  if(name===now)return
  now=name
  const g=c.getContext('2d'),W=1024
  g.fillStyle='#2a1b14';g.fillRect(0,0,W,128)
  for(let i=0;i<120;i++){g.fillStyle=`rgba(${i%2?'90,60,40':'10,6,4'},.16)`;g.fillRect(0,i*1.07,W,.7)}
  g.font='bold 84px Cinzel, Georgia, serif';g.textAlign='center';g.textBaseline='middle'
  if('letterSpacing' in g)g.letterSpacing='10px'
  const text=name.toUpperCase()
  g.fillStyle='#0d0805';g.fillText(text,W/2+3,72,W-130)
  const leaf=g.createLinearGradient(0,26,0,104);leaf.addColorStop(0,'#fbe0a0');leaf.addColorStop(.5,'#d9a34c');leaf.addColorStop(1,'#8f5f24')
  g.fillStyle=leaf;g.fillText(text,W/2,69,W-130)
  for(const x of [40,W-40]){g.beginPath();for(let i=0;i<8;i++){const a=i*pi/4,r=i%2?8:22;g.lineTo(x+cos(a)*r,66+sin(a)*r)}g.fill()}
  map.needsUpdate=true
 }}
}

// --- People -------------------------------------------------------------------
export function helmPoint(k,hull){
 if(k.oared)return [0,k.floorY+.12,k.L*.265,true]
 const staff=hull==='swift'||hull==='mackinaw'
 // The socket and the compass beside it must clear the companion hood.
 if(staff){
  const {z,run}=cabinOf(hull)
  return [0,k.floorY+.17,z+run+.4,true]
 }
 return [0,k.floorY+1.1,k.L*.38+.09,false]
}
// Where the captain's eye is, standing behind the wheel.
export function lookout(h,hull){
 const {floorY}=form(hull),wheel=helmPoint({L:h.L,floorY,oared:h.oared},hull)
 return [0,floorY+1.66,wheel[2]+.47]
}
// The player's own gloves on the rim, for the view from behind the wheel, and
// the arms that belong to them: a cuff, an elbow that hangs, and a shoulder
// just out of sight.
export function wheelGrip(g,heel,shoulder,e,rudder,wheel,eye){
 const a=clamp(-rudder*.85,-.75,.75)+(e>0?.86:pi-.86),q=wheel[3]?staffAngle(rudder):e>0?a:a-pi
 const [x,y]=wheel[3]?staffGrip(q,e):[cos(a)*.365,sin(a)*.365]
 g.position.set(wheel[0]+x,wheel[1]+y,wheel[2]+.01)
 g.rotation.set(0,0,q)
 heel.set(.002*e*cos(q)+.08*sin(q),.002*e*sin(q)-.08*cos(q),.027).add(g.position)
 shoulder.set(eye[0]+e*.23,eye[1]-.3,eye[2]+.04)
}
function gauntlets(root,wheel,eye){
 const long=.66,cut=.3
 const pair=sides.map(e=>{
  const g=new T.Group(),hand=single('glove',{close:true}),fore=single('sleeve',{close:true,own:true}),upper=single('sleeve',{close:true,above:cut,own:true})
  freezeLocal(hand);g.add(hand);if(e<0)g.scale.x=-1
  root.add(g,fore,upper);g.visible=fore.visible=upper.visible=g.matrixWorldAutoUpdate=fore.matrixWorldAutoUpdate=upper.matrixWorldAutoUpdate=false
  return {g,fore,upper}
 })
 const heel=new T.Vector3(),shoulder=new T.Vector3(),elbow=new T.Vector3(),way=new T.Vector3(),sag=new T.Vector3(),across=new T.Vector3(),out=new T.Vector3(),frame=new T.Matrix4()
 const lay=(m,from,to,wide,high)=>{
  way.subVectors(to,from);const d=way.length();way.divideScalar(d)
  across.set(way.y,-way.x,0).normalize();out.crossVectors(across,way)
  m.quaternion.setFromRotationMatrix(frame.makeBasis(across,way,out));m.scale.set(wide,high,wide);return d
 }
 return (s,on)=>pair.forEach(({g,fore,upper},i)=>{
  g.visible=fore.visible=upper.visible=g.matrixWorldAutoUpdate=fore.matrixWorldAutoUpdate=upper.matrixWorldAutoUpdate=on
  if(!on)return
  const e=i?1:-1
  wheelGrip(g,heel,shoulder,e,s.rudder,wheel,eye)
  // Stand close enough to grip even the lowest spoke with a bent elbow.
  way.subVectors(shoulder,heel);const d=way.length(),bone=.33,h=Math.sqrt(max(0,bone*bone-d*d/4))
  way.divideScalar(d);sag.set(e*.55,-1,0);sag.addScaledVector(way,-sag.dot(way)).normalize()
  elbow.copy(heel).addScaledVector(way,d/2).addScaledVector(sag,h)
  fore.position.copy(heel);lay(fore,heel,elbow,1,bone*1.05/long)
  const u=bone*1.16/(long-cut);lay(upper,elbow,shoulder,1.08,u);upper.position.copy(elbow).addScaledVector(way,-cut*u-.05)
 })
}

// A rock in the bow, a little to the left, where it can see where it is going.
function crewman(root,b,s,k){
 const shape={wilson:[1,1,1,0],prudence:[1.35,.52,1.05,.7],dominic:[1.9,1.75,1.8,2.2]}[s.mascot]
 if(!shape||!has('wilson'))return
 const [w,h,d,turn]=shape,u=-.83,x=-(k.width(u)-.44),z=u*k.half,y=k.sheer(u)+k.wall(u)-.13,m=single('wilson')
 // A shelf of its own under the rail, and a turn of rope to keep it there.
 b.box('oak',oiled,x-.02,y-.06,z,.56,.06,.56);b.beam('oak',dark,[x-.24,y-.46,z],[x+.16,y-.05,z],.07,.07)
 b.tube('hemp',cream,Array.from({length:17},(_,i)=>[x+.2*w**.5*sin(i*pi/8),y+.03,z+.22*d**.5*cos(i*pi/8)]),.032,7)
 m.position.set(x,y+.01,z);m.scale.set(w,h,d);m.rotation.y=turn;m.name='Mascot';freezeLocal(m);root.add(m)
}

// The broken lip stands proud of the paint and wales. The shader carries
// the longer splits along the grain, behind these splinters.
let splinters
function shotHole(){
 if(splinters)return splinters
 const b=new Mason()
 const edge=i=>{
  const a=i%24*tau/24,r=.78+hash(i%24,7)*.47
  return [.08,r*cos(a),1.12*r*sin(a)]
 }
 for(let i=0;i<24;i++){
  const a=edge(i),c=edge(i+1),q=hash(i,12)
  b.face('plain',0x0b0806,[0,0,0],a,c)
  const toe=p=>[.14+q*.16,p[1]*1.13,p[2]*1.32]
  b.face('plain',q>.45?0x875032:0x42271c,a,toe(a),toe(c),c)
 }
 // The ball knocks out short ends above and below it, and long
 // slivers either side where the plank has split along its grain.
 for(const e of sides)for(let i=0;i<16;i++){
  const y=(i-7.5)*.135,d=hash(i,e),w=.85+.51*sqrt(1-y*y)
  const z=e*w,l=e*(.15+1.91*d*d),h=.056+.135*hash(i,7)
  const a=[.16,y-e*h,z*.77],c=[.27,y,z],tip=[.11+.26*d,y-.028,z+l]
  b.face('plain',d>.7?0xeec07b:0xad7845,a,c,tip)
  b.face('plain',0x492a1c,c,[.01,y+e*.06,z*.93],tip)
 }
 splinters=b.batches.plain.geometry();splinters.userData.shared=true
 return splinters
}
function shotMatrix(k,side,y,z,size){
 const surface=(h,z)=>{
  let t=z/k.half,p
  for(let i=0;i<3;i++){
   const cap=k.sheer(t),base=k.skinAt(side,t,0)[1]
   p=h>cap?k.outer(side,t,h-cap,.062):k.skinAt(side,t,(h-base)/(cap-base),.062)
   t+=(z-p[2])/k.half
  }
  return new T.Vector3(...p)
 }
 const at=surface(y,z),u=surface(y,z+.02).sub(at).normalize().multiplyScalar(side)
 const n=surface(y+.02,z).sub(at).cross(u).normalize(),v=u.clone().cross(n)
 return new T.Matrix4().makeBasis(n,v,u).scale(new T.Vector3(size,size*(.68+.39*hash(z)),size*(.86+.32*hash(y)))).setPosition(at)
}
function battleDamage(root,k,fore,{z,height,r},cuts,groups,hits,joinery){
 const cut=k.H+(k.masts.length===1?2.68:1.27)
 let stump,shaft,holes,count=0,close=true
 function breakSpar(){
  const foot=new Mason(),top=new Mason()
  foot.tube('oak',oiled,[[0,k.H-.12,z],[0,cut,z]],r*1.35,12)
  for(let i=0;i<12;i++){
   const a=i*tau/12,x=cos(a)*r,d=sin(a)*r
   foot.tube('plain',i%3?honey:oiled,[[x,cut-.09,z+d],[x*1.35,cut+.08+hash(i,23)*.56,z+d*1.35]],u=>r*(.38-.36*u),5)
  }
  top.tube('oak',oiled,[[0,cut,z],[0,height*.72,z],[0,height,z-r*1.4]],u=>r*(1.35-u),12)
  for(const f of [.12,.37,.65])top.round('plain',iron,0,lerp(cut,height,f),z,r*(1.4-f),.085,r*(1.4-f),10)
  root.add(stump=freezeLocal(foot.finish(yard())))
  fore.add(shaft=freezeLocal(top.finish(yard())))
 }
 return (s,now,near)=>{
  const marks=s.hp<k.hp?s.breaches:null,n=marks?.length||0
  if(n&&!holes){
   holes=new T.InstancedMesh(shotHole(),yard().plain,10)
   holes.frustumCulled=holes.matrixAutoUpdate=false
   root.add(holes)
  }
  let balance=0
  for(let i=0;i<n;i++){
   const [side,y,z,r,before]=marks[i],v=hits[i]
   balance+=side
   const size=r*min(1,k.B/5.1)*clamp((before-s.hp)/5,0,1)
   if(v.x===side&&v.y===y&&v.z===z&&v.w===size)continue
   v.set(side,y,z,size)
   holes.setMatrixAt(i,shotMatrix(k,side,y,z,size));holes.instanceMatrix.needsUpdate=true
  }
  if(n!==count){
   for(let i=n;i<count;i++)hits[i].w=0
   holes.count=count=n;holes.visible=n>0
  }
  const side=Math.sign(balance)||(s.id%2?1:-1)
  const age=s.mastAt==null?-1:now-s.mastAt,broken=age>=0
  if(broken!==!!fore.broken||near!==close){
   close=near
   groups.forEach((group,i)=>cuts[i].forEach((end,j)=>{
    const start=i||near?0:joinery[j]||0
    group.children[j].geometry.setDrawRange(start,broken?end-start:Infinity)
   }))
  }
  if(broken!==!!fore.broken){
   if(!stump)breakSpar()
   fore.broken=stump.visible=shaft.visible=broken
   if(!broken){fore.rotation.z=0;fore.position.set(0,0,0);fore.visible=fore.matrixWorldAutoUpdate=true}
  }
  if(broken){
   fore.visible=fore.matrixWorldAutoUpdate=age<4.5
   if(fore.visible){
    const a=1.67*min(1,(age/1.95)**1.9),drift=smoothstep(age,1.18,2.54)
    const fall=s.mastSide||side
    fore.rotation.z=-fall*a
    fore.position.set(fall*(drift*k.B*.65-sin(a)*cut),cut*(1-cos(a))-(cut+.65)*smoothstep(age,1.67,2.86)-k.B*smoothstep(age,2.76,4.5),0)
   }
  }
  return side
 }
}

// --- The ship -------------------------------------------------------------------
// A fleet coming into view shares a single allowance per frame. Never put a
// half-built hull on screen. Its root already follows the ship so the camera
// and anyone standing aboard can use the same coordinates while they wait.
const pending=[]
let building=false
function buildFrame(){
 const until=performance.now()+1.25
 try{
  do{
   const job=pending.shift()
   if(!job.advance())pending.unshift(job)
  }while(pending.length&&performance.now()<until)
 }finally{
  if(pending.length)requestAnimationFrame(buildFrame)
  else building=false
 }
}
export function buildShip(s,detail=true,lamps,ready){
 if(s.hunt==='bellows'&&!s.post&&!s.warrant)prepareRoost()
 const job=keel({...s,fit:{...s.fit}},detail,lamps,ready)
 if(!building){building=true;requestAnimationFrame(buildFrame)}
 if(detail)pending.unshift(job)
 else pending.push(job)
 return job.ship
}
// Still pictures and the isolated renderer checks need the complete model.
export function model(s,detail=true,lamps){
 const job=keel(s,detail,lamps)
 while(!job.advance()){}
 job.ship.root.visible=true
 return job.ship
}
function keel(s,detail,lamps,ready){
 const root=new T.Group(),own=[],sheets=[]
 root.visible=false
 // Even at anchor her halos travel. The shore map would bake all of
 // them into the water and light the boards twice when she gets under way.
 root.userData.adrift=true
 const steps=construction(root,own,sheets,s,detail,lamps)
 let gone=false
 const ship={root,kick(){},lower(){},
  update(q){
   root.visible=false
   root.position.set(q.x||0,0,q.z||0);root.rotation.y=-q.yaw||0
  },
  dispose(){
   gone=true
   root.traverse(o=>{
    if(o.isSkinnedMesh)o.skeleton.dispose()
    else if(o.isInstancedMesh)o.dispose()
    else if(o.geometry&&!o.isGoods&&!o.geometry.userData.shared)o.geometry.dispose()
   })
   root.traverse(o=>{if(o.release&&!o.isGoods)o.release()})
   for(const m of sheets){m.map.dispose();m.dispose()}
   for(const m of own)m.dispose()
   root.removeFromParent()
  }
 }
 return {ship,advance(){
  if(gone)return true
  const next=steps.next()
  if(!next.done)return false
  Object.assign(ship,next.value)
  ready?.(ship)
  return true
 }}
}
// Cut the dugout from a single flared shell. The skiff has overlapping
// strakes and a transom, the raft has individual trunks and a bound wale.
function pullingBoat(root,b,s,k,palette){
 const {B,H,half,width}=k,[,paint,trim]=liveries[s.fit.paint],raft=s.hull==='raft'
 const square=s.hull==='skiff',heavy=s.hull==='canoe'
 const rim=t=>H+.23+(square?.16:heavy?.67:.53)*t**4
 const edge=(side,t,u)=>[side*width(t)*(.65+.35*u),H-.58+u*(rim(t)-H+.58),half*t]
 const sample=fn=>Array.from({length:41},(_,i)=>fn(i/20-1))
 if(raft){
  for(let j=-5;j<=5;j++){
   const x=j*.305,d=half-.07*cos(j*7)
   b.tube('hull',grain[j+5>>2],[[x,H-.17,-d],[x,H-.17,d]],.163,12)
   for(const e of sides)for(let i=0;i<12;i++){
    const p=a=>[x+.16*cos(a*tau/12),H-.17+.16*sin(a*tau/12),d*e]
    b.face('oak',honey,[x,H-.17,d*e],p(i),p(i+e))
   }
  }
  for(const z of [-2.6,0,2.6]){
   b.beam('oak',dark,[-1.7,H+.06,z],[1.7,H+.06,z],.14)
   for(let j=-5;j<=5;j++)for(let n=0;n<3;n++){
    const x=j*.305+.052*(n-1)
    b.cord([[x,H-.24,z-.17],[x,H+.15,z-.07],[x,H+.15,z+.07],[x,H-.24,z+.17]],.022,honey)
   }
  }
 }else{
  for(const e of sides){
   const lip=sample(t=>edge(e,t,1))
   b.tube('oak',dark,lip,.072,9)
   b.tube('oak',trim,sample(t=>edge(e,t,.84)),.031,7)
   for(let j=0;j<6;j++){
    const a=sample(t=>edge(e,t,j/6)),v=sample(t=>edge(e,t,(j+1)/6))
    for(let i=0;i<40;i++){
     const pts=[a[i],v[i],v[i+1],a[i+1]]
     if(e<0)pts.reverse()
     b.face('hull',j>=4?paint:grain[j],...pts)
     b.face('oak',j>=5?trim:grain[j],...pts.reverse())
    }
    if(square)b.tube('oak',dark,a,.016)
   }
   for(let i=-8;i<=8;i+=2){
    const t=i/10
    b.beam('oak',dark,[e*width(t)*.78,H,t*half],edge(e,t,1),.065)
   }
  }
  for(const e of sides){
   const cap=[edge(-1,e,0),edge(1,e,0),edge(1,e,1),edge(-1,e,1)]
   b.face('oak',paint,...cap);b.face('oak',dark,...cap.reverse())
  }
  for(let i=-10;i<10;i++){
   const p=(j,e)=>[e*width(j/10)*.92,H+.01,half*j/10]
   b.face('deck',grain[(i+10)%5],p(i,-1),p(i+1,-1),p(i+1,1),p(i,1))
  }
  for(const t of [-.68,.68]){
   const w=width(t)*.98
   b.beam('oak',honey,[-w,H+.21,t*half],[w,H+.21,t*half],.1,.21)
  }
 }
 // Even the raft can take a shoe. Strap the head to two logs or
 // carry it under the stem of the canoe.
 if(s.fit.frame==='beak'){
  const y=raft?H-.16:H+.09
  castRam(b,[0,y,-half+.6],[0,y+.045,-half-.9],.24)
  for(const e of sides)b.beam('brass',brass,[e*.36,H,-half+.52],[e*.14,y,-half-.29],.059,.08)
 }
 if(s.fit.frame==='iron'||s.fit.frame==='reedbark'){
  const metal=s.fit.frame==='iron',material=metal?'plain':'oak'
  for(const e of sides){
   const at=(t,j)=>raft?[e*1.687,H-.24+j*.077,t*half]:edge(e,t,.54+j*.121).map((v,i)=>i?v:v+e*.04)
   for(let j=0;j<3;j++)b.tube(material,metal?iron:j%2?0x908638:0xc6af60,sample(t=>at(t,j)),metal?.061:.046,8)
   for(let i=-6;i<=6;i++)b.tube(metal?'brass':'hemp',metal?brass:cream,[0,1,2].map(j=>add(at(i*.15,j),[e*.056,0,0])),.021,6)
  }
 }
 let ship,watch
 const wheel=[0,H+.12,half*.53,true],oars=[]
 const handle=new Mason()
 handle.tube('oak',honey,[[0,0,0],[0,1.15,0]],.052)
 handle.tube('oak',honey,[[-.29,1.12,0],[.29,1.12,0]],.04)
 for(const e of sides)handle.tube('plain',trim,[[.24*e,1.12,0],[.27*e,1.12,0]],.046)
 const staff=handle.finish(palette)
 staff.position.set(...wheel.slice(0,3));root.add(staff)
 for(const [i,seat] of watches(s.hull).entries())for(const e of sides){
  const a=new Mason(),x=e*(B*.48),y=H+.53,z=seat.path[0].z+.39
  const reach=B*.48-.23
  a.tube('oak',honey,[[-e*(reach+.1),0,0],[e*1.88,0,0]],.043)
  a.beam('oak',paint,[e*1.32,0,0],[e*2.09,0,0],.21,.06)
  a.beam('oak',trim,[e*1.94,0,0],[e*2,0,0],.22,.065)
  b.tube('plain',iron,[[x-.07,y-.08,z],[x-.07,y+.07,z],[x+.07,y+.07,z],[x+.07,y-.08,z]],.022)
  b.tube('oak',dark,[[x,H+.2,z],[x,y-.06,z]],.052,7)
  const m=a.finish(palette),pin=new T.Vector3(x,y,z)
  m.children[0].onBeforeRender=()=>{
   if(pull(watch,ship,i,e,pin,reach,m,root))m.updateMatrixWorld(true)
  }
  m.position.copy(pin);root.add(m);oars.push({m,e,i,pin,reach})
 }
 carry(root,B+2,H+2,half+1,-1)
 const crew=company(root,s,k,{},true,wheel)
 return {spot:crew.spot,stand:crew.stand,veil(){},struck(){},
  update(q,t,dt,wave,aim,helm,day,worldTime=t,list){
   const motion=ride(wave,q.x,q.z,q.yaw,k.L,k.B,t)
   root.visible=true
   root.position.set(q.x,motion.y-(q.hp<=0?clamp((worldTime-q.lost)/sinkingTime,0,1)*3:0),q.z)
   root.rotation.set(motion.pitch,-q.yaw,q.heel*.42+motion.roll,'YXZ')
   if(q.winterCamp&&q.hp>0){
    root.position.y=-(q.winterCamp.sink||0)
    root.rotation.set(0,-q.yaw,0,'YXZ')
   }
   staff.rotation.z=staffAngle(q.rudder||0)
   ship=q;watch=list
   const stroke=clamp(abs(q.speed)/3,0,1)
   for(const {m,e,i,pin,reach} of oars){
    m.visible=!q.winterCamp
    if(!m.visible)continue
    if(!pull(list,q,i,e,pin,reach,m)){
     m.position.copy(pin)
     m.rotation.set(0,e*sin(worldTime*tau/2.7)*stroke*.31,-e*(.31+stroke*.19*cos(worldTime*tau/2.7)),'YXZ')
    }
   }
   crew.update(q,worldTime,dt,root.rotation.z,helm,away(q.x,0,q.z),list,true,day,[])
  }}
}

// The same stitched balloon, spread along a spine of relic bone.
// Hoop, bridle and letter all take their radius at the same station.
// Riveted armour over the lift cells. Keep the packet's full hull, stays,
// screws, gallery and machinery inside the war fittings.
function siegeFit(root,b,at,palette,own){
 const plate=0x38434a,rib=0x171f27,brim=0x967450
 for(let j=-6;j<6;j++)for(let i=0;i<24;i++){
  const p=(a,z)=>at(4.5*(j+z),tau*(i+a)/24,.082)
  const tone=[0x434d53,plate,0x343b42,0x555957,0x4a5152][(i*7+j*3+18)%5]
  for(let n=0;n<4;n++)b.face('gilt',tone,p(0,n/4),p(1,n/4),p(1,(n+1)/4),p(0,(n+1)/4))
  if(i%2===0)b.tube('plain',rib,[p(0,0),p(0,.5),p(0,1)],.092,5)
  if(j===-4||j===3||j===-1||j===0){
   const q=(a,z)=>at(4.5*j+z,tau*(i+a)/24,.26)
   b.face('plain',rib,q(0,-.31),q(1,-.31),q(1,.31),q(0,.31))
   b.tube('gilt',brim,[q(0,.32),q(1,.32)],.061,6)
   for(const k of [0,.5])b.tube('gilt',brim,[q(k,0),at(4.5*j,tau*(i+k)/24,.44)],.103,6)
  }
 }
 const gates=[],heat=[],cable=new Mason()
 // The lower cradle is slung from four pairs of iron knees. The ramps
 // turn about their outboard edges and meet beneath the last slip.
 for(const e of sides){
  const wall=(x,h,z)=>[e*x,h,z]
  for(let i=-4;i<=4;i++){
   const z=i*2.5
   b.tube('gilt',plate,[wall(2.6,1.3,z),wall(4.2,-1.3,z),wall(3.5,-3.2,z)],.28,7)
   if(i<4){
    b.face('plain',i%2?plate:rib,wall(4.16,-1,z),wall(3.45,-3.1,z),wall(3.45,-3.1,z+2.5),wall(4.16,-1,z+2.5))
    b.box('plain',rib,e*3.65,-3.1,z+1.25,.26,.26,2.47)
    for(let j=0;j<3;j++)b.box('gilt',brim,3.99*e,-1.71,z+.6+j*.63,.16,.34,.31)
   }
  }
  for(const z of [-10,10]){
   b.tube('gilt',rib,[wall(3.5,-3,z),wall(0,-2.3,z+Math.sign(z)*3),wall(0,.4,z+Math.sign(z)*4)],.26,6)
   b.face('plain',plate,wall(3.5,-3,z),wall(0,-2.3,z+Math.sign(z)*3),wall(0,.4,z+Math.sign(z)*4),wall(4.2,-1,z))
  }
  const leaf=new Mason()
  for(let i=0;i<16;i++){
   leaf.box('plain',i%2?plate:rib,-e*1.74,-.1,-9.375+i*1.25,3.48,.19,1.24)
   leaf.beam('gilt',brim,[0,-.24,-10+i*1.25],[-e*3.47,-.24,-10+i*1.25],.09)
  }
  leaf.box('gilt',brim,-e*3.42,-.34,0,.17,.21,20)
  const gate=leaf.finish(palette)
  gate.position.set(e*3.51,-3,0);root.add(gate);gates.push([gate,e])
  // The fire is visible between the bars, even from below the keel.
  const throat=new Mason(),ember=glazing({name:'Ship · firebox',color:0x75220d,emissive:0xff3a08})
  own.push(ember)
  for(let i=0;i<7;i++){
   const z=3.1+i*.63
   throat.tube('coals',0xff8844,[wall(3.96,-2.6,z),wall(4.48,-1.03,z)],.24,7)
  }
  b.tube('gilt',rib,[wall(4.55,-.83,2.3),wall(4.55,-.83,7.6)],.22,7)
  b.tube('gilt',rib,[wall(3.97,-2.75,2.3),wall(3.97,-2.75,7.6)],.23,7)
  throat.box('coals',0xffb15b,e*.53,-2.78,0,1.06,.12,18)
  root.add(throat.finish({...palette,coals:ember}));heat.push(ember)
 }
 for(let i=0;i<24;i++){
  const m=cable.at(0,-i*.7,0,i*pi/2)
  m.tube('gilt',0x65625a,Array.from({length:13},(_,n)=>[.29*sin(n*pi/6),.55*cos(n*pi/6),0]),.1,6)
 }
 const chain=cable.finish(palette);root.add(chain)
 return age=>{
  const up=smoothstep(age,0,7)
  chain.position.set(-.55,-2.85+17*up,2);chain.visible=age<7
  chain.rotation.z=.06*sin(age*.91);chain.rotation.x=.14*(1-up)
  for(const [o,e] of gates)o.rotation.z=e*(1-smoothstep(age,6,12))*1.13
  heat.forEach((m,i)=>m.emissiveIntensity=(2.7+.2*sin(age*9+i))*(1-.94*smoothstep(age,10+i*3,14+i*3)))
 }
}

function skyRig(root,b,k,palette,own,lights,siege){
 const bag=envelope('runed'),Y=18,ivory=siege?0x4f4840:0xf2deb3,steel=0x263641
 bag.position.set(0,Y,27);bag.rotation.x=-pi/2;bag.castShadow=true
 root.add(bag);own.push(bag.material)
 const at=(z,a,pad=.14)=>[cos(a)*(relicRadius(z)+pad),Y+sin(a)*(relicRadius(z)+pad),z]
 for(let i=-5;i<=5;i++){
  const z=i*4.5
  b.tube('plain',steel,Array.from({length:41},(_,j)=>at(z,j*tau/40)),.235,8)
  b.tube('gilt',brass,Array.from({length:41},(_,j)=>at(z,j*tau/40,.34)),.085,6)
 }
 for(let i=0;i<10;i++)b.tube('oak',ivory,Array.from({length:37},(_,j)=>at(1.5*j-27,i*tau/10)),.11,7)
 const ramps=siege&&siegeFit(root,b,at,palette,own)
 if(siege)bag.material.color.setHex(0x22282d)
 const runes=new Mason(),propellers=[]
 // The boiler casing can be seen through the open gallery. Keep the
 // grate on the same axis and inside the same bore as the real firebox.
 const {z:centre,r:reach,bore}=machinery(k.h)
 const furnace=centre-reach*.58
 for(const e of sides){
  for(let j=0;j<7;j++){
   const a=(j-3)*.33
   const u=e*(bore+.014)*cos(a),v=furnace+bore*sin(a)
   runes.tube('coals',0xffb53a,[[u,k.H+.39,v],[u,k.H+1.17,v]],.042,7)
  }
  // Keel shoes, lower gallery ports and an iron sheer strake.
  const shoe=[]
  for(let j=-12;j<=12;j++){
   const t=j/13
   shoe.push(k.skinAt(e,t,.12,.08))
   if(j%2||abs(j)>9)continue
   const q=k.skinAt(e,t,.675,.17)
   const m=b.at(...q,e*pi/2)
   m.tube('brass',brass,[[0,0,-.23],[0,0,.13]],.328,16)
   m.tube('cabin',0xffbd69,[[0,0,.13],[0,0,.17]],.26,16)
   m.beam('plain',steel,[-.28,0,.18],[.28,0,.18],.046)
   m.beam('plain',steel,[0,-.28,.18],[0,.28,.18],.046)
  }
  b.tube('plain',steel,shoe,.23,10)
  for(let i=-3;i<=3;i++){
   const z=i*4.5,x=e*k.width(z/k.half),y=k.sheer(z/k.half)+.45
   const foot=at(z,e>0?-.64:pi+.64)
   for(const a of sides)b.cord([[x,y,z+a*.72],foot],.071,tarred,7)
   b.tube('brass',brass,[[x,y-.27,z],[x,y+.57,z]],.115,9)
   if(abs(z)>12){
    const tank=b.at(x+e*.24,y-.54,z)
    tank.round('plain',0x426969,0,0,0,.38,.91,.38,12)
    for(const t of [.06,.41,.8])tank.round('brass',brass,0,t,0,.405,.076,.405,12)
   }
   const mark=(a,d)=>at(z+2.25+d,e>0?a:pi-a,.32)
   runes.tube('lit',0x62edff,[mark(-.26,0),mark(.25,0),mark(.06,1.12),mark(-.07,-1.1),mark(-.23,0)],.102,7)
  }
  // Fins are stitched over bent spars, with a fork between the vanes.
  for(const u of sides){
   const a=[e*3,Y+u*2,14],c=[e*4,Y+u*8.5,27],d=[e*2,Y+u*1,24],q=[e*4,Y+u*5.6,26]
   for(const face of [[a,c,q],[a,q,d]]){
    b.face('canvas',0x164653,...face);b.face('canvas',0x164653,...face.reverse())
   }
   b.tube('gilt',brass,[a,c,q,d],.14,8)
  }
  const x=e*5.8,y=7.2,z=10.8
  for(const d of sides)b.tube('plain',steel,[[e*2.8,2.5,z+d*2],[x,y,z]],.19,9)
  b.tube('brass',brass,[[x,y,z-1.4],[x,y,z+.54]],.55,14)
  const prop=new Mason()
  for(let j=0;j<3;j++){
   const a=tau*j/3
   const blade=(u,v)=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a),v*.52]
   for(let i=0;i<10;i++){
    const p=(f,h)=>blade(.18+f*3.2,.54*f*f+h*(.12+.4*sin(pi*f)**.5))
    const q=[p(i/10,-1),p((i+1)/10,-1),p((i+1)/10,1),p(i/10,1)]
    prop.face('oak',i===8?ivory:dark,...q);prop.face('oak',i===8?ivory:honey,...q.reverse())
   }
  }
  prop.tube('brass',brass,[[0,0,-.21],[0,0,.32]],.46,14)
  const wheel=prop.finish(palette);root.add(wheel);wheel.position.set(x,y,z+.74)
  propellers.push(wheel)
  lights.push(['halo',e*1.53,k.H+.97,0,3.7])
 }
 const rune=glazing({name:'Ship · lift',color:0x395151,emissive:0x25dcff})
 const coals=glazing({name:'Ship · firebox',color:0xaa3511,emissive:0xff6f1a})
 own.push(rune,coals)
 root.add(freezeLocal(runes.finish({...palette,lit:rune,coals})))
 return (s,t,dt)=>{
  const work=clamp(abs(s.speed)/12+(s.ballast?.7:0),0,1)
  const power=clamp((s.lift||0)/8+(s.ballast?.26:0),0,1)
  coals.emissiveIntensity=s.unlit?0:1.6+work+.25*sin(t*9)
  if(ramps)ramps(s.passageTime||0)
  rune.emissiveIntensity=siege?.04:.015+power*(2.3+.46*sin(t*2))
  bag.material.emissiveIntensity=.04+.12*power
  for(const [i,o] of propellers.entries())o.rotation.z+=(i?1:-1)*dt*(work*2.15+power*.56)
 }
}

function* construction(root,own,sheets,s,detail,lamps){
 const k=lines(s),palette={...yard()},hurt={value:0},shots={value:Array.from({length:10},()=>new T.Vector4(0,0,0,0))}
 root.name='Ship · '+(s.name||s.hull)
 for(const name of ['hull','deck','oak'])own.push(palette[name]=scarred(palette[name],hurt,name==='hull',shots))
 const timber=tiers[k.wood]?.wood,metal=tiers[k.metal]?.metal
 if(timber)for(const m of [palette.hull,palette.deck,palette.oak]){
  m.color.lerp(new T.Color(timber.colour),.29)
  m.roughness=timber.roughness
 }
 if(metal){
  const m=palette.gilt=palette.gilt.clone()
  m.color.lerp(new T.Color(metal.colour),.62)
  m.roughness=metal.roughness;own.push(m)
 }
 const spray={wet:0}
 wetBoards(palette.deck,spray,k.half)
 palette.hull.userData.gang=k.gang
 snowOn(palette.deck,false,'deck')
 // Candles behind the cabin glass once the light goes.
 const cabin=palette.cabin=glazing({name:'Ship · cabin',color:0x4a5658,emissive:0xff9a45,quarries:[3.3,2.9]})
 const panes=palette.glass=palette.glass.clone()
 panes.emissive.setHex(0xffa04e)
 if(deckLoads(s)){
  panes.color.multiplyScalar(.32)
  panes.envMapIntensity*=.34
  cabin.color.multiplyScalar(.52)
 }
 own.push(cabin,panes)
 const b=new Mason(),fine=new Mason(),lights=[]
 // Build the close joinery first in the same batches. At a distance
 // skip that prefix. A broken mast still cuts the other end of each.
 const joinery=k.oared?[]:quarters(b,k,s)
 yield
 if(s.id>0||s.yard){
  deckStores(b,k,s.fit.hold)
  if(s.yard){
   const {x,y,z}=railShelf(k,-1)
   root.userData.holdPin=[x,y+.21,z]
  }
 }else watchStores(fine,k,s)
 const turnkey=(s.relics||s.hunt)?prizeRig(b,k,s,lights,root,palette,fine,own):null
 const wick=root.userData.wick&&new T.Vector3()
 const lightCage=(ship,day)=>{
  if(!wick||ship.unlit||day>=.86||!lamps)return
  root.localToWorld(wick.set(...root.userData.wick))
  lamps.move(wick.x,wick.y,wick.z,2.65*(1-day),.8)
 }
 yield
 if(k.oared){
  const boat=pullingBoat(root,b,s,k,palette)
  const fit=deckFittings(root,s.hull,palette),move=boat.update
  const flame=wick&&burning(lights)
  if(flame)root.add(flame)
  boat.update=(q,...args)=>{
   fit(q,away(q.x,0,q.z),args[0],args[1]);move(q,...args)
   if(flame){
    const day=args[5]??1
    flame.visible=!q.unlit&&day<.75
    panes.emissiveIntensity=q.unlit?0:max(0,.64-day)*2.2
    lightCage(q,day)
   }
  }
  if(s.id>0){
   const update=boat.update
   let tent
   boat.update=(q,t,dt,wave,aim,helm,day=1,time,list)=>{
    update(q,t,dt,wave,aim,helm,day,time,list)
    if(!tent&&(q.freezeWatch||q.winterCamp)){
     const cover=canvasFor(q,true,512)
     sheets.push(cover)
     tent=deckTent(root,k,palette,cover,lamps)
    }
    tent?.(q,t,day)
   }
  }
  root.add(freezeLocal(b.finish(palette)))
  return boat
 }
 const {ports,back}=yield* planking(b,s,k)
 yield
 const deck=yield* decks(b,s,k,ports)
 yield
 bow(b,fine,s,k)
 yield
 if(s.hunt)prizeCargo(b,s)
 if(s.hunt==='warden'&&!s.post)boardLights(b,k,cabinOf(s.hull).lights)
 const fitDeck=deckFittings(root,s.hull,palette)
 const room=yield* shipCabin(root,b,s,palette,lights)
 yield
 const lower=companionway(root,b,s,palette,deck.deck)
 // The hull uses rake to choose its lee fins. Only the spars lean here.
 const rigLines=s.hunt==='queen'?{...k,rake:.112}:s.hunt==='needle'?{...k,rake:.119}:k
 const made=k.masts.map((m,i)=>{
  const q=sailPlan(s,k,i)
  if(s.hunt==='queen')crowSpar(q,i)
  if(s.hunt==='needle')runnerSpar(q,i)
  if(q.width&&(!i||!spars(s.hull)[0].width))q.forestay=[[0,q.height*.97,q.z+(rigLines.rake||0)*(q.height*.97-k.H)-q.r*1.4],s.hull==='crown'||k.enemy?bowsprit(k.h).tip:[0,k.sheer(-1)+k.wall(-1),-k.half]]
  return q
 })
 const linesPool=tetherPool(root)
 yield
 const lift=k.h.airship?skyRig(root,b,k,palette,own,lights,s.siege):null
 const works=k.h.steam?yield* steamworks(root,b,k,liveries[s.fit.paint],deck,lights,linesPool.add):null,stow=deck.hold&&openHold(root,b,k,deck.hold,s.hunt==='gold'&&!s.post)
 yield
 if(s.raidFit)raider(b,s,k,deck,lights)
 yield
 const guns=armament(root,b,s,k,palette.gilt,palette)
 const trays=(s.id>0||s.yard)&&readyShot(root,b,k,palette)
 yield
 const gear=yield* fitout(root,b,fine,s,k,deck,lights,linesPool.add)
 let cut
 const jolly=carriesBoat(s.hull)&&shipBoat(root,b,k,deck,palette,linesPool.add)
 yield
 const plate=nameboard(root,b,s,k,back)
 own.push(plate.material.map,plate.material)
 while(!woven.map){loom.next();yield}
 const size=detail?1024:512
 yield
 for(const badge of [true,false]){
  const map=yield* sew(s,badge,size)
  sheets.push(canvasFor(s,badge,size,map))
  yield
 }
 let thin=0,tent
 const sail=yield* rigging(root,b,s,rigLines,made,...sheets,detail,linesPool.add,own)
 linesPool.finish()
 crewman(root,b,s,k)
 yield
 const cuts=yield* standing(b,fine,s,rigLines,made)
 yield
 const hull=freezeLocal(b.finish(palette));root.add(hull)
 const eye=new T.Vector3(),plan=cabinOf(s.hull),opacity=panes.opacity
 let inside=false
 hull.children[0].onBeforeRender=(renderer,scene,camera)=>{
  if(!camera.isPerspectiveCamera)return
  root.worldToLocal(eye.setFromMatrixPosition(camera.matrixWorld))
  lower?.observe(eye)
  inside=eye.z>plan.z-.22&&eye.z<plan.end+.23&&abs(eye.x)<k.beam&&eye.y>plan.floor&&eye.y<plan.ceiling+.12
 }
 yield
 const small=freezeLocal(fine.finish(palette));root.add(small)
 const fire=burning(lights);fire.matrixAutoUpdate=false;root.add(fire)
 yield
 const crew=company(root,s,k,deck,detail,gear.wheel),gloves=detail?gauntlets(root,gear.wheel,lookout(k,s.hull)):null
 // The number of Three lights is part of every shader's program key.
 // The lake already has slots for lights that move with a ship.
 let lamp
 const glow=lamps&&new T.Vector3()
 // Below, the lanterns burn day and night: in the stern cabin, and by the engine.
 const below=[[...room.lamp,11],...k.h.plant&&works?[[0,works.lampY,k.h.house.at*k.L-.4,13]]:[]]
 if(detail){lamp=glow?new T.Object3D():new T.PointLight(0xffac5f,0,12+k.L*.26);lamp.position.y=-.35;lamp.updateMatrix();lamp.matrixAutoUpdate=false;gear.swing.add(lamp)}
 // Everything aboard moves with the hull, masts and all.
 const tallest=max(...made.map(q=>q.height))
 carry(root,max(k.B*1.3,tallest*.42)+.6,k.airship?26:tallest+.8,k.airship?31:k.L*.76+.8,-1)
 // A heavy ship takes longer to answer, especially across the beam.
 const weight=clamp(Math.cbrt(k.mass/180),.18,1.25),trim=7.7-3.9*weight
 yield
 const damage=battleDamage(root,k,sail.fore,made[0],cuts,[hull,small],shots.value,joinery)
 let pitch=0,roll=0,heave=0,tears=0,pyre,wash,blow=0,since=9,cast=true,smallCast=true
 return {root,
  kick:guns.kick,
  struck(x,force=1){
   blow=clamp(blow*Math.exp(-since*2.4)*cos(since*7.5)+x*force*.05*(34/(16+k.mass))**.6,-.13,.13);since=0
  },
  veil(k){
   if(!detail||abs(k-thin)<.004)return
   thin=k
   for(const m of sheets)m.userData.veil.value=k>.985?2:k
  },
  // Her colours, from the top of the staff to somebody's arms.
  lower:k=>sail.lower(k),
  spot:id=>crew.spot(id),stand:id=>crew.stand(id),
  update(s,t,dt,wave,aim=null,helm=false,day=1,worldTime=t,list=null,skiffs){
   root.visible=true
   const hit=markedSide(s,worldTime)
   if(hit){
    if(!cut){
     const sign=new Mason()
     for(const e of sides)sign.beam('fire',0xffdc73,[0,-.3,0],[0,.34,e*.41],.099)
     cut=sign.finish(palette);root.add(cut)
    }
    const end=clamp((s.hitZ||0)/k.half,-.95,.95)
    cut.position.set(...k.skinAt(hit,end,.86,.16))
    cut.rotation.y=Math.atan2(k.width(end+.012)-k.width(end-.012),k.half*.024)*hit
   }
   if(cut)cut.visible=!!hit
   if(jolly)jolly(s,worldTime,skiffs)
   const {yaw,x,z}=s,far=away(x,root.position.y+3,z)
   turnkey?.(s,worldTime,far)
   fitDeck(s,far,t,dt);room.update(s,dt,far,t);lower?.update(s,far)
   plate.name(s.name)
   lift?.(s,t,dt)
   for(const m of sheets)m.emissiveIntensity=s.pale?.22*(1-day):.21*day*smoothstep(far,125,410)
   if(!tent&&(s.freezeWatch||s.winterCamp))tent=deckTent(root,k,palette,sheets[0],lamps)
   if(tent&&!s.winterCamp)sheets[0].emissive.setHex(0xffeed2)
   tent?.(s,t,day)
   const burnt=!!(s.scorched||s.fire>0),stage=clamp(floor((100-s.rig)/24)+(burnt?1:0),0,4)*(burnt?-1:1)
   if(stage!==tears){
    sheets.forEach((m,i)=>{m.map.dispose();m.emissiveMap=m.map=cloth(s,!i,size);if(stage)tatter(m.map,abs(stage),abs(s.id)+31*i,burnt)})
    tears=stage
   }
   hurt.value=1-clamp(s.hp/k.hp,0,1)
   // Let somebody at the window see the night outside. Only the
   // observer on the quay sees the glow of the room through the glass.
   if(far>k.half+8)inside=false
   panes.emissiveIntensity=s.unlit||inside?0:max(0,.64-day)*2.2+(s.hunt==='warden'&&!s.post?.36:0)
   panes.opacity=inside?opacity*.43:opacity
   cabin.emissiveIntensity=s.unlit?0:.12+1.5*(1-day)
   small.visible=small.matrixWorldAutoUpdate=far<110
   fire.visible=fire.matrixWorldAutoUpdate=!s.unlit&&day<.75
   const wantCast=far<165
   if(wantCast!==cast){cast=wantCast;smallCast=cast;if(guns.broad)guns.broad.userData.casts=cast;root.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=cast}});crew.resetCast()}
   const wantSmall=cast&&far<55
   if(wantSmall!==smallCast){smallCast=wantSmall;small.traverse(o=>{if(o.isMesh){if(o.userData.casts===undefined)o.userData.casts=o.castShadow;if(o.userData.casts)o.castShadow=smallCast}})}
   // A deck alight: three seats of fire that spread as the hull gives way.
   const sinking=s.lost&&s.hp<=0?clamp((worldTime-s.lost)/sinkingTime,0,1):0
   const heat=min(s.fire||0,9-24*sinking)
   if(heat>0&&!pyre)root.add(pyre=burning([[-.18,-.2,.9,1.5],[.2,.06,1.15,1.9],[-.12,.24,.8,1.3]].flatMap(([x,z,w,h],i)=>
    blaze(x*k.B,deck.deck(x*k.B,z*2)+.05,z*k.L,w*(.7+k.B*.09),h*(.7+k.B*.08),{n:7,depth:1,sparks:true,smoke:1.25,halo:7-i}))))
   if(pyre){
    pyre.visible=pyre.matrixWorldAutoUpdate=heat>0
    pyre.geometry.instanceCount=pyre.geometry.attributes.site.count/3*clamp(ceil(heat/3),1,3)
   }
   const motion=ride(wave,x,z,yaw,k.L,k.B,t)
   const strike=far<125?bowStrike(wave,x,z,yaw,s.speed,k.L,t):0
   spray.wet=max(spray.wet*Math.exp(-dt*.72),strike)
   const near=far<115&&!s.lost&&!s.yard&&!s.anchor
   if(wash||near&&strike>.12){
    const gale=near&&strike>.12?weatherAt(worldTime,x,z).storm:0
    const a=windAt(worldTime).yaw-yaw
    const hit=gale*smoothstep(strike,.12,.78)*(.68-.32*cos(a))
    if(!wash&&hit>.11){
     wash=greenWater(k);root.add(wash.mesh);own.push(wash.mesh.material,wash.sheet.material)
    }
    wash?.update(worldTime,dt,hit,sin(a),day,near)
   }
   pitch=damp(pitch,motion.pitch+abs(s.speed)*.0012,trim,dt)
   const calm=s.mascot==='wilson'?.58:1
   const side=damage(s,worldTime,far<110),water=clamp((s.flood||0)*3/k.hp,0,hurt.value)
   const low=clamp((hurt.value-.36)*1.45+water,0,1)
   roll=damp(roll,s.heel*(.4+.6*calm)+calm*motion.roll*(.87-.38*weight),trim*.92,dt)
   heave=damp(heave,motion.y,trim+1.4,dt)
   const settle=smoothstep(sinking,0,.45),dive=smoothstep(sinking,.26,.79),plunge=smoothstep(sinking,.62,1)
   const depth=k.H*(low*.22+settle*.64+dive*.5)+k.L*(.14*dive+.85*plunge)
   // The Ox takes water forward before the horns surface. No change
   // to the steering or to a boardable, grounded or occupied deck.
   const sound=s.hunt==='ox'&&s.unlit&&s.ruse&&!s.ruse.broken?
    clamp((s.ruse.strike-worldTime)*1.35,0,1)*clamp((worldTime-(s.ruse.openUntil||s.ruse.start))*1.35,0,1):0
   root.position.set(x,(s.lift||0)+(s.lift?0:heave)-depth-sound*(s.winterRun?6.1:2.7),z)
   if(s.steady&&!s.active&&s.port&&!s.yard){
    // A fender takes the inshore shove before the lines check her.
    // Even inside a breakwater a gust catches the bare spars.
    const w=windAt(worldTime),a=w.yaw-yaw
    const gust=clamp((w.speed-4)/6,0,1)*(.45+.65*sin(t*1.32+x)+.38*sin(t*.78+z))/(1+weight)
    const across=max(-.045,.14*Math.tanh(6*roll+2*root.position.y+gust*sin(a)))
    const along=.16*Math.tanh(pitch*9+gust*cos(a))
    root.position.x+=across*cos(yaw)+along*sin(yaw)
    root.position.z+=across*sin(yaw)-along*cos(yaw)
   }
   since+=dt;const shove=since<2.4?blow*Math.exp(-since*2.4)*cos(since*7.5):0
   const inclination=(s.steady?.036:.134)*low+.21*settle+.56*dive+.31*plunge
   root.rotation.set(pitch+.48*dive+.14*plunge,-yaw,roll+shove-side*inclination,'YXZ')
   if(s.winterCamp&&s.hp>0){
    pitch=roll=heave=0
    root.position.set(x,-(s.winterCamp.sink||0),z)
    root.rotation.set(0,-yaw,0,'YXZ')
   }
   if(wick&&far<k.half+12)lightCage(s,day)
   if(lamp)lamp.intensity=s.unlit?0:(.94+.035*sin(t*12)+.027*cos(t*7))*(1-day*.96)*(glow?4.2:22+k.L*1.5)
   if(glow&&(lamp||s.lock&&s.cabinOpen)){
    if(lamp){lamp.getWorldPosition(glow);lamps.move(glow.x,glow.y,glow.z,lamp.intensity,1)}
    if(far<k.half+8&&!s.unlit&&day<.92){
     const lowerY=lower?.visible&&lowerDeck(s.hull)?.y
     const floors=lower?.visible?[s.lowerFurniture]:[s.deckFurniture,s.quarterFurniture,s.furniture]
     for(const pieces of floors)for(const f of pieces||[]){
      const hearth=f.kind==='pot'||f.kind==='kiln'
      if(!hearth&&f.kind!=='lamp'&&f.kind!=='candles'&&f.kind!=='brazen')continue
      const y=lower?.visible?lowerY:pieces===s.furniture?cabinOf(s.hull).floor:pieces===s.quarterFurniture?k.floorY:k.sheer(f.z/k.half)
      root.localToWorld(glow.set(f.x,y+(f.rise||0)+(hearth?.46:f.kind==='lamp'?.79:1),f.z))
      lamps.move(glow.x,glow.y,glow.z,hearth?1.25:(f.kind==='candles'?1.15:2.95)*(1-day),.8)
     }
    }
    if(far<k.half+8&&!s.unlit)for(const [x,y,z,I] of lower?.visible?lower.lamps:below){
     root.localToWorld(glow.set(x,y,z))
     lamps.move(glow.x,glow.y,glow.z,Math.min(I,3.6)*(.95+.04*sin(t*11+z)),.8)
    }
   }
   sail(t,s,s.yard,helm,dt,worldTime);gear.update(s,t,dt,far,day,list,worldTime);works?.update(s,t,dt,far,wave,helm);linesPool.commit();stow?.(s)
   if(trays)trays(s,far)
   train(guns,s,aim,dt)
   crew.update(s,worldTime,dt,root.rotation.z,helm,far,list,cast,day,guns,lower?.visible||false)
   gloves?.(s,s.wheel!==-1&&helm&&(!list||list.steer?.id===list.me))
  }
 }
}
