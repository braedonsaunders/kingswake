// Step 1 building builders for settlements: every type drawn clearly into
// a shared Mason, with furnished insides behind open:true and a cheap far box.
import {sides,oak,iron,brass,tau} from '../portsMason.js'
import {hash} from '../timbers.js'
import {log,cabin,tent,shingles,grey,peeled,sign} from '../backwoods.js'
import {each,boards,roofZ,lean,gallery,frameHouse,shutDoor,sash,trim,barnRed,silver,sawn,white,tarred} from '../wayKit.js'
import {buildingSpec} from '../../shared/settle/kit.js'

const {PI,min,max,abs,round}=Math
const paints=[0xb04c32,0xc7ac79,0xeadfc5,0x7f958c,0x788a9c,0xc9b08e,0x8d523a,0x5f7368]
const roofShades=[
 [0x6e5f50,0x635547,0x7a6a59,0x594c3f],
 [0x5d5750,0x524c46,0x686159,0x49443e],
 [0x7c503c,0x704634,0x895a44,0x653f2f],
 [0x526158,0x48564e,0x5d6e64,0x3f4c45]
]

const pickPaint=(b,seed)=>b.paint??paints[seed%paints.length]
const pickRoof=seed=>roofShades[seed%roofShades.length]

// Cheap distant stand-in for one building (4 draws for a whole village).
export function distantBuilding(b,bldg,y){
 const sp=buildingSpec(bldg),{w,d,h,ridge}=sp,seed=bldg.seed??Math.abs(round(bldg.x*7+bldg.z*13))
 const m=b.at(bldg.x,y,bldg.z,bldg.a||0),X=w/2,Z=d/2
 const wall=sp.canvas?0xd4c8aa:bldg.type==='barn'?0x8a3d2e:bldg.type==='chapel'||bldg.type==='school'?0xefe6d0:pickPaint(bldg,seed)
 if(sp.tower){
  for(const fx of sides)for(const fz of sides)m.box('oak',oak,fx*(X-.18),-.4,fz*(Z-.18),.18,h+.4,.18)
  m.box('oak',grey[1],0,h-.1,0,w,1.15,d)
  m.box('oak',0x5c4f42,0,h+1.9,0,w+.5,.2,d+.5)
  return
 }
 if(sp.canvas){
  const a=[-X,0,Z],c=[X,0,Z],e=[-X,0,-Z],g=[X,0,-Z],r0=[0,h+ridge,Z],r1=[0,h+ridge,-Z]
  m.face('canvas',wall,a,e,r1,r0,.9);m.face('canvas',wall,g,c,r0,r1,.9)
  m.face('canvas',wall,a,c,r0,null,.85);m.face('canvas',wall,g,e,r1,null,.85)
  return
 }
 m.box('plain',wall,0,-.5,0,w,h+.5,d,.85)
 const rcol=pickRoof(seed)[0]
 for(const f of sides){
  const n=m.at(0,0,0,f>0?0:PI)
  n.face('plain',rcol,[-X-.35,h-.1,Z+.35],[X+.35,h-.1,Z+.35],[X+.35,h+ridge,0],[-X-.35,h+ridge,0],.82)
  n.face('plain',wall,[X,h,Z],[X,h,-Z],[X,h+ridge,0],null,.9)
  if(w>3.5)n.panel('lit',0xffcf92,0,min(1.1,h*.4),Z+.02,min(1.1,w*.24),min(1.0,h*.38))
 }
 if(bldg.type==='chapel'){
  m.box('plain',0xefe6d0,0,h+ridge-.2,Z*.55,1.2,2.4,1.2)
  m.round('plain',0x524c46,0,h+ridge+2.2,Z*.55,.7,2.4,.04,8)
 }
}

// Furnish the inside of an open building, keeping the center aisle (|x|<1, z>-.4) clear.
function furnishInside(m,bldg,sp,seed){
 const {w,d,h}=sp,X=w/2,Z=d/2,t=bldg.type
 // Floorboards
 const n=max(8,round(d/.28))
 each(n,i=>m.box('oak',peeled[i%4],0,.02,-Z+(i+.5)*d/n,w-.16,.06,d/n-.012,.76))
 // Warm hanging lantern inside
 m.lamp(0,min(h-.25,2.75),0,.85)
 if(t==='store'||t==='depot'||t==='station'){
  // Counter along back wall + shelves + goods
  m.box('oak',0x6c4829,0,.08,-Z+.9,min(w-1.4,4.4),.88,.65)
  for(const y of [1.4,2.05])m.box('oak',oak,0,y,-Z+.32,min(w-1.2,4.6),.06,.36)
  each(5,i=>m.put(['bottle','jar','basket','cheese','books'][(i+seed)%5],(i-2)*.75,1.46,-Z+.34,i*.4,.8))
  m.put('scale',.8,.96,-Z+.9,0,.85)
  m.put('ledger',-.6,.96,-Z+.92,.1,.9)
  m.put('barrel',-X+.8,.08,-Z+1.2,.2,1)
  m.put('crate',X-.8,.08,-Z+1.1,.15,1)
  m.put('sack',-X+.9,.08,0,.4,1)
 }else if(t==='smithy'){
  // Stone forge at back left, anvil at side, tool rack
  m.box('rock',0x6a6158,-X+1.2,.08,-Z+1.1,1.7,1.0,1.4)
  m.box('rock',0x5a524a,-X+1.2,1.08,-Z+.8,1.1,h+.8,.9)
  m.fire(-X+1.2,1.12,-Z+1.15,.55,.55)
  m.put('anvil',X-1.3,.08,-.4,.3,1)
  m.put('barrel',X-1.1,.08,.9,0,1)
  m.put('hammer',X-1.3,.75,-.4,.2,1)
  m.put('trough',-X+1.1,.08,.8,PI/2,.85)
 }else if(t==='inn'||t==='cookhouse'){
  // Bar / stove at back, benches and tables along sides
  m.box('oak',0x6b4528,0,.08,-Z+.95,min(w-2,4.8),.92,.65)
  m.box('plain',iron,X-1.0,.08,-Z+1.0,1.1,.95,1.1)
  m.put('stockpot',X-1.0,1.03,-Z+1.0,0,.95)
  m.put('keg',-1.2,.99,-Z+.92,0,.8)
  m.put('mug',.6,1.0,-Z+.95,.3,1)
  for(const f of sides){
   m.put('table',f*(X-1.35),.08,.4,0,.9)
   m.put('stool',f*(X-1.35),.08,1.15,0,.9)
  }
 }else if(t==='chapel'||t==='school'){
  // Desk/pulpit at back, rows of benches on either side of the aisle
  m.box('oak',0x5c3c24,0,.08,-Z+1.1,1.4,1.05,.7)
  m.put('books',0,1.13,-Z+1.1,0,.9)
  for(const f of sides)for(let j=0;j<3;j++){
   const z=-Z+2.6+j*1.6;if(z>Z-1.4)break
   m.box('oak',0x7a5436,f*(X*.48),.44,z,w*.34,.06,.38)
   for(const s of sides)m.box('oak',0x5c3c24,f*(X*.48)+s*(w*.13),.08,z,.08,.36,.32)
  }
 }else if(t==='barn'||t==='stable'){
  m.put('hay',-X+1.2,.08,-Z+1.2,.3,1.2)
  m.put('hay',-X+1.3,.08,.4,1.1,1.1)
  m.put('barrel',X-1.1,.08,-Z+1.1,.4,1)
  m.put('trough',X-1.3,.08,-.2,PI/2,.95)
  m.put('sack',X-1.1,.08,1.0,.5,1)
  m.put('wheelbarrow',-X+1.4,.08,Z-1.5,.6,1)
 }else if(t==='boathouse'||t==='netshed'){
  m.put('netheap',-X+1.1,.08,-Z+1.1,.2,1.1)
  m.put('barrel',X-1.0,.08,-Z+1.0,.5,1)
  m.put('fishbasket',X-1.0,.08,.3,.3,1)
  m.put('coil',-X+1.0,.08,.5,.1,1)
 }else if(t==='bunkhouse'){
  for(const f of sides)for(const z of [-Z+1.4,0,Z-1.8]){
   if(abs(z)>Z-1.1)continue
   m.put('bed',f*(X-1.05),.08,z,f>0?-PI/2:PI/2,.95)
  }
  m.box('plain',iron,0,.08,-Z+1.0,.9,.9,.9)
  m.put('stockpot',0,.98,-Z+1.0,0,.85)
 }else if(t==='tent'||t==='bigtent'||t==='leanto'){
  m.put('bedroll',-X+.85,.04,-Z+1.1,.1,1)
  m.put('crate',X-.8,.04,-Z+.9,.3,.85)
  m.put('lantern',0,.04,-Z+1.1,0,.9)
 }else{
  // Cabin / house / hut / mill / sugarshack / icehouse / smokehouse / cellar
  if(w>=4.2){
   m.put('bed',-X+1.05,.08,-Z+1.25,0,.95)
   m.box('plain',iron,X-.95,.08,-Z+1.0,.85,.85,.95)
   m.put('stockpot',X-.95,.93,-Z+1.0,0,.85)
   m.put('table',X-1.2,.08,.6,0,.85)
   m.put('chair',X-1.2,.08,1.25,PI,.85)
  }else{
   m.put('barrel',-X+.75,.08,-Z+.8,.2,.9)
   m.put('crate',X-.75,.08,-Z+.8,.4,.85)
  }
 }
}

// Build one building into kit.b at its seated height.
export function* drawBuilding(kit,bldg,y){
 const {b,lights}=kit,sp=buildingSpec(bldg),{w,d,h,ridge,door:dw,porch,open}=sp
 const seed=bldg.seed??Math.abs(round(bldg.x*13+bldg.z*29+17))
 const m=b.at(bldg.x,y,bldg.z,bldg.a||0),X=w/2,Z=d/2,t=bldg.type
 const wallCol=pickPaint(bldg,seed),roofCol=pickRoof(seed)
 // 1. Canvas tents
 if(sp.canvas){
  tent(m,{w,d,h:h+ridge,dye:bldg.paint??(t==='bigtent'?0xded2b8:0xcfc3a4),open:.85})
  if(open)furnishInside(m,bldg,sp,seed)
  lights.push({x:bldg.x,y:y+1.4,z:bldg.z,power:7})
  return
 }
 // 2. Lean-to
 if(sp.openFront){
  for(const fx of sides)for(const fz of sides){
   const top=fz>0?h+ridge:h-.35
   log(m,[fx*(X-.12),-.4,fz*(Z-.12)],[fx*(X-.12),top,fz*(Z-.12)],.085,{tint:peeled[1]})
  }
  boards(m.at(0,0,-Z,PI),w,h-.3,[],silver,{seed})
  for(const f of sides)boards(m.at(f*X,0,0,f*PI/2),d,u=>h-.3+(f>0?(Z-u)/d:(u+Z)/d)*(ridge+.35),[],silver,{seed:seed+f})
  lean(m,[-X-.3,h-.3,-Z-.35],[X+.3,h+ridge+.1,Z+.45],{seed,colours:roofCol})
  if(open)furnishInside(m,bldg,sp,seed)
  return
 }
 // 3. Lookout tower
 if(sp.tower){
  for(const fx of sides)for(const fz of sides){
   const px=fx*(X-.22),pz=fz*(Z-.22)
   log(m,[px,-.6,pz],[px,h+2.2,pz],.11,{tint:peeled[1]})
  }
  for(let lv=1.8;lv<h;lv+=2.2){
   for(const f of sides){
    m.beam('oak',peeled[2],[-X+.2,lv,f*(Z-.2)],[X-.2,lv+1.9,f*(Z-.2)],.08)
    m.beam('oak',peeled[2],[f*(X-.2),lv,-Z+.2],[f*(X-.2),lv+1.9,Z-.2],.08)
   }
  }
  // Deck + rail + roof + ladder
  m.box('oak',grey[1],0,h-.08,0,w+.3,.14,d+.3)
  for(const f of sides){
   m.box('oak',peeled[0],0,h+.95,f*(Z+.04),w+.2,.09,.09)
   m.box('oak',peeled[0],f*(X+.04),h+.95,0,.09,.09,d+.2)
  }
  roofZ(m.at(0,0,0,PI/2),[[Z+.45,h+2.1],[0,h+2.1+ridge]],-X-.45,X+.45,{seed,colours:roofCol})
  // Ladder up front
  for(const f of sides)log(m,[f*.28,-.2,Z+.18],[f*.28,h+.4,Z+.18],.045,{tint:peeled[0]})
  for(let ly=.3;ly<h;ly+=.35)m.box('oak',peeled[2],0,ly,Z+.18,.58,.045,.045)
  m.lamp(0,h+1.9,0,.9);lights.push({x:bldg.x,y:y+h+1.7,z:bldg.z,power:10})
  return
 }
 // 4. Bandstand pavilion
 if(sp.pavilion){
  m.box('rock',0x9e9588,0,-.4,0,w+.15,.85,d+.15,.8)
  m.box('oak',peeled[1],0,.4,0,w+.1,.1,d+.1)
  for(const fx of sides)for(const fz of sides){
   m.box('oak',0xf0e6d0,fx*(X-.22),.45,fz*(Z-.22),.16,h-.4,.16)
  }
  for(const f of sides){
   m.box('oak',0xf0e6d0,0,1.25,f*(Z-.22),w-.4,.08,.08)
   m.box('oak',0xf0e6d0,f*(X-.22),1.25,0,.08,.08,d-.4)
  }
  // Open stair on +Z
  for(let i=0;i<3;i++)m.box('oak',grey[i%4],0,.32-i*.14,Z+.18+i*.28,2.1,.06,.28)
  roofZ(m,[[X+.45,h],[0,h+ridge]],-Z-.45,Z+.45,{seed,colours:roofCol,edge:0xf0e6d0})
  m.lamp(0,h-.15,0,.9);lights.push({x:bldg.x,y:y+h-.3,z:bldg.z,power:12})
  return
 }
 // 5. Log buildings (cabin, hut, sugarshack, bunkhouse, cellar, smokehouse)
 const isLog=['cabin','hut','sugarshack','bunkhouse','smokehouse','cellar'].includes(t)
 const holes=[
  {side:'f',at:0,w:dw,y0:0,y1:min(h-.25,2.2),kind:open?'open':'door',dye:wallCol,ajar:0},
 ]
 if(w>=5){
  holes.push({side:'f',at:X-1.15,w:.9,y0:.85,y1:min(h-.3,1.85),kind:'window',dye:wallCol})
  holes.push({side:'f',at:-X+1.15,w:.9,y0:.85,y1:min(h-.3,1.85),kind:'window',dye:wallCol})
 }
 if(d>=4.5){
  holes.push({side:'l',at:0,w:.9,y0:.85,y1:min(h-.3,1.85),kind:'window',dye:wallCol})
  holes.push({side:'r',at:0,w:.9,y0:.85,y1:min(h-.3,1.85),kind:'window',dye:wallCol})
 }
 if(isLog){
  const hasChimney=t!=='cellar'
  cabin(m,{w,d,h,rise:ridge,holes,tints:seed%2?grey:peeled,porch,seed,lit:true,inside:open,
   chimney:hasChimney?{x:X-.65,z:-.3,wide:.75}:undefined})
  if(!open)m.box('plain',0x251b14,0,0,0,w-.35,h-.1,d-.35)
 }else if(['barn','stable','boathouse','netshed','smithy','mill','icehouse','henhouse','privy'].includes(t)){
  // Board-and-batten timber buildings
  const tone=t==='barn'||t==='stable'?barnRed:t==='smithy'||t==='mill'?tarred:t==='icehouse'?sawn:silver
  m.box('rock',0x9c9487,0,-1.1,0,w+.16,1.14,d+.16,.8)
  if(!open)m.box('plain',0x241a12,0,0,0,w-.14,h-.05,d-.14)
  const frontHoles=[[ -dw/2, dw/2, 0, min(h-.25,t==='barn'||t==='stable'||t==='boathouse'?2.8:2.2) ]]
  const backHoles=t==='boathouse'&&open?[[-w/2+.4,w/2-.4,0,min(h-.2,2.8)]]:[]
  boards(m.at(0,0,Z),w,h,frontHoles,tone,{seed,batten:true})
  boards(m.at(0,0,-Z,PI),w,h,backHoles,tone,{seed:seed+1,batten:true})
  const gable=u=>h+(1-abs(u)/(Z||1))*ridge
  for(const f of sides)boards(m.at(f*X,0,0,f*PI/2),d,gable,[],tone,{seed:seed+2+f,batten:true})
  if(open)trim(m.at(0,0,Z),frontHoles[0],0xd9cdb4,{sill:false})
  else shutDoor(m.at(0,0,Z),0,dw,frontHoles[0][3],tone[0],{trim:0xd9cdb4})
  roofZ(m.at(0,0,0,PI/2),[[Z+.45,h-.1],[0,h+ridge+.08]],-X-.45,X+.45,{seed,colours:roofCol})
  if(t==='smithy'||t==='mill'){
   m.box('brick',0x8a4e3a,X-.75,h*.6,-Z+.85,.72,h*.4+ridge+1.2,.72)
   m.effect('smoke',X-.75,h+ridge+1.4,-Z+.85,.45,.32)
  }
 }else{
  // Clapboard frame buildings (house, store, inn, chapel, school, cookhouse, depot, station)
  const frameWall=t==='chapel'||t==='school'?0xf0e7d2:wallCol
  const chimneys=t==='chapel'?[]:[[X-.75,-.4,.9]]
  yield* frameHouse(m,{w,d,h,rise:ridge,wall:frameWall,roof:roofCol,holes,dye:wallCol,seed,lit:true,chimneys})
  if(open){
   // Line inside walls simply so backfaces never show transparent.
   for(const [side,L,D,a] of [['f',w,Z,0],['b',w,Z,PI],['l',d,X,-PI/2],['r',d,X,PI/2]]){
    const p=m.at(0,0,0,a).at(0,0,D-.08)
    if(side==='f'){
     p.box('oak',0xb59168,(-L/2-dw/2)/2,0,0,(L-dw)/2,h,.12)
     p.box('oak',0xb59168,(L/2+dw/2)/2,0,0,(L-dw)/2,h,.12)
     p.box('oak',0xb59168,0,min(h-.25,2.2),0,dw,max(.05,h-min(h-.25,2.2)),.12)
    }else p.box('oak',0xb59168,0,0,0,L,h,.12)
   }
   m.box('oak',0x7a5738,0,h-.04,0,w,.1,d)
  }
  if(porch>0)gallery(m,w,Z,porch,{roof:roofCol,seed,h:min(2.4,h-.3),wall:h-.05,step:0,gap:max(1.5,dw+.2),down:.35})
  if(t==='chapel'){
   // Belfry and spire
   m.box('plain',0xf0e7d2,0,h+ridge-.2,Z*.48,1.35,1.8,1.35)
   m.put('bell',0,h+ridge+.4,Z*.48,0,1.0)
   m.round('plain',roofCol[0],0,h+ridge+1.6,Z*.48,.82,2.5,.04,8)
  }
  if(t==='school'){
   m.box('oak',oak,0,h+ridge-.1,Z*.4,1.1,1.1,1.1)
   m.put('bell',0,h+ridge+.1,Z*.4,0,.95)
   m.box('oak',roofCol[0],0,h+ridge+1.0,Z*.4,1.3,.14,1.3)
  }
 }
 if(open){
  furnishInside(m,bldg,sp,seed)
  lights.push({x:bldg.x,y:y+2.0,z:bldg.z,power:12})
 }else{
  m.lamp(0,min(h-.15,2.35),Z+(porch||0)+.28,.75)
  lights.push({x:bldg.x,y:y+2.0,z:bldg.z+(Z+(porch||0)+.4)*Math.cos(bldg.a||0),power:7})
 }
 if(bldg.name){
  const sy=porch>0?min(h+.15,2.85):min(h-.15,2.65)
  const sz=Z+(porch>0?porch+.12:.18)
  const ca=Math.cos(bldg.a||0),sa=Math.sin(bldg.a||0)
  sign(kit,bldg.name,{x:bldg.x+sa*sz,y:y+sy,z:bldg.z+ca*sz,a:bldg.a||0,w:min(w-.4,3.4),h:.46,px:96,size:.58,double:false})
 }
 yield
}
